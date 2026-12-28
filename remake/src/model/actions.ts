/**
 * Every change to the data goes through one of these functions. Each edits a private copy,
 * and throws a plain-language Error when a change would break a rule, so nothing half-saves.
 */
import type { Bill, Cents, Data, Entry, ISODate, Task, Tile } from './types'
import { SCHD, confirmedTiles, key, parseKey, pendingTiles, roth, split, tileCost } from './model'
import { isDate, newId, range } from './util'

const fail = (m: string): never => { throw new Error(m) }
const find = (d: Data, id: string) => d.entries.find(e => e.id === id) ?? fail('That record no longer exists.')
const put = (d: Data, e: Entry) => {
  const i = d.entries.findIndex(x => x.id === e.id)
  if (i < 0) d.entries.push(e); else d.entries[i] = e
  return e.id
}
function check(amount: Cents, date?: ISODate) {
  if (!Number.isSafeInteger(amount) || amount < 1) fail('Enter an amount above zero.')
  if (date !== undefined && !isDate(date)) fail('Choose a valid date.')
}

/* ---------- paychecks and bills ---------- */
export function savePay(d: Data, f: { id?: string; date: ISODate; amount: Cents; extra: boolean; note?: string }) {
  check(f.amount, f.date)
  if (d.entries.some(e => e.kind === 'pay' && e.id !== f.id && e.date === f.date && !!e.extra === f.extra))
    fail(f.extra ? 'An extra check is already logged on this date.' : 'This payday is already logged. Edit that check instead.')
  const old = f.id ? find(d, f.id) : null
  return put(d, {
    id: old?.id ?? newId(), kind: 'pay', date: f.date, amount: f.amount, note: f.note, extra: f.extra,
    rates: old?.rates ?? [...d.rates],
    bills: old?.bills ?? (f.extra ? [] : d.bills.map(b => ({ name: b.name, amount: b.amount, paid: false }))),
  })
}
export function setBillPaid(d: Data, payId: string, index: number, paid: boolean, date: ISODate) {
  const b = find(d, payId).bills?.[index] ?? fail('That bill no longer exists.')
  if (paid && !b.paid) b.date = date
  b.paid = paid
}
export function saveBill(d: Data, payId: string, index: number | null, b: Bill, repeat: boolean) {
  check(b.amount, b.date)
  if (!b.name) fail('Enter a bill name.')
  const bills = (find(d, payId).bills ??= [])
  const oldName = index === null ? b.name : bills[index].name
  if (index === null) bills.push(b); else bills[index] = b
  if (repeat) {
    const i = d.bills.findIndex(x => x.name === oldName)
    const t = { name: b.name, amount: b.amount }
    if (i < 0) d.bills.push(t); else d.bills[i] = t
  }
}
export const removeBill = (d: Data, payId: string, index: number) => { find(d, payId).bills!.splice(index, 1) }
export function saveTemplate(d: Data, index: number | null, b: Bill) {
  check(b.amount)
  if (!b.name) fail('Enter a bill name.')
  if (d.bills.some((x, i) => i !== index && x.name.toLowerCase() === b.name.toLowerCase())) fail('A recurring bill already has that name.')
  if (index === null) d.bills.push(b); else d.bills[index] = b
}
export function savePayRules(d: Data, pay: Cents, rates: number[]) {
  check(pay)
  if (rates.length !== 4 || rates.some(r => !Number.isInteger(r) || r < 0 || r > 100)) fail('Use whole percentages from 0 to 100.')
  if (rates.reduce((a, b) => a + b, 0) !== 100) fail('The four percentages must add up to 100.')
  d.pay = pay; d.rates = rates
}

/* ---------- overtime ---------- */
export function saveOvertime(d: Data, f: { id?: string; date: ISODate; amount: Cents; year: string; note?: string }) {
  check(f.amount, f.date)
  if (!/^20\d\d$/.test(f.year)) fail('Enter a Roth tax year like 2027.')
  if (d.entries.some(e => e.kind === 'ot' && e.id !== f.id && e.date === f.date)) fail('This overtime payday is already logged. Open it instead.')
  const old = f.id ? find(d, f.id) : null
  if (old && old.amount === f.amount && old.year === f.year) return put(d, { ...old, date: f.date, note: f.note })
  if (old && (old.sent || confirmedTiles(d, old.id).length))
    fail('Part of this plan is already confirmed. Undo those confirmations before changing the amount or tax year.')
  const id = old?.id ?? newId()
  if (old) { // release the old reservations and stop counting its Roth share before planning again
    pendingTiles(d, id).forEach(k => delete d.tiles[k])
    d.entries = d.entries.filter(e => e.id !== id)
  }
  const plan = split(d, f.amount, f.year)
  plan.picks.forEach((ns, i) => ns.forEach(n => { d.tiles[key(i, n)] = { ot: id, hold: true, source: 'Overtime', date: f.date } }))
  return put(d, { id, kind: 'ot', date: f.date, amount: f.amount, note: f.note, ...plan })
}
export function confirmOvertime(d: Data, id: string, f: { tiles: string[]; roth: boolean; date: ISODate; account: string }) {
  if (!isDate(f.date)) fail('Choose a valid date.')
  if (!f.tiles.length && !f.roth) fail('Select at least one payment.')
  const e = find(d, id)
  for (const k of f.tiles) {
    const t = d.tiles[k]
    if (t?.ot !== id || !t.hold) fail('That tile is no longer reserved.')
    d.tiles[k] = { ot: id, source: 'Overtime', date: f.date, ...(parseKey(k)[0] === SCHD ? { account: f.account } : {}) }
  }
  if (f.roth && e.roth) e.sent = f.date
}
export const undoOvertimeRoth = (d: Data, id: string) => { delete find(d, id).sent }

/* ---------- challenge tiles ---------- */
/** Open and reserved tiles become paid. Paid tiles reopen, or go back to reserved when a plan owns them. */
export function applyTiles(d: Data, keys: string[], f: { date: ISODate; source: string; account: string; skip: boolean }) {
  if (!isDate(f.date)) fail('Choose a valid date.')
  if (!keys.length) fail('Select at least one tile.')
  for (const k of keys) {
    const t = d.tiles[k]
    if (t && !t.hold) reopenTile(d, k)
    else d.tiles[k] = {
      ...(t?.ot ? { ot: t.ot } : {}), source: t?.ot ? 'Overtime' : f.source, date: f.date,
      ...(parseKey(k)[0] === SCHD ? { account: f.account } : {}), ...(f.skip ? { skip: true } : {}),
    }
  }
}
export function reopenTile(d: Data, k: string) {
  const t = d.tiles[k]
  if (!t || t.hold) return
  if (t.ot) d.tiles[k] = { ot: t.ot, hold: true, source: 'Overtime', date: t.date }
  else delete d.tiles[k]
}
export function editTile(d: Data, k: string, f: { date: ISODate; source: string; account: string; skip: boolean }) {
  if (!isDate(f.date)) fail('Choose a valid date.')
  const t = d.tiles[k]
  if (!t || t.hold || t.seed || t.buy) return fail('This tile cannot be edited here.')
  const next: Tile = { source: t.ot ? 'Overtime' : f.source, date: f.date }
  if (t.ot) next.ot = t.ot
  if (f.skip) next.skip = true
  if (parseKey(k)[0] === SCHD) next.account = f.account
  d.tiles[k] = next
}

/* ---------- investments ---------- */
/** The SCHD tile a purchase could cover, and whether linking is allowed. */
export function linkable(d: Data, ticker: string, amount: Cents, buyId?: string) {
  if (ticker.trim().toUpperCase() !== 'SCHD') return null
  const n = range(d.challenges[SCHD].count).find(x => tileCost(d, SCHD, x) === amount)
  if (n === undefined) return null
  const k = key(SCHD, n), t = d.tiles[k]
  const state = !t ? 'open' : t.buy ? (t.buy === buyId ? 'linked' : 'covered') : t.seed ? 'covered' : t.hold ? 'reserved' : 'replace'
  return { n, k, state } as { n: number; k: string; state: 'open' | 'linked' | 'covered' | 'reserved' | 'replace' }
}
function detachBuy(d: Data, id: string) {
  for (const [k, t] of Object.entries(d.tiles)) if (t.buy === id) reopenTile(d, k)
}
export function saveBuy(d: Data, f: { id?: string; date: ISODate; amount: Cents; ticker: string; type: 'ETF' | 'Stock'; account: string; source: string; qty?: string; note?: string; link: boolean }) {
  check(f.amount, f.date)
  const ticker = f.ticker.trim().toUpperCase()
  if (!/^[A-Z][A-Z0-9.-]{0,11}$/.test(ticker)) fail('Enter a valid ticker, like VOO.')
  if (f.qty && !(Number(f.qty) > 0)) fail('Shares must be above zero, or leave them blank.')
  const id = f.id ? find(d, f.id).id : newId()
  detachBuy(d, id)
  if (f.link) {
    const m = linkable(d, ticker, f.amount)
    if (!m || m.state === 'covered') return fail('That SCHD tile is already covered.')
    const ot = d.tiles[m.k]?.ot
    d.tiles[m.k] = { ...(ot ? { ot } : {}), buy: id, source: f.source, date: f.date }
  }
  return put(d, { id, kind: 'buy', date: f.date, amount: f.amount, ticker, type: f.type, account: f.account, source: f.source, qty: f.qty || undefined, note: f.note })
}

/* ---------- everything else ---------- */
export function saveMoney(d: Data, f: { id?: string; kind: 'income' | 'expense' | 'transfer'; date: ISODate; amount: Cents; cat: string; note?: string; goal?: string }) {
  check(f.amount, f.date)
  if (!f.cat) fail('Choose a category.')
  return put(d, { ...f, id: f.id ? find(d, f.id).id : newId() })
}
export function saveRoth(d: Data, f: { id?: string; date: ISODate; amount: Cents; year: string; note?: string }) {
  check(f.amount, f.date)
  if (!/^20\d\d$/.test(f.year)) fail('Enter a tax year like 2027.')
  const old = f.id ? find(d, f.id) : null
  if (f.amount > roth(d, f.year).free + (old?.year === f.year ? old.amount : 0))
    fail('This is more than the room left in your Roth target after reservations.')
  return put(d, { ...f, kind: 'roth', id: old?.id ?? newId() })
}
/** Deleting an overtime plan frees unpaid tiles and keeps confirmed ones. Deleting a linked buy hands its tile back. */
export function removeEntry(d: Data, id: string) {
  detachBuy(d, id)
  d.entries = d.entries.filter(e => e.id !== id)
  for (const [k, t] of Object.entries(d.tiles)) if (t.ot === id) { if (t.hold) delete d.tiles[k]; else delete t.ot }
}
export function saveTask(d: Data, f: Omit<Task, 'id' | 'done'> & { id?: string }) {
  if (!f.name) fail('Enter a task name.')
  if (!isDate(f.date)) fail('Choose a valid date.')
  const old = d.tasks.find(t => t.id === f.id)
  const t: Task = { ...f, id: old?.id ?? newId(), done: old?.done ?? [] }
  if (old) d.tasks[d.tasks.indexOf(old)] = t; else d.tasks.push(t)
}
export function setTaskDone(d: Data, id: string, day: ISODate, done: boolean) {
  const t = d.tasks.find(x => x.id === id) ?? fail('That task no longer exists.')
  // a one-time task is either done or not, whatever date it has been moved to
  t.done = t.habit ? t.done.filter(x => x !== day) : []
  if (done) t.done.push(day)
}
export function saveGoal(d: Data, f: { id?: string; name: string; amount: Cents; target: Cents }) {
  if (!f.name) fail('Enter a goal name.')
  check(f.target)
  const old = d.goals.find(g => g.id === f.id)
  if (old) {
    Object.assign(old, f)
    d.entries.filter(e => e.goal === old.id).forEach(e => { e.cat = f.name })
  } else d.goals.push({ ...f, id: newId() })
}
/** Past deposits stay in cash flow as ordinary transfers. */
export function removeGoal(d: Data, id: string) {
  d.goals = d.goals.filter(g => g.id !== id)
  d.entries.forEach(e => { if (e.goal === id) delete e.goal })
}

/** What saving this check would do. When editing, the plan's own reservations are ignored first. Never writes. */
export function previewOvertime(d: Data, amount: Cents, year: string, id?: string) {
  if (!id) return split(d, amount, year)
  const tiles = Object.fromEntries(Object.entries(d.tiles).filter(([, t]) => !(t.ot === id && t.hold)))
  return split({ ...d, tiles, entries: d.entries.filter(e => e.id !== id) }, amount, year)
}
