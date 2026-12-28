import type { Challenge, Data } from './types'
import { ledger, parseKey } from './model'
import { isDate, MAX, toInput } from './util'
import { template } from './template'

type Obj = Record<string, unknown>
const isObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x)
const isStr = (x: unknown, max = 200): x is string => typeof x === 'string' && x.length <= max
const isCents = (x: unknown, min = 0): x is number => Number.isSafeInteger(x) && (x as number) >= min && (x as number) <= MAX
const kinds = ['pay', 'ot', 'income', 'expense', 'transfer', 'roth', 'buy']

/**
 * Checks a backup before it can replace anything. Accepts this app's files and exports from the
 * earlier Stack Daily, which had no challenge definitions, so `current` supplies those.
 */
export function parseBackup(text: string, current: Data): Data {
  const bad = (why: string): never => { throw new Error(`This file can’t be used: ${why}. Nothing was changed.`) }
  let raw: unknown
  try { raw = JSON.parse(text) } catch { return bad('it is not a Stack Daily backup') }
  if (!isObj(raw)) return bad('it is not a Stack Daily backup')
  const r = raw, base = template()
  const list = (k: string): Obj[] => {
    const v = r[k]
    if (!Array.isArray(v) || !v.every(isObj)) return bad(`its ${k} are missing or damaged`)
    return v
  }
  if (r.schema !== undefined && r.schema !== 1) bad('it came from a newer version of the app')
  if (!isStr(r.name, 30)) bad('the name is missing')
  if (!isCents(r.pay, 1)) bad('the paycheck amount is invalid')
  if (!isDate(r.regular) || !isDate(r.overtime)) bad('a payday date is invalid')
  if (!Array.isArray(r.rates) || r.rates.length !== 4 || !r.rates.every(x => Number.isInteger(x) && x >= 0) || r.rates.reduce((a: number, b: number) => a + b, 0) !== 100) bad('the budget percentages do not add up to 100')
  if (!isCents(r.reserve) || ![0, 1, 2, 3].includes(r.weight as number)) bad('the overtime rules are invalid')
  if (r.order !== undefined && !(Array.isArray(r.order) && r.order.length <= 8 && r.order.every(x => x === 0 || x === 1))) bad('the overtime order is invalid')
  if (!isObj(r.room) || !Object.entries(r.room).every(([y, v]) => /^\d{4}$/.test(y) && isCents(v))) bad('a Roth target is invalid')

  const challenges = (r.challenges === undefined ? current.challenges : r.challenges) as Challenge[]
  if (!Array.isArray(challenges) || challenges.length !== 3 || !challenges.every(c => isObj(c) && isStr(c.name, 60) && isStr(c.short, 30) && isStr(c.desc) && Number.isInteger(c.count) && c.count > 0 && c.count <= 1000 && isObj(c.special) && Object.values(c.special).every(v => isCents(v, 1)))) bad('the challenges are damaged')

  const ids = new Set<string>()
  const unique = (o: Obj) => { if (!isStr(o.id, 80) || !o.id || ids.has(o.id)) bad('it has missing or repeated record ids'); ids.add(o.id as string) }
  const bill = (b: Obj) => isStr(b.name, 90) && !!b.name && isCents(b.amount, 1) && (!b.paid || isDate(b.date))
  const entries = list('entries')
  for (const e of entries) {
    unique(e)
    if (!kinds.includes(e.kind as string) || !isDate(e.date) || !isCents(e.amount, 1)) bad('a transaction has an invalid date or amount')
    for (const f of ['note', 'cat', 'account', 'source']) if (e[f] != null && !isStr(e[f])) bad('a transaction has invalid text')
    if (e.kind === 'pay' && !(Array.isArray(e.bills) && e.bills.every(b => isObj(b) && bill(b)) && Array.isArray(e.rates) && e.rates.length === 4 && e.rates.every(Number.isInteger))) bad('a paycheck is damaged')
    if (e.kind === 'ot' && !(isCents(e.roth) && isCents(e.fun) && Array.isArray(e.picks) && e.picks.length === 3 && Array.isArray(e.shares) && e.shares.length === 3 && e.shares.every(s => isCents(s))
      && (e.shares as number[]).reduce((a, b) => a + b, 0) + e.roth + e.fun === e.amount && (!e.sent || isDate(e.sent)))) bad('an overtime plan does not add up')
    if (e.kind === 'buy' && !isStr(e.ticker, 12)) bad('a purchase has no ticker')
    if (e.year != null) e.year = String(e.year)
    if (e.qty === '') delete e.qty
  }
  const has = (id: unknown, kind: string) => entries.some(e => e.id === id && e.kind === kind)
  if (!isObj(r.tiles)) bad('the tiles are missing')
  for (const [k, t] of Object.entries(r.tiles as Obj)) {
    const [i, n] = parseKey(k)
    if (!/^[012]-\d+$/.test(k) || !isObj(t) || !isStr(t.source, 90)) return bad('a tile is damaged')
    if (n < 1 || n > challenges[i].count) bad(r.challenges ? 'a tile is outside its challenge' : 'its tiles don’t match your challenges. Load your setup file first')
    if (!t.seed && !isDate(t.date)) bad('a tile has no date')
    if ((t.ot && !has(t.ot, 'ot')) || (t.buy && !has(t.buy, 'buy')) || (t.hold && !t.ot)) bad('a tile points to a record that is missing')
  }
  const tasks = list('tasks')
  for (const t of tasks) { unique(t); if (!isStr(t.name) || !isDate(t.date) || !Array.isArray(t.done) || !t.done.every(isDate)) bad('a task is damaged') }
  const goals = list('goals')
  for (const g of goals) { unique(g); if (!isStr(g.name) || !isCents(g.amount) || !isCents(g.target, 1)) bad('a goal is damaged') }
  const bills = list('bills')
  if (!bills.every(bill)) bad('a recurring bill is damaged')
  const s = r.shift
  if (s !== undefined && !(isObj(s) && isStr(s.label, 30) && isStr(s.start, 5) && isStr(s.end, 5) && Array.isArray(s.days) && s.days.every(x => Number.isInteger(x) && x >= 0 && x <= 6))) bad('the work schedule is invalid')

  return structuredClone({
    schema: 1, name: r.name, pay: r.pay, regular: r.regular, overtime: r.overtime, rates: r.rates, reserve: r.reserve,
    weight: r.weight, sequential: !!r.sequential, order: r.order ?? base.order, room: r.room, challenges,
    tiles: r.tiles, entries, tasks, goals, bills, shift: s ?? current.shift,
  }) as unknown as Data
}

/** Every ledger line, with formula-looking text defused for spreadsheets. */
export function toCSV(d: Data) {
  const { money, buys } = ledger(d)
  const cell = (v: unknown) => {
    let s = String(v ?? '')
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s
    return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
  }
  const flow = { in: 'Income', out: 'Spending', move: 'Transfer' }
  const rows = [
    ...money.map(r => [r.date, flow[r.flow], r.cat, toInput(r.amount), '', '', r.note]),
    ...buys.map(r => [r.date, 'Investment', r.ticker, toInput(r.amount), r.qty, r.account, r.note || r.source]),
  ].sort((a, b) => String(b[0]).localeCompare(String(a[0])))
  return [['Date', 'Type', 'Category', 'Amount', 'Shares', 'Account', 'Note'], ...rows].map(r => r.map(cell).join(',')).join('\n')
}
