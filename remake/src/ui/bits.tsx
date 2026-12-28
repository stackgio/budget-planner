import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowDownLeft, ArrowUpRight, ChevronLeft, ChevronRight, Repeat2, TrendingUp, type LucideIcon } from 'lucide-react'
import type { BuyRow, Cents, MoneyRow } from '../model/types'
import { cash, monthName, pretty, range, shiftMonth, short } from '../model/util'
import { useApp } from './ctx'

export type Tone = 'mint' | 'blue' | 'gold' | 'lilac' | 'peach'
export const tones: Tone[] = ['mint', 'blue', 'gold', 'lilac']

/** Amount that respects the hide-money switch. */
export function Money({ v, brief, sign }: { v: Cents; brief?: boolean; sign?: string }) {
  const { hidden } = useApp()
  return hidden ? <span aria-label="Amount hidden">••••</span> : <>{sign}{(brief ? short : cash)(v)}</>
}
/** Counts smoothly from the previous amount to the new one. */
export function Counting({ v }: { v: Cents }) {
  const [shown, setShown] = useState(v), from = useRef(v)
  useEffect(() => {
    const start = from.current
    if (start === v || matchMedia('(prefers-reduced-motion: reduce)').matches) { from.current = v; setShown(v); return }
    const t0 = performance.now()
    let raf = 0
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 550), x = Math.round(start + (v - start) * (1 - (1 - p) ** 3))
      from.current = x; setShown(x)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [v])
  return <Money v={shown} />
}

export const Ico = ({ i: I, t = 'mint' }: { i: LucideIcon; t?: Tone }) => <span className={'ico ' + t} aria-hidden="true"><I size={19} /></span>
const pct = (v: number, of: number) => (of > 0 ? Math.max(0, Math.min(100, (100 * v) / of)) : 0)

export function Bar({ v, of, planned = 0, tone = 'mint', label }: { v: number; of: number; planned?: number; tone?: Tone; label: string }) {
  return (
    <div className="track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct(v, of))}>
      <div className={tone} style={{ width: pct(v, of) + '%' }} />
      {planned > 0 && <div className="planned" style={{ width: pct(planned, of) + '%' }} />}
    </div>
  )
}
export function Ring({ v, of, tone }: { v: number; of: number; tone: Tone }) {
  const r = 20, c = 2 * Math.PI * r, p = pct(v, of)
  return (
    <span className={'ring ' + tone} aria-hidden="true">
      <svg width="52" height="52" viewBox="0 0 52 52"><circle cx="26" cy="26" r={r} /><circle className="fill" cx="26" cy="26" r={r} strokeDasharray={c} strokeDashoffset={c * (1 - p / 100)} /></svg>
      <b>{percent(v, of)}</b>
    </span>
  )
}
export const percent = (v: number, of: number) => {
  const p = pct(v, of)
  return (p > 0 && p < 1 ? '<1' : p < 100 ? Math.floor(p) : 100) + '%'
}

export function Row({ title, sub, end, icon, tone, onClick }: { title: ReactNode; sub?: ReactNode; end?: ReactNode; icon?: LucideIcon; tone?: Tone; onClick?: () => void }) {
  const body = <>{icon && <Ico i={icon} t={tone} />}<span className="grow"><b>{title}</b>{sub && <small>{sub}</small>}</span>{end !== undefined && <span className="end">{end}</span>}</>
  return onClick ? <button type="button" className="row line" onClick={onClick}>{body}<ChevronRight className="mut" size={16} aria-hidden="true" /></button> : <div className="row line">{body}</div>
}
export const Section = ({ title, action, children }: { title: ReactNode; action?: ReactNode; children: ReactNode }) =>
  <section className="box"><div className="row header"><h2>{title}</h2>{action}</div>{children}</section>
export const Link = ({ children, onClick }: { children: ReactNode; onClick: () => void }) => <button type="button" className="link" onClick={onClick}>{children}</button>
export const Primary = ({ icon: I, children, onClick, full }: { icon?: LucideIcon; children: ReactNode; onClick: () => void; full?: boolean }) =>
  <button type="button" className={'primary' + (full ? ' full' : '')} onClick={onClick}>{I && <I size={17} aria-hidden="true" />}{children}</button>

export function Segments<T extends string>({ options, value, onChange, label }: { options: readonly T[]; value: T; onChange: (x: T) => void; label: string }) {
  return <div className="segments" role="group" aria-label={label}>{options.map(x => <button type="button" key={x} aria-pressed={x === value} onClick={() => onChange(x)}>{x}</button>)}</div>
}
export const Empty = ({ icon: I, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) =>
  <div className="empty"><I aria-hidden="true" /><b>{title}</b>{children && <small>{children}</small>}</div>

export function MonthPicker() {
  const { period, setPeriod } = useApp()
  return (
    <div className="month">
      <button type="button" aria-label="Previous month" onClick={() => setPeriod(shiftMonth(period, -1))}><ChevronLeft size={17} /></button>
      <label>{monthName(period)}<input aria-label="Choose month" type="month" value={period} min="2000-01" max="2099-12"
        onClick={e => { try { e.currentTarget.showPicker() } catch { /* opens natively */ } }}
        onChange={e => /^\d{4}-\d{2}$/.test(e.target.value) && setPeriod(e.target.value)} /></label>
      <button type="button" aria-label="Next month" onClick={() => setPeriod(shiftMonth(period, 1))}><ChevronRight size={17} /></button>
    </div>
  )
}

export type Activity = MoneyRow | BuyRow
export const newestFirst = (a: Activity, b: Activity) => b.date.localeCompare(a.date)
/** Opens the record behind a ledger line, whichever screen owns it. */
export function useOpenRecord() {
  const { d, open } = useApp()
  return (r: Activity) => {
    if (r.kind === 'tile') return open({ kind: 'tile', k: r.tile! })
    if (r.kind === 'bill') return open({ kind: 'bill', payId: r.id, index: r.index! })
    if (r.kind === 'ot') return open({ kind: 'otDetail', id: r.id })
    const real = d.entries.find(e => e.id === r.id)
    if (real) open({ kind: r.kind, r: real })
  }
}
export function ActivityList({ rows, empty = 'Use the + button to log your first entry.' }: { rows: Activity[]; empty?: string }) {
  const openRecord = useOpenRecord(), [limit, setLimit] = useState(40)
  if (!rows.length) return <Empty icon={Repeat2} title="Nothing here yet">{empty}</Empty>
  return <>
    {rows.slice(0, limit).map((r, i) => {
      const buy = 'ticker' in r, flow = buy ? 'buy' : r.flow
      const look = { in: [ArrowDownLeft, 'mint', '+'], out: [ArrowUpRight, 'peach', '−'], move: [Repeat2, 'blue', ''], buy: [TrendingUp, 'gold', ''] }[flow] as [LucideIcon, Tone, string]
      return <Row key={r.id + r.kind + i} icon={look[0]} tone={look[1]} title={buy ? r.ticker : r.cat} onClick={() => openRecord(r)}
        sub={[pretty(r.date), buy ? r.account : null, r.note || (buy ? r.source : null)].filter(Boolean).join(' · ')}
        end={<b className={flow === 'in' ? 'positive' : ''}><Money v={r.amount} sign={look[2]} /></b>} />
    })}
    {rows.length > limit && <Link onClick={() => setLimit(limit + 40)}>Show more</Link>}
  </>
}

export function Landscape() {
  return (
    <svg viewBox="0 0 720 245" className="landscape" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="sky" cx=".82" cy=".4" r=".6"><stop stopColor="#608f76" /><stop offset=".48" stopColor="#236956" /><stop offset="1" stopColor="#10362d" /></radialGradient>
        <linearGradient id="shade"><stop stopColor="#10362d" /><stop offset=".35" stopColor="#10362d" stopOpacity=".9" /><stop offset="1" stopColor="#10362d" stopOpacity="0" /></linearGradient>
        <path id="fir" d="M0 0L-4 12L-2 11L-7 22L-4 20L-10 31L-5 29L-12 41L-2 39L-2 45H2L2 39L12 41L5 29L10 31L4 20L7 22L2 11L4 12Z" />
      </defs>
      <rect width="720" height="245" fill="url(#sky)" />
      <g className="sun"><circle cx="578" cy="83" r="76" stroke="#d4fcb1" opacity=".13" fill="none" /><circle cx="578" cy="83" r="54" stroke="#d4fcb1" opacity=".23" fill="none" /><circle cx="578" cy="83" r="34" fill="#e5efb9" /></g>
      <path d="M315 124L400 73 421 90 454 69 474 92 495 83 553 116 620 86 644 95 692 61 720 81V245H315Z" fill="#498772" />
      <path d="M246 162L388 93 426 122 447 115 518 147 591 109 606 116 692 80 720 91V245H246Z" fill="#2e725f" />
      <path d="M327 176L440 140 500 165 539 156 616 129 663 94 686 100 720 78V245H327Z" fill="#165846" />
      <path d="M210 144Q329 84 488 166T720 117V245H210Z" fill="#104536" />
      {range(64).map(i => <use key={i} href="#fir" transform={`translate(${360 + 6 * i} ${175 - 1.44 * Math.abs(i - 29) + 13 * Math.sin(i * 3.9)}) scale(${0.48 + 0.17 * Math.sin(i * 5.4)})`} fill="#0a4235" />)}
      <path d="M275 198Q350 127 487 183T720 112V245H275Z" fill="#0a382d" />
      {range(48).map(i => <use key={i} href="#fir" transform={`translate(${443 + i * 6} ${195 - Math.pow(i / 48, 3) * 100 - 19 * Math.sin(i * 4.1)}) scale(${0.58 + 0.29 * Math.sin(i * 3.5) + i * 0.018})`} fill="#072f26" />)}
      <path d="M355 245Q585 190 720 132V245" fill="#072f26" />
      <path d="M480 57q7 -1 10 4q3 -6 10 -6M505 43q6 0 9 4q2 -5 8 -5M523 62q4 0 6 3q2 -4 7 -4" stroke="#123e32" strokeWidth="2" fill="none" />
      <rect width="565" height="245" fill="url(#shade)" />
    </svg>
  )
}
