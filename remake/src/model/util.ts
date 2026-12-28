import type { Cents, ISODate } from './types'

/* ---------- money ---------- */
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
export const cash = (c: Cents) => usd.format(c / 100)
export const short = (c: Cents) => cash(c).replace(/\.00$/, '')
export const toInput = (c: Cents) => (c / 100).toFixed(2)
export const MAX = 999_999_999

/** Reads "1,234.50" or "$20" straight to cents without floating point. Null when it is not a valid amount. */
export function parseMoney(text: string): Cents | null {
  const m = /^\$?(\d*)(?:\.(\d{0,2}))?$/.exec(text.trim().replace(/,/g, ''))
  if (!m || (!m[1] && !m[2])) return null
  const c = Number(m[1] || 0) * 100 + Number((m[2] || '').padEnd(2, '0'))
  return c <= MAX ? c : null
}
export const sum = <T>(rows: T[], fn: (r: T) => number): number => rows.reduce((s, r) => s + fn(r), 0)
export const total = (rows: { amount: Cents }[]) => sum(rows, r => r.amount)
export const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1)

/* ---------- dates ---------- */
const ny = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' })
export function todayNY(now = new Date()): ISODate {
  const p = Object.fromEntries(ny.formatToParts(now).map(x => [x.type, x.value]))
  return `${p.year}-${p.month}-${p.day}`
}
/** Date-only values sit at noon UTC, so daylight saving can never move them. */
export const dateObj = (d: ISODate) => new Date(d + 'T12:00:00Z')
export const iso = (d: Date): ISODate => d.toISOString().slice(0, 10)
export const isDate = (d: unknown): d is ISODate =>
  typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(+dateObj(d)) && iso(dateObj(d)) === d
export const shiftDay = (d: ISODate, n: number) => iso(new Date(+dateObj(d) + n * 86_400_000))
export const daysBetween = (from: ISODate, to: ISODate) => Math.round((+dateObj(to) - +dateObj(from)) / 86_400_000)
export const weekday = (d: ISODate) => dateObj(d).getUTCDay()
export const pretty = (d: ISODate, o: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }) =>
  dateObj(d).toLocaleDateString('en-US', { ...o, timeZone: 'UTC' })
export const long = (d: ISODate) => pretty(d, { month: 'short', day: 'numeric', year: 'numeric' })
export const monthName = (period: string, o: Intl.DateTimeFormatOptions = { month: 'long', year: 'numeric' }) => pretty(period + '-01', o)
export function shiftMonth(period: string, n: number) {
  const [y, m] = period.split('-').map(Number)
  const t = y * 12 + m - 1 + n
  return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`
}
export const monthsOf = (year: string) => range(12).map(n => `${year}-${String(n).padStart(2, '0')}`)
export function clock(t: string) {
  const [h, m] = t.split(':').map(Number)
  return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}`
}

/** randomUUID needs a secure context, getRandomValues does not. */
export function newId() {
  const b = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(b, x => x.toString(16).padStart(2, '0')).join('')
}
