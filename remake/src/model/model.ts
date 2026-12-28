import type { BuyRow, Cents, Data, Entry, ISODate, MoneyRow, Plan, Task } from './types'
import { daysBetween, range, shiftDay, sum, total, weekday } from './util'

export const DEBT = 0, SAVINGS = 1, SCHD = 2
export const key = (i: number, n: number) => `${i}-${n}`
export const parseKey = (k: string) => k.split('-').map(Number) as [number, number]
export const tileCost = (d: Data, i: number, n: number): Cents => d.challenges[i].special[n] ?? n * 100
export const goalOf = (d: Data, i: number): Cents => sum(range(d.challenges[i].count), n => tileCost(d, i, n))

/* ---------- paydays ---------- */
export const due = (anchor: ISODate, today: ISODate): ISODate =>
  shiftDay(anchor, 14 * Math.max(0, Math.ceil(daysBetween(anchor, today) / 14)))

/** A due date shows as today until that check is logged, then the stream moves on. */
export function nextPayday(d: Data, stream: 'regular' | 'overtime', today: ISODate): ISODate {
  const when = due(d[stream], today)
  const logged = d.entries.some(r => r.date === today && (stream === 'overtime' ? r.kind === 'ot' : r.kind === 'pay' && !r.extra))
  return when === today && logged ? shiftDay(when, 14) : when
}

/* ---------- budget ---------- */
/** Floors every share, then hands leftover cents to the largest remainders, ties in list order. */
export function allocate(amount: Cents, rates: number[]): Cents[] {
  const num = rates.map(r => amount * r)
  const out = num.map(v => Math.floor(v / 100))
  const order = rates.map((_, i) => i).sort((x, y) => (num[y] % 100) - (num[x] % 100) || x - y)
  const left = amount - sum(out, n => n)
  for (let k = 0; k < left; k++) out[order[k]]++
  return out
}
export const paychecks = (d: Data) => d.entries.filter(r => r.kind === 'pay').sort((a, b) => b.date.localeCompare(a.date))

/* ---------- challenges ---------- */
export function tileSummary(d: Data, i: number) {
  const done: number[] = [], pending: number[] = [], open: number[] = []
  for (const n of range(d.challenges[i].count).reverse()) {
    const t = d.tiles[key(i, n)]
    ;(!t ? open : t.hold ? pending : done).push(n)
  }
  if (i === SCHD && d.sequential) open.reverse()
  const cost = (ns: number[]) => sum(ns, n => tileCost(d, i, n))
  const goal = goalOf(d, i), paid = cost(done), planned = cost(pending)
  return { done, pending, open, goal, paid, planned, left: goal - paid }
}

export function roth(d: Data, year: string) {
  const mine = d.entries.filter(r => r.year === year)
  const ots = mine.filter(r => r.kind === 'ot')
  const paid = total(mine.filter(r => r.kind === 'roth')) + sum(ots.filter(r => r.sent), r => r.roth ?? 0)
  const pending = sum(ots.filter(r => !r.sent), r => r.roth ?? 0)
  const goal: Cents | undefined = d.room[year]
  return { paid, pending, goal, free: goal === undefined ? Infinity : Math.max(0, goal - paid - pending) }
}

/**
 * The overtime algorithm.
 * 1. One pass over `order` (debt, savings, debt by default), whole tiles only.
 * 2. Protect up to `reserve` for Roth and fun, then try one SCHD tile.
 * 3. Repeat the full pass with unprotected money until a pass buys nothing.
 * 4. Everything left goes to Roth and fun by weight, with Roth capped by the target.
 * A step only ever tries the next tile in line. It never hunts for a smaller one.
 */
export function split(d: Data, amount: Cents, year: string): Plan {
  const open = d.challenges.map((_, i) => tileSummary(d, i).open)
  const picks: number[][] = [[], [], []], shares = [0, 0, 0]
  let left = amount
  const take = (i: number) => {
    const n = open[i][picks[i].length]
    if (n === undefined) return
    const cost = tileCost(d, i, n)
    if (cost > left) return
    left -= cost; shares[i] += cost; picks[i].push(n)
  }
  const pass = () => d.order.forEach(take)
  pass()
  const saved = Math.min(left, d.reserve)
  left -= saved
  take(SCHD)
  while (left > 0) {
    const before = left
    pass(); take(SCHD)
    if (before === left) break
  }
  left += saved
  const contribution = Math.min(roth(d, year).free, Math.round((left * d.weight) / 3))
  return { picks, shares, roth: contribution, fun: left - contribution, year }
}

/** Reserved tiles that still belong to an overtime plan. */
export const pendingTiles = (d: Data, otId: string) => Object.keys(d.tiles).filter(k => d.tiles[k].ot === otId && d.tiles[k].hold)
export const confirmedTiles = (d: Data, otId: string) => Object.keys(d.tiles).filter(k => d.tiles[k].ot === otId && !d.tiles[k].hold)

/* ---------- ledger ---------- */
/** The only place records become money rows. Every total in the app comes through here. */
export function ledger(d: Data): { money: MoneyRow[]; buys: BuyRow[] } {
  const money: MoneyRow[] = [], buys: BuyRow[] = []
  for (const r of d.entries) {
    const base = { id: r.id, kind: r.kind, date: r.date, amount: r.amount, note: r.note, goal: r.goal }
    if (r.kind === 'pay') {
      money.push({ ...base, flow: 'in', cat: r.extra ? 'Extra paycheck' : 'Paycheck' })
      r.bills?.forEach((b, index) => {
        if (b.paid && b.date) money.push({ id: r.id, kind: 'bill', index, date: b.date, amount: b.amount, cat: b.name, flow: 'out', note: 'Payday checklist' })
      })
    } else if (r.kind === 'ot') {
      money.push({ ...base, flow: 'in', cat: 'Overtime' })
      if (r.sent && r.roth) money.push({ id: r.id, kind: 'ot', date: r.sent, amount: r.roth, cat: 'Roth contribution', flow: 'move', note: 'From overtime' })
    } else if (r.kind === 'income') money.push({ ...base, flow: 'in', cat: r.cat || 'Other income' })
    else if (r.kind === 'expense') money.push({ ...base, flow: 'out', cat: r.cat || 'Other expense' })
    else if (r.kind === 'transfer') money.push({ ...base, flow: 'move', cat: r.cat || 'Other transfer' })
    else if (r.kind === 'roth') money.push({ ...base, flow: 'move', cat: 'Roth contribution' })
    else buys.push({ id: r.id, kind: 'buy', date: r.date, amount: r.amount, note: r.note, qty: r.qty, ticker: r.ticker!, type: r.type ?? 'ETF', account: r.account ?? 'Other', source: r.source ?? 'Other' })
  }
  for (const [k, t] of Object.entries(d.tiles)) {
    if (t.hold || t.seed || t.buy || t.skip || !t.date) continue
    const [i, n] = parseKey(k)
    const info = { id: 'tile-' + k, kind: 'tile' as const, tile: k, date: t.date, amount: tileCost(d, i, n), note: `Tile ${n} · ${t.source}` }
    if (i === SCHD) buys.push({ ...info, ticker: 'SCHD', type: 'ETF', account: t.account || 'Brokerage', source: t.source })
    else money.push({ ...info, cat: i === DEBT ? 'Debt payoff' : d.challenges[i].name, flow: i === DEBT ? 'out' : 'move' })
  }
  const newest = (a: { date: string }, b: { date: string }) => b.date.localeCompare(a.date)
  return { money: money.sort(newest), buys: buys.sort(newest) }
}

export function summary(d: Data, period: string, l = ledger(d)) {
  const rows = l.money.filter(r => r.date.startsWith(period))
  const earned = total(rows.filter(r => r.flow === 'in')), spent = total(rows.filter(r => r.flow === 'out'))
  return { earned, spent, net: earned - spent, moved: total(rows.filter(r => r.flow === 'move')), invested: total(l.buys.filter(r => r.date.startsWith(period))) }
}

export function groupBy<T extends { amount: Cents }>(rows: T[], by: (r: T) => string) {
  const m = new Map<string, T[]>()
  for (const r of rows) m.set(by(r), [...(m.get(by(r)) ?? []), r])
  return [...m].map(([name, items]) => ({ name, items, amount: total(items) })).sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name))
}

/** Shares and weighted average cost, only when every purchase has a quantity. */
export function shareStats(items: BuyRow[]) {
  if (!items.length || !items.every(x => Number(x.qty) > 0)) return null
  const shares = sum(items, x => Number(x.qty))
  return { shares, average: Math.round(total(items) / shares) }
}

/* ---------- tasks ---------- */
export const isDue = (t: Task, day: ISODate) =>
  t.habit ? t.date <= day && (!t.days?.length || t.days.includes(weekday(day))) : t.date === day
export const tasksOn = (d: Data, day: ISODate) =>
  d.tasks.filter(t => isDue(t, day)).sort((a, b) => (a.time || '99').localeCompare(b.time || '99') || a.name.localeCompare(b.name))
export const overdue = (d: Data, today: ISODate) =>
  d.tasks.filter(t => !t.habit && t.date < today && !t.done.length).sort((a, b) => a.date.localeCompare(b.date))
export const upcoming = (d: Data, today: ISODate) =>
  d.tasks.filter(t => !t.habit && t.date > today && !t.done.length).sort((a, b) => a.date.localeCompare(b.date))
/** Consecutive scheduled days completed. Today only counts once it is done. */
export function streak(t: Task, today: ISODate) {
  let n = 0
  for (let day = today; day >= t.date; day = shiftDay(day, -1)) {
    if (!isDue(t, day)) continue
    if (t.done.includes(day)) n++
    else if (day !== today) break
  }
  return n
}

export const goalSaved = (d: Data, id: string) =>
  (d.goals.find(g => g.id === id)?.amount ?? 0) + total(d.entries.filter((r: Entry) => r.goal === id))
