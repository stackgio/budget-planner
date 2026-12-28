import { useState } from 'react'
import { ChevronLeft, ChevronRight, Clock3, Plus } from 'lucide-react'
import { goalSaved, key, nextPayday, overdue, parseKey, pendingTiles, tasksOn, tileCost, tileSummary, upcoming } from '../model/model'
import { cash, long, pretty, range, shiftDay, short, sum, weekday } from '../model/util'
import { Bar, Empty, Link, Money, percent, Primary, Row, Section, Segments, tones } from '../ui/bits'
import { useApp } from '../ui/ctx'
import { ChallengeRow, isDone, RothCard, TaskRow, useShift } from './parts'

export function rulesText(d: ReturnType<typeof useApp>['d']) {
  const names = ['debt', 'savings'], steps = d.order.map(i => `one ${names[i]} tile`)
  return {
    order: (steps.length ? `Each pass tries ${steps.join(', then ')}. ` : 'Debt and savings tiles are skipped. ') + `After the first pass, up to ${short(d.reserve)} is protected for Roth and fun. Then SCHD gets a try, and the passes repeat with whatever is unprotected.`,
    split: ['All leftovers go to fun money.', 'Leftovers go ⅓ to Roth and ⅔ to fun money.', 'Leftovers go ⅔ to Roth and ⅓ to fun money.', 'All leftovers go to Roth.'][d.weight],
  }
}

export function Overtime() {
  const { d, today, open } = useApp(), text = rulesText(d)
  const [year, setYear] = useState(today >= d.overtime ? today.slice(0, 4) : d.overtime.slice(0, 4))
  const ots = d.entries.filter(r => r.kind === 'ot').sort((a, b) => b.date.localeCompare(a.date))
  const inYear = ots.filter(r => r.date.startsWith(year))
  return (
    <div className="columns"><div className="stack">
      <Section title="Overtime pay" action={<Link onClick={() => open({ kind: 'otRules' })}>Edit rules</Link>}>
        <small>Next expected check · {pretty(nextPayday(d, 'overtime', today), { weekday: 'long', month: 'short', day: 'numeric' })}</small>
        <div className="below"><Primary full icon={Plus} onClick={() => open({ kind: 'ot' })}>Split an overtime check</Primary></div>
        <div className="shift"><b>How it’s split</b><p>{text.order}</p><p>{text.split}</p><small>Only whole tiles count, starting with the biggest{d.sequential ? ', except SCHD, which goes smallest first' : ''}. If the next tile costs too much, it’s skipped.</small></div>
        <div className="row below"><small>{year} overtime</small><b><Money v={sum(inYear, r => r.amount)} /></b></div>
        <div className="row"><small>{year} fun money set aside</small><b><Money v={sum(inYear, r => r.fun ?? 0)} /></b></div>
      </Section><RothCard year={year} setYear={setYear} /></div>
      <Section title="Overtime history">{ots.length ? ots.map(p => {
        const n = pendingTiles(d, p.id).length, roth = p.roth && !p.sent
        return <Row key={p.id} icon={Clock3} tone="lilac" title={long(p.date)} sub={n || roth ? <span className="reservedText">{[n && `${n} ${n === 1 ? 'tile' : 'tiles'} to pay`, roth && 'Roth to send'].filter(Boolean).join(' · ')}</span> : 'All confirmed'} end={<Money v={p.amount} />} onClick={() => open({ kind: 'otDetail', id: p.id })} />
      }) : <Empty icon={Clock3} title="No overtime logged yet">Saved checks appear here with anything still waiting to be paid.</Empty>}</Section>
    </div>
  )
}

export function Challenges() {
  const { d, param, go, open } = useApp(), i = [0, 1, 2].includes(+param) ? +param : 0
  const [picked, setPicked] = useState<string[]>([]), [show, setShow] = useState<'All' | 'Available' | 'Reserved' | 'Completed'>('All')
  const c = d.challenges[i], s = tileSummary(d, i), names = d.challenges.map(x => x.short)
  const live = picked.filter(k => parseKey(k)[1] <= d.challenges[parseKey(k)[0]].count)
  const isPaid = (k: string) => !!d.tiles[k] && !d.tiles[k].hold
  const cost = sum(live, k => tileCost(d, ...parseKey(k)) * (isPaid(k) ? -1 : 1))
  const log = Object.entries(d.tiles).filter(([k, t]) => !t.seed && k.startsWith(i + '-')).sort((a, b) => (b[1].date ?? '').localeCompare(a[1].date ?? ''))
  const special = Object.entries(c.special).map(([n, v]) => `Tile ${n} is worth ${cash(v)}`).join('. ')
  const list = { All: range(c.count).reverse(), Available: s.open, Reserved: s.pending, Completed: s.done }[show]
  return (
    <div className="columns wideleft"><Section title={c.name} action={live.length > 0 && <Link onClick={() => setPicked([])}>Clear selection</Link>}>
      <Segments label="Challenge" options={names} value={c.short} onChange={x => go('Challenges', String(names.indexOf(x)))} />
      <div className="row below"><div><strong className="big"><Money v={s.paid} brief /></strong> <span className="muted">of <Money v={s.goal} brief /></span></div><strong className="med">{percent(s.paid, s.goal)}</strong></div>
      <Bar label={c.name} v={s.paid} planned={s.planned} of={s.goal} tone={tones[i]} />
      <div className="stats">{([['Completed', s.done.length, s.paid], ['Reserved', s.pending.length, s.planned], ['Available', s.open.length, s.goal - s.paid - s.planned]] as const).map(([n, count, v]) => <div key={n}><small>{n}</small><b>{count} {count === 1 ? 'tile' : 'tiles'}</b><small><Money v={v} brief /></small></div>)}</div>
      <div className="row"><small><Money v={s.left} brief /> left to finish</small><small>{s.open.length ? `Next tile: ${s.open[0]}` : 'No open tiles'}</small></div>
      <Segments label="Show tiles" options={['All', 'Available', 'Reserved', 'Completed']} value={show} onChange={setShow} />
      <div className="legend"><span><i className="dot paid" />Completed</span><span><i className="dot reserved" />Reserved</span><span><i className="dot selected" />Selected</span></div>
      <div className="tiles">{list.map(n => {
        const k = key(i, n), t = d.tiles[k], on = live.includes(k), state = !t ? 'open' : t.hold ? 'reserved' : 'paid'
        return <button type="button" key={n} className={on ? (state === 'paid' ? 'reopen' : 'selected') : state} aria-pressed={on} aria-label={`Tile ${n}, ${short(tileCost(d, i, n))}, ${state === 'paid' ? 'completed' : state === 'open' ? 'available' : state}`} onClick={() => setPicked(on ? live.filter(x => x !== k) : [...live, k])}>{n}</button>
      })}</div>
      {!list.length && <p className="muted">No {show.toLowerCase()} tiles.</p>}
      <small>{special ? special + '. Every other tile matches its number.' : i === 1 ? 'Each tile goes half to your emergency fund and half to moving out.' : i === 2 ? 'Each tile is a dollar amount invested, not a number of shares.' : ''}</small>
      {live.length > 0 && <div className="sticky">
        {live.length === 1 && isPaid(live[0]) && !d.tiles[live[0]].seed && <button type="button" className="secondary" onClick={() => open({ kind: 'tile', k: live[0] })}>Edit details</button>}
        <Primary full onClick={() => open({ kind: 'tiles', keys: live })}>Review {live.length} {live.length === 1 ? 'tile' : 'tiles'} · {cost < 0 ? '−' : ''}<Money v={Math.abs(cost)} brief /></Primary></div>}
    </Section><div className="stack">
      <Section title="All challenges">{[0, 1, 2].map(n => <ChallengeRow key={n} i={n} />)}<p className="muted">Got extra money? Tap any tile to pay it, or tap a completed one to reopen it. Overtime skips tiles that are paid or reserved.</p></Section>
      <Section title="Tile activity">{log.map(([k, t]) => <Row key={k} title={'Tile ' + k.split('-')[1]} sub={[t.source, t.date && pretty(t.date), t.skip && 'Progress only', t.buy && 'Linked purchase'].filter(Boolean).join(' · ')} end={t.hold ? <span className="reservedText">Reserved</span> : <Money v={tileCost(d, ...parseKey(k))} brief />} onClick={() => open({ kind: 'tile', k })} />)}
        {!log.length && <small>Only your starting progress so far.</small>}</Section></div>
    </div>
  )
}

export function Goals() {
  const { d, today, open } = useApp(), s = tileSummary(d, 1)
  const [year, setYear] = useState(today >= d.overtime ? today.slice(0, 4) : d.overtime.slice(0, 4))
  return (
    <div className="columns"><div className="stack">
      <Section title="Financial goals">{[0, 1, 2].map(i => <ChallengeRow key={i} i={i} />)}</Section>
      <Section title="Savings split">{['Emergency fund', 'Moving out'].map(n => <div className="line" key={n}><div className="row"><b>{n}</b><b><Money v={s.paid / 2} /></b></div><Bar label={n} v={s.paid} planned={s.planned} of={s.goal} tone="blue" /><small>of <Money v={s.goal / 2} />{s.planned > 0 && <> · <Money v={s.planned / 2} /> reserved</>}</small></div>)}</Section>
      <RothCard year={year} setYear={setYear} /></div>
      <Section title="Personal goals" action={<Primary icon={Plus} onClick={() => open({ kind: 'goal' })}>Goal</Primary>}>
        {d.goals.map(g => { const v = goalSaved(d, g.id); return <div key={g.id} className="line"><div className="row"><b>{g.name}</b><Link onClick={() => open({ kind: 'goal', r: g })}>Edit</Link></div><Bar label={g.name} v={v} of={g.target} /><div className="row"><small><Money v={v} /> of <Money v={g.target} /> · {percent(v, g.target)}</small><Link onClick={() => open({ kind: 'transfer', goal: g })}>+ Deposit</Link></div></div> })}
        {!d.goals.length && <p className="muted">Add a target for a car, a trip or a project. Deposits are logged as transfers, not spending.</p>}</Section>
    </div>
  )
}

export function Tasks() {
  const { d, today, open } = useApp(), [day, setDay] = useState(today), shift = useShift(day)
  const list = tasksOn(d, day), late = overdue(d, today), next = upcoming(d, today), done = (x: string) => tasksOn(d, x).filter(t => isDone(t, x)).length
  const week = range(7).map(n => shiftDay(day, n - 1 - weekday(day)))
  const habits = d.tasks.filter(t => t.habit)
  return (
    <div className="columns"><Section title="Daily checklist" action={<Primary icon={Plus} onClick={() => open({ kind: 'task', date: day })}>Task</Primary>}>
      <div className="row"><button type="button" aria-label="Previous day" onClick={() => setDay(shiftDay(day, -1))}><ChevronLeft /></button><input type="date" aria-label="Checklist date" value={day} onChange={e => e.target.value && setDay(e.target.value)} /><button type="button" aria-label="Next day" onClick={() => setDay(shiftDay(day, 1))}><ChevronRight /></button></div>
      <div className="week">{week.map(x => { const all = tasksOn(d, x).length, n = done(x); return <button type="button" key={x} aria-pressed={x === day} aria-label={`${pretty(x, { weekday: 'long', month: 'long', day: 'numeric' })}, ${n} of ${all} done`} onClick={() => setDay(x)}><small>{pretty(x, { weekday: 'narrow' })}</small><b>{+x.slice(8)}</b><i className={all ? (n === all ? 'full' : 'some') : ''} /></button> })}</div>
      <div className="shift row"><b>{shift}</b>{day !== today && <Link onClick={() => setDay(today)}>Back to today</Link>}</div>
      {list.length > 0 && <div className="below"><small>{done(day)} of {list.length} done</small><Bar label="Checklist" v={done(day)} of={list.length} /></div>}
      {list.map(t => <TaskRow key={t.id} t={t} day={day} />)}
      {!list.length && <p className="muted">Nothing planned for this day. Add a task or a recurring habit.</p>}</Section>
      <div className="stack">
        <Section title="Overdue">{late.map(t => <TaskRow key={t.id} t={t} day={t.date} />)}{!late.length && <small>All caught up.</small>}</Section>
        <Section title="Coming up">{next.map(t => <Row key={t.id} title={t.name} sub={pretty(t.date, { weekday: 'short', month: 'short', day: 'numeric' })} onClick={() => setDay(t.date)} />)}{!next.length && <small>No future tasks.</small>}</Section>
        {habits.length > 0 && <Section title="Habits">{habits.map(t => <Row key={t.id} title={t.name} sub={t.days?.length ? t.days.map(n => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][n]).join(', ') : 'Every day'} end={`${range(30).filter(n => t.done.includes(shiftDay(today, 1 - n))).length} in 30 days`} onClick={() => open({ kind: 'task', r: t })} />)}</Section>}
      </div>
    </div>
  )
}
