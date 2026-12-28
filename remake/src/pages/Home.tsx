import { BriefcaseBusiness, Clock3, Eye, EyeOff, ReceiptText, TrendingUp } from 'lucide-react'
import { ledger, overdue, summary, tasksOn } from '../model/model'
import { monthName, pretty, total } from '../model/util'
import { ActivityList, Counting, Ico, Landscape, Link, Money, newestFirst, Section, tones } from '../ui/bits'
import { useApp, type Modal } from '../ui/ctx'
import { Allocation, BillRow, ChallengeRow, isDone, Payday, TaskRow, useLatestPay, useShift } from './parts'

const shortcuts = [['pay', 'Paycheck', BriefcaseBusiness], ['expense', 'Expense', ReceiptText], ['buy', 'Invest', TrendingUp], ['ot', 'Overtime', Clock3]] as const

export default function Home() {
  const { d, today, period, go, open, hidden, toggleHidden } = useApp()
  const l = ledger(d), m = summary(d, period, l), pay = useLatestPay().find(p => !p.extra)
  const shift = useShift(today), list = tasksOn(d, today), late = overdue(d, today).length
  const recent = [...l.money, ...l.buys].filter(r => r.date.startsWith(period)).sort(newestFirst).slice(0, 5)
  return (
    <div className="dashboard">
      <div className="maincol">
        <section className="hero" aria-label="Month summary"><Landscape /><div className="layer">
          <div className="heroLabel">Income after spending <button type="button" aria-label={hidden ? 'Show amounts' : 'Hide amounts'} onClick={toggleHidden}>{hidden ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
          <div className="heroNum" data-testid="net"><Counting v={m.net} /></div>
          <div className="heroNote">{monthName(period)} · before transfers and investments. Not a bank balance.</div>
          <div className="heroStats">
            <button type="button" onClick={() => go('Cash flow', 'Income')}><span>Earned</span><strong data-testid="earned"><Money v={m.earned} /></strong></button>
            <button type="button" onClick={() => go('Cash flow', 'Spending')}><span>Spent</span><strong data-testid="spent"><Money v={m.spent} /></strong></button>
            <button type="button" onClick={() => go('Investments')}><span>Invested</span><strong data-testid="invested"><Money v={m.invested} /></strong></button>
          </div>
        </div></section>
        <div className="shortcuts">{shortcuts.map(([kind, text, I], i) => <button type="button" key={kind} onClick={() => open({ kind } as Modal)}><Ico i={I} t={tones[i]} />{text}</button>)}</div>
        <Section title={pay ? 'Payday checklist' : 'Your paycheck plan'} action={<Link onClick={() => go('Budget')}>Budget</Link>}>
          <div className="row"><strong className="med"><Money v={pay?.amount ?? d.pay} /></strong><small>{pay ? `${pretty(pay.date)} · ${pay.bills!.filter(b => b.paid).length} of ${pay.bills!.length} paid` : 'Planned take-home'}</small></div>
          <Allocation amount={pay?.amount ?? d.pay} rates={pay?.rates ?? d.rates} />
          {pay ? pay.bills!.map((b, i) => <BillRow key={i} pay={pay} bill={b} index={i} />)
            : <div className="row below"><small>{d.bills.length} bills ready · <Money v={total(d.bills)} /></small><Link onClick={() => open({ kind: 'pay' })}>Log paycheck</Link></div>}
        </Section>
        <Section title="Recent activity" action={<Link onClick={() => go('Cash flow')}>View all</Link>}><ActivityList rows={recent} /></Section>
      </div>
      <div className="sidecol">
        <Section title="Next paydays"><Payday stream="regular" /><Payday stream="overtime" /></Section>
        <Section title="Today" action={<Link onClick={() => go('Tasks')}>View tasks</Link>}>
          <div className="shift"><small>{pretty(today, { weekday: 'long', month: 'short', day: 'numeric' })}</small><b>{shift}</b></div>
          {list.slice(0, 5).map(t => <TaskRow key={t.id} t={t} day={today} />)}
          <div className="row below"><small>{list.length ? `${list.filter(t => isDone(t, today)).length} of ${list.length} done` : 'No tasks planned'}{late > 0 && <span className="negative"> · {late} overdue</span>}</small><Link onClick={() => open({ kind: 'task' })}>+ Task</Link></div>
        </Section>
        <Section title="Challenges" action={<Link onClick={() => go('Challenges')}>View all</Link>}>{[0, 1, 2].map(i => <ChallengeRow key={i} i={i} />)}</Section>
      </div>
    </div>
  )
}
