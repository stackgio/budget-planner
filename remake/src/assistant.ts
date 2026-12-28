/**
 * Local answers from recorded data, using the same functions as every screen. Read-only.
 *
 * To add an AI service later, implement AssistantProvider and pass it to the Assistant page.
 * Give a model the results of these calculations, not raw records, and never let it do the math.
 */
import type { Data, ISODate, Plan } from './model/types'
import { allocate, groupBy, ledger, nextPayday, overdue, paychecks, roth, shareStats, split, summary, tasksOn, tileSummary, goalSaved } from './model/model'
import { labels } from './model/template'
import { cash, daysBetween, monthName, parseMoney, pretty, shiftMonth, total } from './model/util'

export interface Answer { text: string; rows?: { label: string; value: string }[]; plan?: { amount: number; plan: Plan } }
export interface AssistantProvider { name: string; ask(question: string, data: Data, today: ISODate): Promise<Answer> | Answer }

const months = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
const notTickers = new Set('a an all and any are bank by cash did do etf etfs far for from fund funds have how i in is it last me month months much my of on roth so stock stocks that the this to today total was week what year years ytd ira debt paycheck income money far now since'.split(' '))

function periodOf(q: string, today: string, fallback: 'month' | 'year' = 'month') {
  const year = today.slice(0, 4), month = today.slice(0, 7)
  const y = /\b(20\d\d)\b/.exec(q)?.[1]
  const named = months.findIndex(m => new RegExp(m === 'may' ? '\\b(in|for|during) may\\b' : `\\b(${m}|${m.slice(0, 3)})\\b`).test(q))
  let p = fallback === 'year' ? year : month
  if (named >= 0) p = `${y ?? year}-${String(named + 1).padStart(2, '0')}`
  else if (/last month|previous month/.test(q)) p = shiftMonth(month, -1)
  else if (/last year|previous year/.test(q)) p = String(+year - 1)
  else if (y) p = y
  else if (/this month/.test(q)) p = month
  else if (/year|ytd/.test(q)) p = year
  return { key: p, label: p.length === 4 ? p : monthName(p) }
}
function days(from: string, to: string) {
  const n = daysBetween(from, to)
  return n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`
}
const full = { weekday: 'long', month: 'long', day: 'numeric' } as const

export function answer(question: string, d: Data, today: ISODate): Answer {
  const q = question.toLowerCase().replaceAll('’', "'")
  const l = ledger(d)
  // years are periods, not amounts, unless written with a dollar sign
  const amountText = /\$\s?([\d,]+(?:\.\d{1,2})?)/.exec(q)?.[1] ?? q.replace(/\b20\d\d\b/g, '').match(/\b\d[\d,]*(?:\.\d{1,2})?\b/)?.[0]
  const amount = amountText ? parseMoney(amountText) : null

  if (/overtime|\bot\b/.test(q) && amount) {
    const plan = split(d, amount, today.slice(0, 4) < d.overtime.slice(0, 4) ? d.overtime.slice(0, 4) : today.slice(0, 4))
    return { text: `Here is how ${cash(amount)} of overtime would be split under your rules. This is a preview and nothing was saved.`, plan: { amount, plan } }
  }
  if (/paycheck|check|split|budget/.test(q) && amount) {
    const parts = allocate(amount, d.rates)
    return { text: `A ${cash(amount)} paycheck splits like this. Nothing was saved.`, rows: parts.map((v, i) => ({ label: `${labels[i]} ${d.rates[i]}%`, value: cash(v) })) }
  }
  if (/(when|next|how long|days).*(paid|pay|check|overtime)|payday/.test(q)) {
    const a = nextPayday(d, 'regular', today), b = nextPayday(d, 'overtime', today)
    return { text: `Your next regular paycheck is expected ${pretty(a, full)}, ${days(today, a)}. Overtime, if you worked any, is expected ${pretty(b, full)}, ${days(today, b)}.` }
  }
  if (/bill|unpaid|haven't.*paid/.test(q)) {
    const unpaid = paychecks(d).flatMap(p => (p.bills ?? []).filter(b => !b.paid).map(b => ({ label: `${b.name} · ${pretty(p.date)} check`, amount: b.amount })))
    if (!paychecks(d).length) return { text: 'You haven’t logged a regular paycheck yet, so there is no bill checklist to review. Your planned bills per check are below.', rows: d.bills.map(b => ({ label: b.name, value: cash(b.amount) })) }
    if (!unpaid.length) return { text: 'Every bill on your logged paychecks is checked off.' }
    return { text: `You have ${cash(total(unpaid))} in unpaid bills.`, rows: unpaid.map(b => ({ label: b.label, value: cash(b.amount) })) }
  }
  if (/roth/.test(q)) {
    const y = /\b(20\d\d)\b/.exec(q)?.[1] ?? today.slice(0, 4), r = roth(d, y)
    return { text: `For tax year ${y} you have confirmed ${cash(r.paid)} in Roth deposits, with ${cash(r.pending)} reserved by overtime plans.` + (r.goal === undefined ? ' No personal target is set for that year.' : ` That leaves ${cash(r.free)} of your ${cash(r.goal)} target.`) }
  }
  if (/debt|owe/.test(q)) {
    const s = tileSummary(d, 0)
    return { text: `You have ${cash(s.left)} left on your debt challenge. You’ve paid ${cash(s.paid)} of ${cash(s.goal)}` + (s.planned ? `, and ${cash(s.planned)} is reserved but not paid yet.` : '.') + ' This tracks your challenge, not a lender balance.' }
  }
  if (/emergency|moving|saving|saved|challenge|goal/.test(q)) {
    const s = tileSummary(d, 1)
    return {
      text: `Your savings challenge has ${cash(s.paid)} confirmed of ${cash(s.goal)}.`,
      rows: [
        { label: 'Emergency fund', value: cash(s.paid / 2) }, { label: 'Moving out', value: cash(s.paid / 2) },
        { label: 'Debt payoff', value: `${cash(tileSummary(d, 0).paid)} of ${cash(tileSummary(d, 0).goal)}` },
        { label: 'SCHD', value: `${cash(tileSummary(d, 2).paid)} of ${cash(tileSummary(d, 2).goal)}` },
        ...d.goals.map(g => ({ label: g.name, value: `${cash(goalSaved(d, g.id))} of ${cash(g.target)}` })),
      ],
    }
  }
  const known = new Set(l.buys.map(b => b.ticker))
  const words = question.match(/[A-Za-z][A-Za-z0-9.-]*/g) ?? []
  const ticker = words.map(w => w.toUpperCase().replace(/[.-]$/, '')).find(w => known.has(w) && !notTickers.has(w.toLowerCase()))
    ?? (/invest|bought|buy|own|share/.test(q) ? words.find(w => /^[A-Z]{2,5}$/.test(w) && !notTickers.has(w.toLowerCase()))
      ?? /(?:in|of|on)\s+([a-z]{2,5})\b(?!\w)/g.exec(q)?.slice(1).find(w => !notTickers.has(w) && !months.some(m => m.startsWith(w)))?.toUpperCase() : undefined)
  if (ticker) {
    const all = l.buys.filter(b => b.ticker === ticker)
    if (!all.length) return { text: `You haven’t recorded any ${ticker} purchases.` }
    const y = today.slice(0, 4), s = shareStats(all), p = periodOf(q, today, 'year')
    const rows = [{ label: 'All time', value: cash(total(all)) }]
    if (p.key !== y) rows.unshift({ label: y, value: cash(total(all.filter(b => b.date.startsWith(y)))) })
    if (s) rows.push({ label: 'Shares', value: String(+s.shares.toFixed(6)) }, { label: 'Average cost', value: cash(s.average) })
    return { text: `You recorded ${cash(total(all.filter(b => b.date.startsWith(p.key))))} of ${ticker} purchases in ${p.label}. Starting challenge progress isn’t included.`, rows }
  }
  if (/invest|etf|stock|portfolio|bought/.test(q)) {
    const p = periodOf(q, today), rows = l.buys.filter(b => b.date.startsWith(p.key))
    if (!rows.length) return { text: `No purchases are recorded for ${p.label}.` + (p.key.length === 7 ? ` Your ${p.key.slice(0, 4)} total is ${cash(summary(d, p.key.slice(0, 4), l).invested)}.` : '') }
    return { text: `You recorded ${cash(total(rows))} of purchases in ${p.label}.`, rows: groupBy(rows, r => r.ticker).map(g => ({ label: g.name, value: cash(g.amount) })) }
  }
  if (/today|task|to do|overdue|habit/.test(q)) {
    const open = tasksOn(d, today).filter(t => (t.habit ? !t.done.includes(today) : !t.done.length)), late = overdue(d, today)
    if (!open.length && !late.length) return { text: 'Your checklist is clear today.' }
    return { text: `${open.length} left for today${late.length ? ` and ${late.length} overdue` : ''}.`, rows: [...open.map(t => ({ label: t.name, value: 'Today' })), ...late.map(t => ({ label: t.name, value: `Due ${pretty(t.date)}` }))] }
  }
  if (/money|spen[dt]|expense|earn|income|made|left|remaining|compare/.test(q)) {
    const p = periodOf(q, today), s = summary(d, p.key, l)
    const earning = /earn|income|made/.test(q) && !/spen[dt]/.test(q)
    const groups = groupBy(l.money.filter(r => r.date.startsWith(p.key) && r.flow === (earning ? 'in' : 'out')), r => r.cat)
    if (!s.earned && !s.spent) return { text: `No income or spending is recorded for ${p.label}.` }
    return {
      text: `In ${p.label} you earned ${cash(s.earned)} and spent ${cash(s.spent)}, a difference of ${cash(s.net)}. You also invested ${cash(s.invested)} and moved ${cash(s.moved)} in transfers.`,
      rows: groups.slice(0, 6).map(g => ({ label: g.name, value: cash(g.amount) })),
    }
  }
  return { text: 'I can answer questions about spending, income, investments, a ticker, debt, savings, Roth deposits, bills, paydays and tasks. I can also preview a paycheck or overtime split. Try one of the suggestions.' }
}

export const localAssistant: AssistantProvider = { name: 'On-device calculations', ask: answer }
