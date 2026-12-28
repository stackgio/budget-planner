/** Uses the neutral template's placeholder figures. Checks against real figures live in personal/, which is git-ignored. */
import { beforeEach, describe, expect, it } from 'vitest'
import type { Data } from '../src/model/types'
import { template } from '../src/model/template'
import * as m from '../src/model/model'
import * as a from '../src/model/actions'
import { parseBackup, toCSV } from '../src/model/backup'
import { answer } from '../src/assistant'
import { isDate, parseMoney, shiftDay, shiftMonth, sum, todayNY } from '../src/model/util'

let d: Data
beforeEach(() => { d = template() })
const day = '2027-01-08'
const manual = { date: day, source: 'Gift', account: 'Brokerage', skip: false }
const buy = { date: day, ticker: 'SCHD', type: 'ETF' as const, account: 'Brokerage', source: 'Paycheck', link: false }
const invariant = (x: Data) => {
  for (const t of Object.values(x.tiles)) {
    if (t.ot) expect(x.entries.some(e => e.id === t.ot && e.kind === 'ot')).toBe(true)
    if (t.buy) expect(x.entries.some(e => e.id === t.buy && e.kind === 'buy')).toBe(true)
    if (t.hold) expect(t.ot).toBeTruthy()
  }
  parseBackup(JSON.stringify(x), template())
}

describe('money and dates', () => {
  it('parses amounts exactly', () => {
    expect(['1,234.56', '$20', '.5', '0.29', '1.15', ' 8 '].map(parseMoney)).toEqual([123456, 2000, 50, 29, 115, 800])
    for (const s of ['', '.', '-5', '1.234', 'abc', '1e5', '99999999999']) expect(parseMoney(s)).toBeNull()
  })
  it('uses New York dates across midnight and daylight saving', () => {
    expect(todayNY(new Date('2027-01-08T04:59:00Z'))).toBe('2027-01-07')
    expect(todayNY(new Date('2027-07-08T04:01:00Z'))).toBe('2027-07-08')
    expect(shiftDay('2027-03-13', 1)).toBe('2027-03-14')
    expect(shiftDay('2027-03-14', 1)).toBe('2027-03-15')
    expect(shiftDay('2026-12-31', 1)).toBe('2027-01-01')
    expect(shiftMonth('2027-01', -1)).toBe('2026-12')
    expect(isDate('2027-02-30')).toBe(false)
  })
})

describe('paydays', () => {
  it('repeats every 14 days and only advances today once logged', () => {
    expect(m.due(day, '2026-12-28')).toBe(day)
    expect(m.due(day, '2027-01-09')).toBe('2027-01-22')
    expect(m.nextPayday(d, 'regular', day)).toBe(day)
    a.savePay(d, { date: day, amount: 5000, extra: true })
    expect(m.nextPayday(d, 'regular', day)).toBe(day)
    a.savePay(d, { date: day, amount: 200000, extra: false })
    expect(m.nextPayday(d, 'regular', day)).toBe('2027-01-22')
    expect(m.nextPayday(d, 'overtime', '2027-01-15')).toBe('2027-01-15')
  })
  it('never creates income from a date', () => expect(m.summary(d, '2027').earned).toBe(0))
})

describe('budget', () => {
  it('always adds up to the check', () => {
    expect(m.allocate(200000, d.rates)).toEqual([110000, 40000, 30000, 20000])
    for (let n = 1; n < 3000; n++) expect(sum(m.allocate(n, [33, 33, 33, 1]), x => x)).toBe(n)
    expect(m.allocate(1, [25, 25, 25, 25])).toEqual([1, 0, 0, 0])
  })
  it('records each bill once and reverses it', () => {
    const id = a.savePay(d, { date: day, amount: 200000, extra: false })
    a.setBillPaid(d, id, 0, true, day); a.setBillPaid(d, id, 0, true, '2027-02-01')
    expect(m.summary(d, '2027-01')).toMatchObject({ earned: 200000, spent: 60000, net: 140000 })
    a.saveBill(d, id, 0, { name: 'Rent', amount: 61000, date: '2027-02-02', paid: true }, false)
    expect(m.summary(d, '2027-01').spent).toBe(0)
    expect(m.summary(d, '2027-02').spent).toBe(61000)
    a.setBillPaid(d, id, 0, false, day)
    expect(m.summary(d, '2027').spent).toBe(0)
  })
  it('blocks duplicates and snapshots defaults', () => {
    const id = a.savePay(d, { date: day, amount: 200000, extra: false })
    expect(() => a.savePay(d, { date: day, amount: 1, extra: false })).toThrow(/already logged/)
    a.savePayRules(d, 100000, [40, 30, 20, 10]); a.saveTemplate(d, 0, { name: 'Rent', amount: 1 })
    const p = d.entries.find(e => e.id === id)!
    expect(p.rates).toEqual([55, 20, 15, 10]); expect(p.bills![0].amount).toBe(60000)
    a.savePay(d, { id, date: day, amount: 210000, extra: false })
    expect(d.entries).toHaveLength(1)
    expect(() => a.savePayRules(d, 1, [50, 20, 15, 10])).toThrow(/100/)
  })
  it('gives extra checks no recurring bills', () => {
    a.savePay(d, { date: day, amount: 5, extra: true })
    expect(d.entries[0].bills).toEqual([])
  })
})

describe('overtime', () => {
  const ot = (amount: number, date = '2027-01-15') => a.saveOvertime(d, { date, amount, year: '2027' })
  it('follows debt, savings, debt, protect, SCHD, repeat', () => {
    // tile 50 is worth $25: 25 + 60 + 49 = 134, protect 150, SCHD 40, then $20 is short of tile 48
    const p = m.split(d, 34400, '2027')
    expect(p.picks).toEqual([[50, 49], [60], [40]])
    expect([p.roth, p.fun]).toEqual([11333, 5667])
    const q = m.split(d, 47800, '2027')
    expect(q.picks).toEqual([[50, 49, 48, 47], [60, 59], [40]])
  })
  it('never hunts for a smaller tile', () => {
    a.applyTiles(d, ['0-50'], manual)
    expect(m.split(d, 4800, '2027')).toMatchObject({ picks: [[], [], []], roth: 3200, fun: 1600 })
  })
  it('honours weight, cap, order and SCHD direction', () => {
    d.weight = 0; expect(m.split(d, 1000, '2027').roth).toBe(0)
    d.weight = 3; expect(m.split(d, 1000, '2027').roth).toBe(1000)
    d.room['2027'] = 400; expect(m.split(d, 1000, '2027')).toMatchObject({ roth: 400, fun: 600 })
    expect(m.split(d, 1000, '2028').roth).toBe(1000)
    d.sequential = true; expect(m.split(d, 34400, '2027').picks[2][0]).toBe(1)
    d.order = [1]; expect(m.split(d, 6000, '2027').picks).toEqual([[], [60], []])
    d.order = []; expect(m.split(d, 6000, '2027').picks).toEqual([[], [], []])
  })
  it('saving logs income only, confirming logs each payment once', () => {
    const id = ot(34400)
    expect(m.summary(d, '2027')).toMatchObject({ earned: 34400, spent: 0, invested: 0, moved: 0 })
    expect(m.split(d, 34400, '2027').picks[0][0]).toBe(48)
    a.confirmOvertime(d, id, { tiles: m.pendingTiles(d, id), roth: true, date: '2027-01-16', account: 'Roth IRA' })
    expect(m.summary(d, '2027')).toMatchObject({ earned: 34400, spent: 7400, invested: 4000, moved: 6000 + 11333 })
    expect(() => a.confirmOvertime(d, id, { tiles: ['0-50'], roth: false, date: day, account: '' })).toThrow()
    expect(() => ot(100)).toThrow(/already logged/)
    a.reopenTile(d, '0-50')
    expect(d.tiles['0-50'].hold).toBe(true)
    expect(m.summary(d, '2027').spent).toBe(4900)
    a.undoOvertimeRoth(d, id)
    expect(m.summary(d, '2027').moved).toBe(6000)
    invariant(d)
  })
  it('replans an edit without leaving stale reservations', () => {
    d.room['2027'] = 20000
    const id = ot(34400)
    expect(a.previewOvertime(d, 34400, '2027', id).picks).toEqual([[50, 49], [60], [40]])
    a.saveOvertime(d, { id, date: '2027-01-16', amount: 1000, year: '2027' })
    expect(d.entries).toHaveLength(1); expect(Object.keys(d.tiles)).toHaveLength(0)
    a.saveOvertime(d, { id, date: '2027-01-16', amount: 34400, year: '2027' })
    a.confirmOvertime(d, id, { tiles: ['0-50'], roth: false, date: day, account: '' })
    expect(() => a.saveOvertime(d, { id, date: day, amount: 1, year: '2027' })).toThrow(/confirmed/)
    a.saveOvertime(d, { id, date: day, amount: 34400, year: '2027', note: 'x' })
    invariant(d)
  })
  it('deleting a plan frees reservations and keeps confirmed payments', () => {
    const id = ot(34400)
    a.confirmOvertime(d, id, { tiles: ['0-50'], roth: true, date: day, account: '' })
    a.removeEntry(d, id)
    expect(d.tiles).toEqual({ '0-50': { source: 'Overtime', date: day } })
    expect(m.summary(d, '2027')).toMatchObject({ earned: 0, spent: 2500, moved: 0 })
  })
  it('stays exact until every goal is full', () => {
    for (let n = 0; n < 120; n++) {
      const amount = ((n * 918273) % 91637) + 1, p = m.split(d, amount, '2027')
      expect(sum(p.shares, x => x) + p.roth + p.fun).toBe(amount)
      p.picks.forEach((ns, i) => ns.forEach(t => {
        expect(d.tiles[m.key(i, t)]).toBeUndefined()
        d.tiles[m.key(i, t)] = { source: 'x', date: day }
      }))
    }
    expect(m.tileSummary(d, 0).left).toBe(0)
    expect(m.split(d, 50000, '2027').shares[0]).toBe(0)
  })
})

describe('tiles and investments', () => {
  it('counts debt as spending, savings as a transfer, SCHD as a purchase', () => {
    a.applyTiles(d, ['0-10', '1-10', '2-10'], manual)
    expect(m.summary(d, '2027')).toMatchObject({ spent: 1000, moved: 1000, invested: 1000 })
    a.editTile(d, '0-10', { ...manual, date: '2027-03-01' })
    expect(m.summary(d, '2027-03').spent).toBe(1000)
    a.applyTiles(d, ['0-10', '1-10', '2-10'], manual)
    expect(d.tiles).toEqual({})
  })
  it('progress-only tiles add no transaction', () => {
    a.applyTiles(d, ['0-10'], { ...manual, skip: true })
    expect(m.tileSummary(d, 0).paid).toBe(1000); expect(m.summary(d, '2027').spent).toBe(0)
  })
  it('never counts a linked SCHD purchase twice', () => {
    a.applyTiles(d, ['2-40'], manual)
    expect(a.linkable(d, 'schd', 4000)?.state).toBe('replace')
    const id = a.saveBuy(d, { ...buy, amount: 4000, link: true })
    expect(m.summary(d, '2027').invested).toBe(4000)
    expect(() => a.saveBuy(d, { ...buy, amount: 4000, link: true })).toThrow(/covered/)
    a.saveBuy(d, { ...buy, id, amount: 3900, link: true })
    expect(Object.keys(d.tiles)).toEqual(['2-39'])
    a.reopenTile(d, '2-39')
    expect(d.tiles).toEqual({}); expect(m.summary(d, '2027').invested).toBe(3900)
    a.removeEntry(d, id); expect(m.summary(d, '2027').invested).toBe(0)
  })
  it('hands a reserved tile back when its linked purchase goes', () => {
    const ot = a.saveOvertime(d, { date: '2027-01-15', amount: 34400, year: '2027' })
    const id = a.saveBuy(d, { ...buy, amount: 4000, link: true })
    expect(m.pendingTiles(d, ot)).not.toContain('2-40')
    a.saveBuy(d, { ...buy, id, amount: 4000, link: true, note: 'edited' })
    expect(d.tiles['2-40']).toMatchObject({ ot, buy: id }); invariant(d)
    a.saveBuy(d, { ...buy, id, amount: 5000, link: false })
    expect(d.tiles['2-40'].hold).toBe(true)
    a.removeEntry(d, id); a.removeEntry(d, ot)
    expect(d.tiles).toEqual({}); invariant(d)
  })
  it('separates months, years and tickers, and averages cost', () => {
    a.saveBuy(d, { ...buy, ticker: 'vti', amount: 5000, qty: '0.2' })
    a.saveBuy(d, { ...buy, ticker: 'VTI', amount: 2500, qty: '0.1', date: '2027-02-08' })
    a.saveBuy(d, { ...buy, ticker: 'VTI', amount: 9900, date: '2028-02-08' })
    const { buys } = m.ledger(d)
    expect(m.summary(d, '2027').invested).toBe(7500); expect(m.summary(d, '2027-02').invested).toBe(2500)
    expect(m.shareStats(buys)).toBeNull()
    expect(m.shareStats(buys.filter(b => b.date < '2028'))!.average).toBe(25000)
    expect(() => a.saveBuy(d, { ...buy, ticker: '5X', amount: 1 })).toThrow(/ticker/)
  })
})

describe('Roth, goals, tasks', () => {
  it('keeps deposits inside the personal target', () => {
    d.room['2027'] = 10000
    const id = a.saveRoth(d, { date: day, amount: 9000, year: '2027' })
    expect(() => a.saveRoth(d, { date: day, amount: 1001, year: '2027' })).toThrow(/room/)
    a.saveRoth(d, { id, date: day, amount: 10000, year: '2027' })
    expect(m.roth(d, '2027').free).toBe(0)
    expect(m.summary(d, '2027')).toMatchObject({ spent: 0, invested: 0, moved: 10000 })
  })
  it('keeps goal deposits as transfers after the goal goes', () => {
    a.saveGoal(d, { name: 'Car', amount: 100, target: 5000 })
    const goal = d.goals[0].id
    a.saveMoney(d, { kind: 'transfer', date: day, amount: 400, cat: 'Car', goal })
    expect(m.goalSaved(d, goal)).toBe(500)
    a.saveGoal(d, { id: goal, name: 'Truck', amount: 100, target: 5000 })
    expect(d.entries[0].cat).toBe('Truck')
    a.removeGoal(d, goal)
    expect(m.summary(d, '2027').moved).toBe(400)
  })
  it('tracks habits per day', () => {
    a.saveTask(d, { name: 'Read', date: '2027-01-04', habit: true, days: [1, 3] })
    a.saveTask(d, { name: 'Call', date: '2027-01-04' })
    const [habit, once] = d.tasks
    expect([4, 5, 6].map(n => m.isDue(habit, `2027-01-0${n}`))).toEqual([true, false, true])
    a.setTaskDone(d, habit.id, '2027-01-04', true); a.setTaskDone(d, habit.id, '2027-01-04', true)
    expect(habit.done).toEqual(['2027-01-04'])
    expect(m.streak(habit, '2027-01-06')).toBe(1)
    expect(m.streak(habit, '2027-01-07')).toBe(0)
    expect(m.overdue(d, '2027-01-05')).toEqual([once])
    a.setTaskDone(d, once.id, '2027-01-04', true)
    expect(m.overdue(d, '2027-01-05')).toEqual([])
  })
})

describe('backup', () => {
  const full = () => {
    a.savePay(d, { date: day, amount: 200000, extra: false }); a.setBillPaid(d, d.entries[0].id, 0, true, day)
    a.saveOvertime(d, { date: '2027-01-15', amount: 34400, year: '2027' })
    a.saveBuy(d, { ...buy, amount: 4000, link: true, qty: '1.5' })
    a.saveMoney(d, { kind: 'expense', date: day, amount: 5, cat: 'Food', note: '=HYPERLINK("x")' })
    a.saveTask(d, { name: 'T', date: day }); a.saveGoal(d, { name: 'G', amount: 0, target: 1 })
    return d
  }
  it('round-trips everything', () => expect(parseBackup(JSON.stringify(full()), template())).toEqual(JSON.parse(JSON.stringify(d))))
  it('reads exports from the earlier app', () => {
    const { schema: _s, challenges: _c, order: _o, shift: _h, ...old } = structuredClone(full())
    expect(parseBackup(JSON.stringify(old), template())).toEqual(JSON.parse(JSON.stringify(d)))
    ;(old.tiles as Record<string, unknown>)['0-120'] = { seed: true, source: 's' }
    expect(() => parseBackup(JSON.stringify(old), template())).toThrow(/setup file first/)
  })
  it('rejects damaged files', () => {
    const cases: ((x: any) => void)[] = [x => (x.rates = [1, 2, 3, 4]), x => (x.entries[0].amount = 1.5), x => (x.entries[0].date = '2027-13-01'),
      x => (x.entries[1].roth += 1), x => x.entries.push(x.entries[0]), x => (x.tiles['0-1'] = { source: 'x', hold: true, date: day }), x => delete x.tasks, x => (x.schema = 2)]
    const text = JSON.stringify(full())
    for (const f of cases) { const x = JSON.parse(text); f(x); expect(() => parseBackup(JSON.stringify(x), d)).toThrow(/Nothing was changed/) }
    expect(() => parseBackup('nope', d)).toThrow()
  })
  it('exports a safe spreadsheet', () => expect(toCSV(full())).toContain(`"'=HYPERLINK(""x"")"`))
})

describe('assistant', () => {
  const ask = (q: string) => answer(q, d, '2027-02-10')
  beforeEach(() => {
    const id = a.savePay(d, { date: day, amount: 200000, extra: false }); a.setBillPaid(d, id, 0, true, day)
    a.saveMoney(d, { kind: 'expense', date: '2027-02-02', amount: 3100, cat: 'Food' })
    a.saveBuy(d, { ...buy, ticker: 'VOO', amount: 12000 })
    a.saveBuy(d, { ...buy, ticker: 'VTI', amount: 500, date: '2027-02-03' })
  })
  it('answers from records', () => {
    expect(ask('Where did my money go this month?').rows).toEqual([{ label: 'Food', value: '$31.00' }])
    expect(ask('Where did my money go last month?').text).toContain('spent $600.00')
    expect(ask('How much have I invested this year?').text).toContain('$125.00')
    expect(ask('How much did I invest?').text).toContain('$5.00')
    expect(ask('How much have I invested in VOO?').text).toContain('$120.00 of VOO')
    expect(ask('how much voo did i buy in january').text).toContain('$120.00 of VOO purchases in January 2027')
    expect(ask('How much have I invested in QQQ?').text).toContain('any QQQ')
    expect(ask('How much debt do I have remaining?').text).toContain('$1,250.00 left')
    expect(ask('When is my next paycheck?').text).toContain('February 19')
    expect(ask('What bills haven’t I paid?').text).toContain('$50.50')
    expect(ask('What is due today?').text).toContain('clear')
    expect(ask('How should I distribute $344 of overtime?').plan!.plan.picks[0]).toEqual([50, 49])
    expect(ask('Split $700 overtime').plan!.amount).toBe(70000)
  })
  it('never writes', () => {
    const before = JSON.stringify(d); ask('Split $700 overtime'); ask('What is left on my debt?')
    expect(JSON.stringify(d)).toBe(before)
  })
})
