import { useEffect, useState } from 'react'
import { BriefcaseBusiness, ChartNoAxesCombined, Clock3, Coins, Landmark, ListChecks, ReceiptText, Repeat2, Target, X } from 'lucide-react'
import type { Data, Entry } from '../model/types'
import * as act from '../model/actions'
import { confirmedTiles, ledger, nextPayday, parseKey, paychecks, pendingTiles, roth, SCHD, tileCost, tileSummary } from '../model/model'
import { accounts, buySources, categories, labels, tileSources } from '../model/template'
import { cash, long, parseMoney, pretty, sum, toInput } from '../model/util'
import { Ico, Link, Money, tones } from '../ui/bits'
import { useApp, type App, type Modal } from '../ui/ctx'
import { PlanView } from '../pages/parts'
import { Amount, DateField, Form, money, Pick, Text, Tick, useFields } from './fields'

const remover = (app: App, id: string, label: string, warn: string) => ({ label, warn, run: () => app.save(x => act.removeEntry(x, id), 'Deleted') })
const cents = (c?: number) => (c === undefined ? '' : toInput(c))

export function Choose() {
  const { open } = useApp()
  const list = [['pay', 'Paycheck', BriefcaseBusiness], ['ot', 'Overtime', Clock3], ['expense', 'Expense', ReceiptText], ['income', 'Income', Coins], ['buy', 'Investment', ChartNoAxesCombined], ['transfer', 'Transfer', Repeat2], ['roth', 'Roth deposit', Landmark], ['task', 'Task', ListChecks], ['goal', 'Savings goal', Target]] as const
  return <div className="addGrid">{list.map(([kind, name, I], i) => <button type="button" key={kind} onClick={() => open({ kind } as Modal)}><Ico i={I} t={tones[i % 4]} />{name}</button>)}</div>
}

export function PayForm({ r }: { r?: Entry }) {
  const app = useApp(), { d, today } = app
  const next = nextPayday(d, 'regular', today)
  const f = useFields({ date: r?.date ?? (paychecks(d).length || today >= d.regular ? today : next), amount: cents(r?.amount ?? d.pay), extra: r?.extra ?? false, note: r?.note ?? '' })
  return (
    <Form label={r ? 'Save changes' : 'Log paycheck'} remove={r && remover(app, r.id, 'Delete paycheck', 'This removes the income and every expense on this check’s bill list.')}
      submit={() => { const amount = money(f.v.amount); return app.save(x => act.savePay(x, { id: r?.id, date: f.v.date, amount, extra: f.v.extra, note: f.v.note.trim() }), 'Paycheck saved').then(() => { if (!r) { app.setPeriod(f.v.date.slice(0, 7)); app.go('Budget') } }) }}>
      <DateField label="Payday" {...f.text('date')} /><Amount label="Take-home pay" {...f.text('amount')} />
      {!r && <Tick {...f.tick('extra')}>Extra check, skip recurring bills</Tick>}
      <Text label="Note (optional)" {...f.text('note')} />
      <small>{r ? 'The split and bill list from this check stay as they are.' : 'This logs the income once. Bills count as spending only when you check them off.'}</small>
    </Form>
  )
}

export function BillForm({ payId, index }: { payId: string; index: number | null }) {
  const app = useApp(), pay = app.d.entries.find(e => e.id === payId), b = index === null ? undefined : pay?.bills?.[index]
  const f = useFields({ name: b?.name ?? '', amount: cents(b?.amount), date: b?.date ?? app.today, paid: b?.paid ?? false, repeat: false })
  return (
    <Form label="Save bill" remove={b && { label: 'Delete bill', warn: 'This removes the bill from this check, along with its expense if it was paid.', run: () => app.save(x => act.removeBill(x, payId, index!), 'Bill deleted') }}
      submit={() => { const amount = money(f.v.amount); return app.save(x => act.saveBill(x, payId, index, { name: f.v.name.trim(), amount, date: f.v.date, paid: f.v.paid }, f.v.repeat), 'Bill saved') }}>
      <Text label="Bill name" {...f.text('name')} /><Amount {...f.text('amount')} /><DateField label="Payment date" {...f.text('date')} />
      <Tick {...f.tick('paid')}>Paid, count it as spending</Tick><Tick {...f.tick('repeat')}>Use this on future paychecks too</Tick>
    </Form>
  )
}
export function TemplateForm({ index }: { index: number | null }) {
  const app = useApp(), b = index === null ? undefined : app.d.bills[index], f = useFields({ name: b?.name ?? '', amount: cents(b?.amount) })
  return (
    <Form label="Save recurring bill" remove={b && { label: 'Delete recurring bill', warn: 'Future checks won’t include it. Checks you already logged stay the same.', run: () => app.save(x => { x.bills.splice(index!, 1) }, 'Recurring bill deleted') }}
      submit={() => { const amount = money(f.v.amount); return app.save(x => act.saveTemplate(x, index, { name: f.v.name.trim(), amount }), 'Recurring bill saved') }}>
      <Text label="Bill name" {...f.text('name')} /><Amount label="Amount per paycheck" {...f.text('amount')} /><small>This applies to checks you log from now on.</small>
    </Form>
  )
}
export function PayRules() {
  const app = useApp(), { d } = app, f = useFields({ pay: cents(d.pay), 0: String(d.rates[0]), 1: String(d.rates[1]), 2: String(d.rates[2]), 3: String(d.rates[3]) })
  const rates = [f.v[0], f.v[1], f.v[2], f.v[3]].map(x => (/^\d{1,3}$/.test(x) ? Number(x) : NaN)), t = sum(rates, x => x || 0)
  return (
    <Form label="Save defaults" submit={() => { const pay = money(f.v.pay); return app.save(x => act.savePayRules(x, pay, rates), 'Defaults saved') }}>
      <Amount label="Default take-home pay" {...f.text('pay')} />
      <div className="pair">{labels.map((n, i) => <Text key={n} label={n + ' %'} inputMode="numeric" {...f.text(i as 0)} />)}</div>
      <div className="row"><small>Total</small><b className={t === 100 ? 'positive' : 'negative'}>{t}%</b></div><small>Checks you’ve already logged keep their original split.</small>
    </Form>
  )
}

export function OvertimeForm({ r }: { r?: Entry }) {
  const app = useApp(), { d, today } = app
  const start = r?.date ?? (today < d.overtime ? d.overtime : today)
  const f = useFields({ date: start, amount: cents(r?.amount), year: r?.year ?? start.slice(0, 4), note: r?.note ?? '' })
  const amount = parseMoney(f.v.amount), ok = !!amount && /^20\d\d$/.test(f.v.year)
  return (
    <Form label={r ? 'Save changes' : 'Log pay and reserve tiles'} submit={() => {
      const v = money(f.v.amount); let id = ''
      return app.save(x => { id = act.saveOvertime(x, { id: r?.id, date: f.v.date, amount: v, year: f.v.year, note: f.v.note.trim() }) }, r ? 'Overtime plan updated' : 'Income logged, tiles reserved').then(() => { if (!r) { app.setPeriod(f.v.date.slice(0, 7)); app.go('Overtime') } app.open({ kind: 'otDetail', id }) })
    }}>
      <Amount label="Overtime take-home" autoFocus {...f.text('amount')} />
      <div className="pair"><DateField label="Payday" value={f.v.date} onChange={e => f.set({ date: e.target.value, ...(f.v.year === f.v.date.slice(0, 4) ? { year: e.target.value.slice(0, 4) } : {}) })} /><Text label="Roth tax year" inputMode="numeric" {...f.text('year')} maxLength={4} /></div>
      {ok && <div className="inset"><small>{r ? 'New plan' : 'Your plan'}</small><PlanView plan={act.previewOvertime(d, amount, f.v.year, r?.id)} /></div>}
      {ok && d.room[f.v.year] === undefined && <p className="note">No {f.v.year} Roth target is set, so the Roth share isn’t capped. <Link onClick={() => app.open({ kind: 'room', year: f.v.year })}>Set target</Link></p>}
      <Text label="Note (optional)" {...f.text('note')} />
      <small>Save this once the money arrives. It logs the income and reserves tiles. Nothing counts as paid until you confirm it.</small>
    </Form>
  )
}
export function OvertimeDetail({ id }: { id: string }) {
  const app = useApp(), { d } = app, e = d.entries.find(x => x.id === id)
  const pending = pendingTiles(d, id), done = confirmedTiles(d, id)
  const f = useFields({ date: app.today, account: 'Brokerage' }), [on, setOn] = useState<string[]>([])
  if (!e) return <p>This plan was deleted.</p>
  const rothDue = !!e.roth && !e.sent, all = [...pending, ...(rothDue ? ['roth'] : [])], picked = on.filter(k => all.includes(k))
  const name = (k: string) => { const [i, n] = parseKey(k); return <>{d.challenges[i].name} · Tile {n} · <Money v={tileCost(d, i, n)} /></> }
  return <div className="fields">
    <div className="row"><div><small>{long(e.date)}</small><strong className="med"><Money v={e.amount} /></strong></div><Link onClick={() => app.open({ kind: 'ot', r: e })}>Edit</Link></div>
    <details open={!all.length}><summary>Full breakdown</summary><PlanView plan={{ picks: e.picks!, shares: e.shares!, roth: e.roth!, fun: e.fun!, year: e.year! }} /></details>
    {all.length > 0 ? <Form label={picked.length ? `Confirm ${picked.length} ${picked.length === 1 ? 'payment' : 'payments'}` : 'Confirm payments'} remove={undefined}
      submit={async () => { await app.save(x => act.confirmOvertime(x, id, { tiles: picked.filter(k => k !== 'roth'), roth: picked.includes('roth'), date: f.v.date, account: f.v.account }), 'Payments confirmed') }}>
      <div className="row"><h3>Still to pay</h3><Link onClick={() => setOn(picked.length === all.length ? [] : all)}>{picked.length === all.length ? 'Select none' : 'Select all'}</Link></div>
      <div>{all.map(k => <Tick key={k} checked={picked.includes(k)} onChange={x => setOn(x.target.checked ? [...picked, k] : picked.filter(y => y !== k))}>{k === 'roth' ? <>Roth IRA deposit · <Money v={e.roth!} /></> : name(k)}</Tick>)}</div>
      <DateField label="Paid on" {...f.text('date')} />
      {pending.some(k => k.startsWith(SCHD + '-')) && <Pick label="SCHD account" list={accounts} {...f.text('account')} />}
      <small>Check only what you’ve actually paid. Debt logs as spending, savings and Roth as transfers, SCHD as a purchase.</small>
    </Form> : <p className="positive">Everything on this plan is confirmed.</p>}
    {(done.length > 0 || e.sent) && <div><h3>Confirmed</h3>
      {done.map(k => <div className="row" key={k}><small>{name(k)}{d.tiles[k].date && ` · ${pretty(d.tiles[k].date!)}`}</small><Link onClick={() => app.act(x => act.reopenTile(x, k), 'Payment undone, tile reserved again')}>Undo</Link></div>)}
      {e.sent && <div className="row"><small>Roth IRA · <Money v={e.roth!} /> · {pretty(e.sent)}</small><Link onClick={() => app.act(x => act.undoOvertimeRoth(x, id), 'Roth deposit undone')}>Undo</Link></div>}</div>}
    <Delete label="Delete overtime plan" warn={`This removes the income${e.sent ? ', its Roth deposit' : ''} and any unpaid reservations. Tiles you already confirmed stay paid.`} run={() => app.save(x => act.removeEntry(x, id), 'Overtime plan deleted')} />
  </div>
}
function Delete(p: { label: string; warn: string; run: () => Promise<void> }) {
  const [sure, setSure] = useState(false), [err, setErr] = useState('')
  return sure ? <div className="sure"><p>{p.warn}</p>{err && <p className="negative">{err}</p>}<div className="pair"><button type="button" className="secondary" onClick={() => setSure(false)}>Keep it</button><button type="button" className="secondary danger" onClick={() => p.run().catch(e => setErr(e.message))}>Yes, delete</button></div></div>
    : <button type="button" className="danger" onClick={() => setSure(true)}>{p.label}</button>
}
export function OvertimeRules() {
  const app = useApp(), { d } = app, f = useFields({ reserve: cents(d.reserve), weight: String(d.weight), seq: d.sequential }), [order, setOrder] = useState(d.order)
  return (
    <Form label="Save overtime rules" submit={() => { const reserve = money(f.v.reserve, true); return app.save(x => { x.reserve = reserve; x.weight = Number(f.v.weight); x.sequential = f.v.seq; x.order = order }, 'Overtime rules saved') }}>
      <div className="field">Tiles tried on each pass, in order
        <div className="chips">{order.map((i, n) => <button type="button" key={n} onClick={() => setOrder(order.filter((_, x) => x !== n))} aria-label={`Remove step ${n + 1}, ${d.challenges[i].short}`}>{n + 1}. {d.challenges[i].short}<X size={14} /></button>)}{!order.length && <small>Debt and savings are skipped</small>}</div>
        <div className="row"><Link onClick={() => order.length < 6 && setOrder([...order, 0])}>+ Debt tile</Link><Link onClick={() => order.length < 6 && setOrder([...order, 1])}>+ Savings tile</Link><Link onClick={() => setOrder([0, 1, 0])}>Reset order</Link></div></div>
      <Amount label="Protect for Roth and fun before SCHD" {...f.text('reserve')} />
      <label className="field">Split of leftovers<select aria-label="Split of leftovers" {...f.text('weight')}>{['All fun money', '⅓ Roth, ⅔ fun', '⅔ Roth, ⅓ fun', 'All Roth'].map((v, i) => <option value={i} key={v}>{v}</option>)}</select></label>
      <Tick {...f.tick('seq')}>Fill SCHD tiles from smallest to biggest</Tick>
      <small>New rules apply to the next check you split. Plans you’ve saved stay the same.</small>
    </Form>
  )
}
export function RoomForm({ year }: { year: string }) {
  const app = useApp(), f = useFields({ year, amount: cents(app.d.room[year]) }), r = roth(app.d, f.v.year)
  return (
    <Form label="Save target" submit={() => {
      if (!/^20\d\d$/.test(f.v.year)) throw new Error('Enter a tax year like 2027.')
      const v = f.v.amount.trim() ? money(f.v.amount, true) : null
      return app.save(x => { if (v === null) delete x.room[f.v.year]; else x.room[f.v.year] = v }, v === null ? 'Target removed' : 'Target saved')
    }}>
      <Text label="Tax year" inputMode="numeric" maxLength={4} value={f.v.year} onChange={e => f.set({ year: e.target.value, amount: cents(app.d.room[e.target.value]) })} />
      <Amount label="Target for deposits logged here" {...f.text('amount')} />
      <small>{cash(r.paid)} deposited and {cash(r.pending)} reserved so far. Leave blank for no target. Overtime above the target goes to fun money. This app doesn’t check IRS limits or eligibility.</small>
    </Form>
  )
}

export function MoneyForm({ kind, r, goal }: { kind: 'income' | 'expense' | 'transfer'; r?: Entry; goal?: { id: string; name: string } }) {
  const app = useApp(), linked = goal ?? app.d.goals.find(g => g.id === r?.goal)
  const f = useFields({ date: r?.date ?? app.today, amount: cents(r?.amount), cat: r?.cat ?? categories[kind][0], custom: '', note: r?.note ?? '' })
  const used = [...new Set(app.d.entries.filter(e => e.kind === kind && !e.goal && e.cat).map(e => e.cat!))]
  return (
    <Form label={r ? 'Save changes' : kind === 'income' ? 'Log income' : kind === 'expense' ? 'Log expense' : 'Log transfer'} remove={r && remover(app, r.id, `Delete ${kind}`, 'This removes it from all your totals.')}
      submit={() => { const amount = money(f.v.amount); return app.save(x => act.saveMoney(x, { id: r?.id, kind, date: f.v.date, amount, cat: linked ? linked.name : f.v.custom.trim() || f.v.cat, note: f.v.note.trim(), ...(linked ? { goal: linked.id } : {}) }), 'Saved').then(() => app.setPeriod(f.v.date.slice(0, 7))) }}>
      {linked && <b>Deposit to {linked.name}</b>}
      <Amount autoFocus={!r} {...f.text('amount')} /><DateField {...f.text('date')} />
      {!linked && <><Pick label={kind === 'income' ? 'Source' : 'Category'} list={[...categories[kind], ...used]} {...f.text('cat')} /><Text label={kind === 'income' ? 'Or type your own source' : 'Or type your own category'} {...f.text('custom')} /></>}
      <Text label="Note (optional)" {...f.text('note')} />
      {kind === 'expense' && <small>For a bill on your payday checklist, check it off in Budget instead so it isn’t counted twice.</small>}
      {kind === 'transfer' && <small>{linked ? 'Goal deposits are transfers, not spending.' : 'Use this for card payments and moving money between your own accounts. It doesn’t count as spending.'}</small>}
    </Form>
  )
}
export function BuyForm({ r }: { r?: Entry }) {
  const app = useApp(), { d } = app
  const f = useFields({ ticker: r?.ticker ?? '', type: r?.type ?? 'ETF', amount: cents(r?.amount), qty: r?.qty ?? '', date: r?.date ?? app.today, account: r?.account ?? 'Brokerage', source: r?.source ?? 'Paycheck', note: r?.note ?? '' })
  const [choice, setChoice] = useState<boolean | null>(null)
  const m = act.linkable(d, f.v.ticker, parseMoney(f.v.amount) ?? 0, r?.id), link = !!m && m.state !== 'covered' && (choice ?? m.state !== 'open')
  // the same SCHD amount could already be on the books as a challenge tile
  const twin = !r && ledger(d).buys.find(b => b.ticker === f.v.ticker.trim().toUpperCase() && b.amount === parseMoney(f.v.amount) && b.date === f.v.date)
  return (
    <Form label={r ? 'Save changes' : 'Log purchase'} remove={r && remover(app, r.id, 'Delete purchase', 'This removes it from your totals. A linked SCHD tile reopens, or goes back to reserved if overtime planned it.')}
      submit={() => { const amount = money(f.v.amount); return app.save(x => act.saveBuy(x, { id: r?.id, ...f.v, type: f.v.type as 'ETF' | 'Stock', amount, qty: f.v.qty.trim(), note: f.v.note.trim(), link }), 'Purchase saved').then(() => app.setPeriod(f.v.date.slice(0, 7))) }}>
      <div className="pair"><Text label="Ticker" placeholder="VOO" autoFocus={!r} autoCapitalize="characters" autoCorrect="off" spellCheck={false} {...f.text('ticker')} maxLength={12} /><Pick label="Type" list={['ETF', 'Stock']} {...f.text('type')} /></div>
      <div className="pair"><Amount label="Total paid" {...f.text('amount')} /><Text label="Shares (optional)" inputMode="decimal" placeholder="0.00" {...f.text('qty')} maxLength={18} /></div>
      <DateField label="Purchase date" {...f.text('date')} />
      <div className="pair"><Pick label="Account" list={accounts} {...f.text('account')} /><Pick label="Paid from" list={buySources} {...f.text('source')} /></div>
      {m && (m.state === 'covered' ? <small>SCHD tile {m.n} is already covered, so this only adds to your purchase totals.</small>
        : <Tick checked={link} onChange={e => setChoice(e.target.checked)}>{m.state === 'replace' ? `This is the same purchase as SCHD tile ${m.n}. Count it once.` : m.state === 'reserved' ? `Use this to complete reserved SCHD tile ${m.n}` : `Use this to complete SCHD tile ${m.n}`}</Tick>)}
      {twin && !(link && m?.state === 'replace') && <p className="note">A {twin.ticker} purchase for {cash(twin.amount)} is already logged on this date. Save only if this is a second purchase.</p>}
      <Text label="Note (optional)" {...f.text('note')} />
      <small>A Roth deposit and buying inside the Roth are separate records. Log the deposit under Roth deposit.</small>
    </Form>
  )
}
export function RothForm({ r }: { r?: Entry }) {
  const app = useApp(), f = useFields({ amount: cents(r?.amount), date: r?.date ?? app.today, year: r?.year ?? app.today.slice(0, 4), note: r?.note ?? '' })
  const waiting = app.d.entries.filter(e => e.kind === 'ot' && e.roth && !e.sent)
  return (
    <Form label={r ? 'Save changes' : 'Log Roth deposit'} remove={r && remover(app, r.id, 'Delete deposit', 'This removes it from your Roth progress and transfers.')}
      submit={() => { const amount = money(f.v.amount); return app.save(x => act.saveRoth(x, { id: r?.id, date: f.v.date, amount, year: f.v.year, note: f.v.note.trim() }), 'Roth deposit saved') }}>
      {!r && waiting.length > 0 && <p className="note"><Money v={sum(waiting, e => e.roth!)} /> is already reserved by overtime. Confirm that on its own plan so it isn’t counted twice. <Link onClick={() => app.open({ kind: 'otDetail', id: waiting[0].id })}>Open plan</Link></p>}
      <Amount autoFocus={!r} {...f.text('amount')} /><div className="pair"><DateField {...f.text('date')} /><Text label="Tax year" inputMode="numeric" {...f.text('year')} maxLength={4} /></div><Text label="Note (optional)" {...f.text('note')} />
    </Form>
  )
}

export function TilesForm({ keys }: { keys: string[] }) {
  const app = useApp(), { d } = app, f = useFields({ date: app.today, source: tileSources[0], account: 'Brokerage', skip: false })
  const paid = keys.filter(k => d.tiles[k] && !d.tiles[k].hold), pay = keys.filter(k => !paid.includes(k)), cost = (ks: string[]) => sum(ks, k => tileCost(d, ...parseKey(k)))
  const names = (ks: string[]) => d.challenges.map((c, i) => { const n = ks.filter(k => parseKey(k)[0] === i).map(k => parseKey(k)[1]); return n.length ? `${c.short} ${n.join(', ')}` : '' }).filter(Boolean).join(' · ')
  return (
    <Form label={pay.length ? `Confirm ${cash(cost(pay))}` : `Reopen ${paid.length} ${paid.length === 1 ? 'tile' : 'tiles'}`} submit={() => app.save(x => act.applyTiles(x, keys, f.v), 'Challenge updated')}>
      {pay.length > 0 && <div className="shift"><div className="row"><b>Complete</b><b className="positive">+<Money v={cost(pay)} /></b></div><small>{names(pay)}</small></div>}
      {paid.length > 0 && <div className="shift"><div className="row"><b>Reopen</b><b className="negative">−<Money v={cost(paid)} /></b></div><small>{names(paid)}. {paid.some(k => d.tiles[k].buy) ? 'A linked purchase stays in your investments. ' : ''}{paid.some(k => d.tiles[k].ot) ? 'Overtime tiles go back to reserved.' : ''}</small></div>}
      {pay.length > 0 && <><DateField label="Paid on" {...f.text('date')} /><Pick label="Where the money came from" list={tileSources} {...f.text('source')} />
        {pay.some(k => parseKey(k)[0] === SCHD) && <Pick label="SCHD account" list={accounts} {...f.text('account')} />}
        <Tick {...f.tick('skip')}>Progress only, I already logged this transaction</Tick>
        <small>{f.v.skip ? 'Your challenge moves forward without adding a transaction.' : 'This also logs the payment: debt as spending, savings as a transfer, SCHD as a purchase.'} To log side hustle or gift income itself, add it under Income.</small></>}
    </Form>
  )
}
export function TileForm({ k }: { k: string }) {
  const app = useApp(), { d } = app, t = d.tiles[k], [i, n] = parseKey(k)
  const f = useFields({ date: t?.date ?? app.today, source: t?.source ?? tileSources[0], account: t?.account ?? 'Brokerage', skip: t?.skip ?? false })
  if (!t) return <p>This tile is open again.</p>
  const head = <div className="shift"><div className="row"><b>{d.challenges[i].name} · Tile {n}</b><b><Money v={tileCost(d, i, n)} /></b></div>{t.ot && <small>Planned from overtime</small>}</div>
  if (t.hold) return <div className="fields">{head}<p>This tile is reserved by an overtime plan and isn’t paid yet.</p><button type="button" className="primary full" onClick={() => app.open({ kind: 'otDetail', id: t.ot! })}>Open overtime plan</button></div>
  const undo = { label: 'Reopen tile', warn: t.buy ? 'The tile opens again. The linked purchase stays in your investments.' : t.ot ? 'The tile goes back to reserved and its transaction is removed.' : 'The tile opens again and its transaction is removed.', run: () => app.save(x => act.reopenTile(x, k), 'Tile reopened') }
  if (t.buy) { const b = d.entries.find(e => e.id === t.buy); return <Form label="Edit linked purchase" remove={undo} submit={async () => app.open({ kind: 'buy', r: b })}>{head}<p>This tile is covered by a purchase, so its details live there.</p></Form> }
  return (
    <Form label="Save changes" remove={undo} submit={() => app.save(x => act.editTile(x, k, f.v), 'Tile updated')}>{head}
      <DateField label="Paid on" {...f.text('date')} />{!t.ot && <Pick label="Where the money came from" list={tileSources} {...f.text('source')} />}{i === SCHD && <Pick label="SCHD account" list={accounts} {...f.text('account')} />}
      <Tick {...f.tick('skip')}>Progress only, logged separately</Tick>
    </Form>
  )
}

export function TaskForm({ r, date }: { r?: Data['tasks'][number]; date?: string }) {
  const app = useApp(), f = useFields({ name: r?.name ?? '', date: r?.date ?? date ?? app.today, time: r?.time ?? '', habit: r?.habit ?? false }), [days, setDays] = useState(r?.days ?? [])
  const work = app.d.shift.days, off = [0, 1, 2, 3, 4, 5, 6].filter(x => !work.includes(x)), flip = (n: number) => setDays(days.includes(n) ? days.filter(x => x !== n) : [...days, n].sort())
  return (
    <Form label={r ? 'Save changes' : 'Add task'} remove={r && { label: r.habit ? 'Delete habit' : 'Delete task', warn: 'Its completion history goes too.', run: () => app.save(x => { x.tasks = x.tasks.filter(t => t.id !== r.id) }, 'Deleted') }}
      submit={() => app.save(x => act.saveTask(x, { id: r?.id, name: f.v.name.trim(), date: f.v.date, ...(f.v.time ? { time: f.v.time } : {}), habit: f.v.habit, ...(f.v.habit && days.length ? { days } : {}) }), 'Saved')}>
      <Text label="What needs doing?" autoFocus={!r} {...f.text('name')} />
      <DateField label={f.v.habit ? 'Starts' : 'Date'} {...f.text('date')} /><Text label="Time (optional)" type="time" {...f.text('time')} />
      <Tick {...f.tick('habit')}>Repeat as a habit</Tick>
      {f.v.habit && <div className="field">Repeat on<div className="days">{['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((x, n) => <button type="button" key={n} aria-pressed={!days.length || days.includes(n)} aria-label={['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][n]} onClick={() => (days.length ? flip(n) : setDays([n]))}>{x}</button>)}</div>
        <div className="row"><Link onClick={() => setDays([])}>Every day</Link><Link onClick={() => setDays([...work].sort())}>Workdays</Link><Link onClick={() => setDays(off)}>Days off</Link></div></div>}
    </Form>
  )
}
export function GoalForm({ r }: { r?: Data['goals'][number] }) {
  const app = useApp(), f = useFields({ name: r?.name ?? '', target: cents(r?.target), amount: cents(r?.amount ?? 0) })
  const deposits = r ? app.d.entries.filter(e => e.goal === r.id).sort((a, b) => b.date.localeCompare(a.date)) : []
  return (
    <Form label="Save goal" remove={r && { label: 'Delete goal', warn: 'Deposits you logged stay in your transfers.', run: () => app.save(x => act.removeGoal(x, r.id), 'Goal deleted') }}
      submit={() => { const target = money(f.v.target), amount = money(f.v.amount || '0', true); return app.save(x => act.saveGoal(x, { id: r?.id, name: f.v.name.trim(), target, amount }), 'Goal saved') }}>
      <Text label="Goal name" autoFocus={!r} {...f.text('name')} /><Amount label="Target" {...f.text('target')} /><Amount label="Already saved" {...f.text('amount')} />
      {deposits.length > 0 && <div><h3>Deposits</h3>{deposits.map(e => <div className="row" key={e.id}><small>{long(e.date)} · <Money v={e.amount} /></small><Link onClick={() => app.open({ kind: 'transfer', r: e })}>Edit</Link></div>)}</div>}
    </Form>
  )
}
export function ShiftForm() {
  const app = useApp(), s = app.d.shift, f = useFields({ label: s.label, start: s.start, end: s.end }), [days, setDays] = useState(s.days)
  return (
    <Form label="Save schedule" submit={() => { if (!f.v.label.trim() || !f.v.start || !f.v.end) throw new Error('Enter a label, start and end time.'); return app.save(x => { x.shift = { label: f.v.label.trim(), start: f.v.start, end: f.v.end, days: [...days].sort() } }, 'Schedule saved') }}>
      <Text label="Shift name" {...f.text('label')} maxLength={30} />
      <div className="field">Workdays<div className="days">{['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((x, n) => <button type="button" key={n} aria-pressed={days.includes(n)} aria-label={['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][n]} onClick={() => setDays(days.includes(n) ? days.filter(y => y !== n) : [...days, n])}>{x}</button>)}</div></div>
      <div className="pair"><Text label="Starts" type="time" {...f.text('start')} /><Text label="Ends" type="time" {...f.text('end')} /></div>
    </Form>
  )
}
export function RestoreForm({ data }: { data: Data }) {
  const app = useApp(), money = data.entries.filter(e => e.kind !== 'buy').length
  return (
    <Form label="Replace my records with this file" submit={() => app.save(x => { Object.assign(x, data) }, 'Backup restored')}>
      <div className="shift"><b>{data.name}</b><small>{money} money {money === 1 ? 'entry' : 'entries'} · {data.entries.length - money} purchases · {data.tasks.length} tasks · {data.goals.length} goals</small>{[0, 1, 2].map(i => { const s = tileSummary(data, i); return <small key={i}>{data.challenges[i].name}: {cash(s.paid)} of {cash(s.goal)}</small> })}</div>
      <p>This replaces everything on this device: {app.d.entries.length} {app.d.entries.length === 1 ? 'entry' : 'entries'}, {app.d.tasks.length} tasks and all settings.</p>
    </Form>
  )
}
export function ResetForm() {
  const app = useApp(), [text, setText] = useState('')
  return (
    <Form label="Erase records" submit={() => {
      if (text.trim().toUpperCase() !== 'ERASE') throw new Error('Type ERASE to continue.')
      return app.save(x => { x.entries = []; x.tasks = []; x.goals = []; x.tiles = Object.fromEntries(Object.entries(x.tiles).filter(([, t]) => t.seed)) }, 'Records erased')
    }}>
      <p>This deletes every paycheck, transaction, purchase, task, goal and tile payment on this device. Your settings and starting progress stay. Export a backup first if you might want them back.</p>
      <Text label="Type ERASE to confirm" value={text} autoCapitalize="characters" onChange={e => setText(e.target.value)} />
    </Form>
  )
}
/** Shown only when no personal setup is built in and nothing is saved on this device yet. */
export function Welcome({ start }: { start: (text: string | null) => Promise<void> }) {
  const [err, setErr] = useState('')
  useEffect(() => setErr(''), [])
  const run = (t: string | null) => start(t).catch(e => setErr(e.message))
  return <main className="loading"><img src="./icon.svg" alt="" width="64" /><h1>Stack Daily</h1><p className="muted">Load your setup file or a backup to start with your own numbers. It’s read on this device and never uploaded.</p>
    <label className="primary full file">Load setup or backup<input type="file" accept=".json,application/json" onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) await run(await f.text()) }} /></label>
    <button type="button" className="secondary full" onClick={() => void run(null)}>Start with placeholder numbers</button>{err && <p className="negative" role="alert">{err}</p>}</main>
}
