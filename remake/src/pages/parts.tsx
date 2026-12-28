import { BriefcaseBusiness, Clock3, Coins, HandCoins, House, Landmark, Pencil, Plus, TrendingUp, type LucideIcon } from 'lucide-react'
import type { Bill, Cents, Entry, ISODate, Plan, Task } from '../model/types'
import { allocate, nextPayday, paychecks, roth, streak, tileSummary } from '../model/model'
import { setBillPaid, setTaskDone } from '../model/actions'
import { labels } from '../model/template'
import { cash, clock, daysBetween, pretty, range, total, weekday } from '../model/util'
import { Bar, Ico, Link, Money, Primary, Ring, Row, Section, tones } from '../ui/bits'
import { chartColors } from '../ui/charts'
import { useApp } from '../ui/ctx'

export const chIcons: LucideIcon[] = [HandCoins, House, TrendingUp]

export function Payday({ stream }: { stream: 'regular' | 'overtime' }) {
  const { d, today, go } = useApp(), ot = stream === 'overtime'
  const when = nextPayday(d, stream, today), n = daysBetween(today, when)
  return (
    <button type="button" className="row line" onClick={() => go(ot ? 'Overtime' : 'Budget')}>
      <Ico i={ot ? Clock3 : BriefcaseBusiness} t={ot ? 'lilac' : 'mint'} />
      <span className="grow"><b>{ot ? 'Overtime' : 'Regular pay'}</b><small>{pretty(when, { weekday: 'short', month: 'short', day: 'numeric' })}{ot ? ' · if earned' : ''}</small>
        <span className="fortnight" aria-hidden="true">{range(14).map(i => <i key={i} className={i <= 14 - n ? 'on' : ''} />)}</span></span>
      <span className="countNum">{n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : <><strong>{n}</strong> days</>}</span>
    </button>
  )
}

export function Allocation({ amount, rates }: { amount: Cents; rates: number[] }) {
  const parts = allocate(amount, rates)
  return <>
    <div className="strip" aria-hidden="true">{parts.map((v, i) => v > 0 && <i key={i} style={{ flex: v, background: chartColors[i] }} />)}</div>
    <div className="alloc">{parts.map((v, i) => <div key={i}><small><i className="key" style={{ background: chartColors[i] }} />{labels[i]} {rates[i]}%</small><b><Money v={v} /></b></div>)}</div>
  </>
}

export function BillRow({ pay, bill, index }: { pay: Entry; bill: Bill; index: number }) {
  const { act, open, today } = useApp()
  return (
    <div className="row line task">
      <label className={'checkbox grow ' + (bill.paid ? 'done' : '')}>
        <input type="checkbox" checked={!!bill.paid} onChange={e => { const on = e.target.checked; act(x => setBillPaid(x, pay.id, index, on, today), on ? `${bill.name} logged as spending today` : `${bill.name} expense removed`) }} />
        <span><b>{bill.name}</b><small>{bill.paid ? `Paid ${pretty(bill.date!)}` : 'Not paid yet'}</small></span>
      </label>
      <button type="button" aria-label={`Edit ${bill.name}, ${cash(bill.amount)}`} onClick={() => open({ kind: 'bill', payId: pay.id, index })}><Money v={bill.amount} /> <Pencil size={14} /></button>
    </div>
  )
}

export const isDone = (t: Task, day: ISODate) => (t.habit ? t.done.includes(day) : t.done.length > 0)
export function TaskRow({ t, day }: { t: Task; day: ISODate }) {
  const { act, open, today } = useApp(), done = isDone(t, day), run = t.habit ? streak(t, today) : 0
  return (
    <div className="row line task">
      <label className={'checkbox grow ' + (done ? 'done' : '')}>
        <input type="checkbox" checked={done} onChange={e => { const on = e.target.checked; act(x => setTaskDone(x, t.id, day, on), on ? 'Completed' : 'Reopened') }} />
        <span><b>{t.name}</b><small>{[t.habit ? 'Habit' : day < today ? `Due ${pretty(t.date)}` : 'Task', t.time && clock(t.time), run > 1 && `${run} in a row`].filter(Boolean).join(' · ')}</small></span>
      </label>
      <button type="button" aria-label={'Edit ' + t.name} onClick={() => open({ kind: 'task', r: t })}><Pencil size={15} /></button>
    </div>
  )
}
export function useShift(day: ISODate) {
  const { shift: s } = useApp().d
  return s.days.includes(weekday(day)) ? `${s.label} · ${clock(s.start)} – ${clock(s.end)}` : 'Day off'
}

export function ChallengeRow({ i }: { i: number }) {
  const { d, go } = useApp(), s = tileSummary(d, i), c = d.challenges[i]
  return (
    <button type="button" className="row line challenge" onClick={() => go('Challenges', String(i))}>
      <Ring v={s.paid} of={s.goal} tone={tones[i]} />
      <span className="grow"><span className="row"><b>{c.name}</b><strong><Money v={s.paid} brief /></strong></span>
        <small>{s.done.length} of {c.count} tiles · <Money v={s.left} brief /> left</small>
        {s.planned > 0 && <small className="reservedText"><Money v={s.planned} brief /> reserved</small>}</span>
    </button>
  )
}

export function PlanView({ plan }: { plan: Plan }) {
  const { d } = useApp()
  const tiles = (i: number) => (plan.picks[i].length ? `${plan.picks[i].length === 1 ? 'Tile' : 'Tiles'} ${plan.picks[i].join(', ')}` : 'No full tile fits')
  return <div className="plan">
    <Row title={d.challenges[0].name} icon={chIcons[0]} tone="mint" sub={tiles(0)} end={<Money v={plan.shares[0]} />} />
    <Row title="Emergency fund" icon={chIcons[1]} tone="blue" sub={tiles(1) + (plan.picks[1].length ? ' · half' : '')} end={<Money v={plan.shares[1] / 2} />} />
    <Row title="Moving out" icon={chIcons[1]} tone="blue" sub={plan.picks[1].length ? 'The other half' : 'No full tile fits'} end={<Money v={plan.shares[1] / 2} />} />
    <Row title="Roth IRA" icon={Landmark} tone="lilac" sub={`Tax year ${plan.year}`} end={<Money v={plan.roth} />} />
    <Row title="Fun money" icon={Coins} tone="peach" sub="Yours to spend" end={<Money v={plan.fun} />} />
    <Row title="SCHD" icon={chIcons[2]} tone="gold" sub={tiles(2)} end={<Money v={plan.shares[2]} />} />
  </div>
}

export function RothCard({ year, setYear }: { year: string; setYear: (y: string) => void }) {
  const { d, open, today } = useApp(), r = roth(d, year)
  const y = +today.slice(0, 4)
  const years = [...new Set([y - 1, y, y + 1, year, ...Object.keys(d.room), ...d.entries.flatMap(e => e.year ?? [])].map(String))].sort()
  return (
    <Section title="Roth IRA" action={<Link onClick={() => open({ kind: 'room', year })}>{r.goal === undefined ? 'Set target' : 'Edit target'}</Link>}>
      <div className="row"><small>Contribution tax year</small><select className="smallselect" aria-label="Roth tax year" value={year} onChange={e => setYear(e.target.value)}>{years.map(n => <option key={n}>{n}</option>)}</select></div>
      <strong className="med"><Money v={r.paid} /></strong> <span className="muted">{r.goal !== undefined ? <>of <Money v={r.goal} /></> : 'contributed'}</span>
      {r.goal !== undefined && <Bar label="Roth progress" v={r.paid} planned={r.pending} of={r.goal} tone="lilac" />}
      <div className="row below"><small><Money v={r.pending} /> reserved by overtime</small>{r.goal !== undefined && <small><Money v={r.free} /> open</small>}</div>
      {r.goal === undefined && <p className="note">No target is set for {year}, so overtime won’t cap Roth money. Set one if you have limited room.</p>}
      <div className="below"><Primary icon={Plus} onClick={() => open({ kind: 'roth' })}>Log contribution</Primary></div>
    </Section>
  )
}

export function PayDefaults() {
  const { d, open } = useApp()
  return (
    <Section title="Regular pay defaults" action={<Link onClick={() => open({ kind: 'payRules' })}>Edit</Link>}>
      <p className="muted"><Money v={d.pay} /> per paycheck · {d.rates.join(' / ')} split</p>
      <div className="row below"><b>Recurring bills</b><Link onClick={() => open({ kind: 'template', index: null })}>+ Add</Link></div>
      {d.bills.map((b, i) => <Row key={i} title={b.name} end={<Money v={b.amount} />} onClick={() => open({ kind: 'template', index: i })} />)}
      <div className="row below"><small>Total per check</small><b><Money v={total(d.bills)} /></b></div>
      <small className="below">Changes apply to future checks only.</small>
    </Section>
  )
}
export const useLatestPay = () => paychecks(useApp().d)
