import { useState } from 'react'
import { Plus } from 'lucide-react'
import type { BuyRow, Cents } from '../model/types'
import { allocate, groupBy, ledger, shareStats, summary } from '../model/model'
import { accounts, REINVESTED } from '../model/template'
import { long, monthName, monthsOf, shiftMonth, total } from '../model/util'
import { ActivityList, Bar, Link, Money, Primary, Row, Section, Segments } from '../ui/bits'
import { chartColors, MonthChart, Shares } from '../ui/charts'
import { useApp } from '../ui/ctx'
import { Allocation, BillRow, Payday, PayDefaults, RothCard, useLatestPay } from './parts'

export function Budget() {
  const { d, open } = useApp(), pays = useLatestPay(), [id, setId] = useState('')
  const pay = pays.find(p => p.id === id) ?? pays[0], bills = pay?.bills ?? d.bills
  const amount = pay?.amount ?? d.pay, rates = pay?.rates ?? d.rates
  const left = allocate(amount, rates)[0] - total(bills), paid = total(bills.filter(b => b.paid))
  return (
    <div className="columns"><div className="stack">
      <Section title={!pay ? 'Planned pay' : pay.extra ? 'Extra paycheck' : 'Regular pay'} action={<Primary icon={Plus} onClick={() => open({ kind: 'pay' })}>Paycheck</Primary>}>
        {pays.length > 0 && <select aria-label="Select paycheck" value={pay.id} onChange={e => setId(e.target.value)}>{pays.map(p => <option value={p.id} key={p.id}>{long(p.date)}{p.extra ? ' · Extra' : ''}</option>)}</select>}
        <div className="row below"><strong className="big"><Money v={amount} /></strong>{pay && <Link onClick={() => open({ kind: 'pay', r: pay })}>Edit pay</Link>}</div>
        <Allocation amount={amount} rates={rates} />
        <p className="muted">{pay ? 'This check keeps the split that was in effect when you logged it.' : 'This is your default plan. Log a paycheck to start checking off bills.'}</p>
      </Section>
      <Section title={pay ? 'Bill checklist' : 'Planned bills'} action={pay && <Link onClick={() => open({ kind: 'bill', payId: pay.id, index: null })}>+ Bill</Link>}>
        {pay && <><div className="row"><small>Paid · <Money v={paid} /></small><small>Unpaid · <Money v={total(bills) - paid} /></small></div><Bar label="Bills paid" v={paid} of={total(bills)} /></>}
        {bills.map((b, i) => pay ? <BillRow key={pay.id + i} pay={pay} bill={b} index={i} /> : <Row key={i} title={b.name} end={<Money v={b.amount} />} onClick={() => open({ kind: 'template', index: i })} />)}
        {!bills.length && <p className="muted">No bills on this check.</p>}
        <div className="row below"><small>{left < 0 ? 'Over your Needs budget' : 'Needs left after planned bills'}</small><b className={left < 0 ? 'negative' : ''} data-testid="needs-left"><Money v={Math.abs(left)} /></b></div>
        {pay && <p className="muted">Check a bill once you’ve paid it and it’s logged as spending. Uncheck it to reverse that. Tap an amount to change its date or price.</p>}
      </Section></div>
      <div className="stack"><PayDefaults /><Section title="Upcoming income"><Payday stream="regular" /><Payday stream="overtime" /></Section></div>
    </div>
  )
}

/** Change against the period named in the column heading, once that period has records. */
function Change({ now, before, from }: { now: Cents; before: Cents; from: string }) {
  if (!before) return null
  const x = now - before
  return <small>{x === 0 ? 'No change' : <><span aria-label={x > 0 ? `Up from ${from}` : `Down from ${from}`} role="img">{x > 0 ? '▲' : '▼'}</span> <Money v={Math.abs(x)} /></>}</small>
}
export function CashFlow() {
  const { d, today, period, param, go, open } = useApp()
  const year = period.slice(0, 4), l = ledger(d), prev = shiftMonth(period, -1), lastYear = String(+year - 1)
  const [m, y, pm, py] = [period, year, prev, lastYear].map(p => summary(d, p, l))
  const [view, setView] = useState<'Spending' | 'Income' | 'Months'>('Spending'), [expand, setExpand] = useState('')
  const filters = ['All', 'Income', 'Spending', 'Transfers'] as const
  const filter = filters.find(f => f === param) ?? 'All'
  const rows = l.money.filter(r => r.date.startsWith(period) && (filter === 'All' || r.flow === { Income: 'in', Spending: 'out', Transfers: 'move' }[filter]))
  const byMonth = monthsOf(year).map(p => summary(d, p, l))
  const inYear = l.money.filter(r => r.date.startsWith(year) && r.flow === (view === 'Income' ? 'in' : 'out'))
  const groups = groupBy(inYear, r => r.cat)
  const mName = monthName(period, { month: 'short' }), pName = monthName(prev, { month: 'short' })
  const lines = [['Earned', 'earned', 'positive'], ['Spent', 'spent', 'negative'], ['Difference', 'net', ''], ['Transfers', 'moved', '']] as const
  return (
    <div className="columns"><div className="stack">
      <Section title="Cash flow" action={<Primary icon={Plus} onClick={() => open({ kind: 'choose' })}>Entry</Primary>}>
        <div className="table"><div><small>Period</small><small>{mName}{pm.earned || pm.spent ? ` vs ${pName}` : ''}</small><small>{year}{py.earned || py.spent ? ` vs ${lastYear}` : ''}</small></div>
          {lines.map(([name, k, tone]) => <div key={k}><b>{name}</b>
            <span><strong className={tone}><Money v={m[k]} /></strong><Change now={m[k]} before={pm[k]} from={pName} /></span>
            <span><strong className={tone}><Money v={y[k]} /></strong><Change now={y[k]} before={py[k]} from={lastYear} /></span></div>)}
        </div>
        <small>Difference is income minus spending. Transfers and investments are tracked separately and never subtracted twice.</small>
      </Section>
      <Section title={`${year} by month`}><MonthChart year={year} label={`Income and spending in ${year}`} series={[
        { name: 'Earned', color: chartColors[0], values: byMonth.map(s => s.earned) }, { name: 'Spent', color: chartColors[1], values: byMonth.map(s => s.spent) }]} /></Section>
      <Section title="Breakdown"><Segments label="Breakdown" options={['Spending', 'Income', 'Months']} value={view} onChange={v => { setView(v); setExpand('') }} />
        {view === 'Months' ? <MonthTable year={year} columns={['Earned', 'Spent']} values={byMonth.map(s => [s.earned, s.spent])} />
          : groups.length ? <><div className="three head"><small>{view === 'Income' ? 'Source' : 'Category'}</small><small>{mName}</small><small>{year}</small></div>
            <Shares open={expand} onOpen={setExpand} groups={groups.map(g => ({ name: g.name, amount: g.amount, month: total(g.items.filter(r => r.date.startsWith(period))) }))}>{n => <ActivityList rows={groups.find(g => g.name === n)?.items ?? []} />}</Shares></>
            : <p className="muted">No {view.toLowerCase()} recorded in {year}.</p>}
      </Section></div>
      <Section title={`${mName} activity`} action={<Link onClick={() => open({ kind: 'expense' })}>+ Expense</Link>}>
        <Segments label="Filter activity" options={filters} value={filter} onChange={f => go('Cash flow', f === 'All' ? '' : f)} />
        <ActivityList key={filter + period} rows={rows} empty={period > today.slice(0, 7) ? 'This month hasn’t started yet.' : undefined} />
        <p className="muted">Log a credit card purchase once, when you buy. Log paying the card off as a transfer.</p>
      </Section>
    </div>
  )
}

function MonthTable({ year, columns, values }: { year: string; columns: string[]; values: number[][] }) {
  const { period, setPeriod } = useApp()
  return <div className="groups"><div className="three head"><small>Month</small>{columns.map(c => <small key={c}>{c}</small>)}</div>
    {monthsOf(year).map((p, i) => <button type="button" key={p} aria-pressed={p === period} onClick={() => setPeriod(p)} className={'three ' + (p === period ? 'positive' : '')}><b>{monthName(p, { month: 'long' })}</b>{values[i].map((v, j) => <span key={j}><Money v={v} /></span>)}</button>)}</div>
}

export function Investments() {
  const { d, today, period, open } = useApp(), year = period.slice(0, 4)
  const [account, setAccount] = useState('All accounts'), [own, setOwn] = useState(false), [expand, setExpand] = useState('')
  const [by, setBy] = useState<'Ticker' | 'Type' | 'Account' | 'Source'>('Ticker'), [mode, setMode] = useState<'Monthly' | 'Running total' | 'Table'>('Monthly')
  const [rothYear, setRothYear] = useState(today >= d.overtime ? today.slice(0, 4) : d.overtime.slice(0, 4))
  const list = ledger(d).buys.filter(r => (account === 'All accounts' || r.account === account) && !(own && r.source === REINVESTED))
  const inYear = list.filter(r => r.date.startsWith(year)), inMonth = inYear.filter(r => r.date.startsWith(period))
  const of = (rows: BuyRow[], type: string) => total(rows.filter(r => type === 'All purchases' || r.type === type))
  const field = { Ticker: 'ticker', Type: 'type', Account: 'account', Source: 'source' }[by] as 'ticker'
  const groups = groupBy(inYear, r => r[field]), mName = monthName(period, { month: 'short' })
  const monthly = monthsOf(year).map(p => total(inYear.filter(r => r.date.startsWith(p))))
  let run = 0
  const running = monthly.map((v, i) => { run += v; return monthsOf(year)[i] > today.slice(0, 7) && !monthly.slice(i).some(Boolean) ? null : run })
  return (
    <div className="columns"><div className="stack">
      <Section title="Purchase totals" action={<Primary icon={Plus} onClick={() => open({ kind: 'buy' })}>Log buy</Primary>}>
        <select value={account} aria-label="Investment account" onChange={e => setAccount(e.target.value)}>{['All accounts', ...accounts].map(a => <option key={a}>{a}</option>)}</select>
        <div className="table"><div><small>Period</small><small>{mName}</small><small>{year}</small></div>{['All purchases', 'ETF', 'Stock'].map(t => <div key={t}><b>{t}</b><strong><Money v={of(inMonth, t)} /></strong><strong><Money v={of(inYear, t)} /></strong></div>)}</div>
        <label className="checkbox"><input type="checkbox" checked={own} onChange={e => setOwn(e.target.checked)} />Leave out reinvested dividends</label>
        <small>These are recorded purchase costs, not market value.</small>
      </Section>
      <Section title={`${year} contributions`}><Segments label="Chart view" options={['Monthly', 'Running total', 'Table']} value={mode} onChange={setMode} />
        {mode === 'Table' ? <MonthTable year={year} columns={['Invested', 'Running']} values={monthly.map((v, i) => [v, running[i] ?? run])} />
          : <MonthChart year={year} label={`${mode} investment purchases in ${year}`} series={[{ name: mode === 'Monthly' ? 'Invested' : 'Year to date', color: chartColors[0], values: mode === 'Monthly' ? monthly : running }]} />}
      </Section>
      <Section title="Where it went"><Segments label="Group by" options={['Ticker', 'Type', 'Account', 'Source']} value={by} onChange={v => { setBy(v); setExpand('') }} />
        {groups.length ? <><div className="three head"><small>{by}</small><small>{mName}</small><small>{year}</small></div>
          <Shares open={expand} onOpen={setExpand} groups={groups.map(g => ({ name: g.name, sub: by === 'Ticker' ? g.items[0].type + ' · ' : '', amount: g.amount, month: total(g.items.filter(r => r.date.startsWith(period))) }))}>
            {n => { const items = groups.find(g => g.name === n)?.items ?? [], s = by === 'Ticker' ? shareStats(items) : null; return <>{s && <small>{+s.shares.toFixed(8)} shares · <Money v={s.average} /> average cost in {year}</small>}<ActivityList rows={items} /></> }}
          </Shares></> : <p className="muted">No purchases recorded in {year}.</p>}
      </Section></div>
      <div className="stack"><RothCard year={rothYear} setYear={setRothYear} /><Section title={`${mName} purchases`}><ActivityList key={period} rows={inMonth} empty="Log a stock or ETF purchase to see it here." /></Section></div>
    </div>
  )
}
