import { useState } from 'react'
import type { Cents } from '../model/types'
import { monthName, monthsOf, sum } from '../model/util'
import { Money } from './bits'
import { useApp } from './ctx'

/** Validated against the card surface for contrast and colour-blind separation. */
export const chartColors = ['#23a566', '#4d8fe6', '#b98216', '#9a6fe0']
export interface Series { name: string; color: string; values: (Cents | null)[] }

function niceMax(v: number) {
  if (v <= 0) return 10000
  const p = 10 ** Math.floor(Math.log10(v))
  return [1, 2, 2.5, 5, 10].map(m => m * p).find(m => m >= v)!
}
const tick = (c: Cents) => { const v = c / 100; return v >= 1000 ? `$${+(v / 1000).toFixed(1)}k` : `$${+v.toFixed(2)}` }

/** Twelve tappable months. The line above always reads out the month under the finger, pointer or focus. */
export function MonthChart({ year, series, label }: { year: string; series: Series[]; label: string }) {
  const { period, setPeriod, hidden } = useApp()
  const months = monthsOf(year), [hover, setHover] = useState<number | null>(null)
  const active = hover ?? Math.max(0, months.indexOf(period))
  const max = niceMax(Math.max(...series.flatMap(s => s.values.map(v => v ?? 0))))
  return (
    <figure className="chart" aria-label={label}>
      <figcaption>
        <b>{monthName(months[active])}</b>
        {series.map(s => <span key={s.name}><i className="key" style={{ background: s.color }} />{s.name} <strong>{s.values[active] === null ? '–' : <Money v={s.values[active]!} />}</strong></span>)}
      </figcaption>
      <div className="plot" onPointerLeave={() => setHover(null)}>
        {[1, 0.5, 0].map(f => <div key={f} className="grid" style={{ bottom: `calc(24px + (100% - 24px) * ${f})` }}><span>{hidden ? '' : tick(max * f)}</span></div>)}
        <div className="cols">
          {months.map((m, i) => (
            <button type="button" key={m} className={m === period ? 'on' : ''} aria-pressed={m === period} onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} onClick={() => setPeriod(m)}
              aria-label={`${monthName(m)}`}>
              <span className="bars">{series.map(s => <i key={s.name} style={{ height: `${(100 * (s.values[i] ?? 0)) / max}%`, background: s.color }} className={s.values[i] ? 'has' : ''} />)}</span>
              <small>{monthName(m, { month: 'narrow' })}</small>
            </button>
          ))}
        </div>
      </div>
    </figure>
  )
}

/** Labelled horizontal shares. One hue, because length carries the value. */
export function Shares({ groups, open, onOpen, children }: { groups: { name: string; sub?: string; amount: Cents; month: Cents }[]; open: string; onOpen: (n: string) => void; children: (name: string) => React.ReactNode }) {
  const all = sum(groups, g => g.amount)
  return <div className="groups">{groups.map(g => (
    <div key={g.name}>
      <button type="button" className="three" aria-expanded={open === g.name} onClick={() => onOpen(open === g.name ? '' : g.name)}>
        <span><b>{g.name}</b><small>{g.sub}{((100 * g.amount) / all).toFixed(1)}%</small></span><b><Money v={g.month} /></b><b><Money v={g.amount} /></b>
      </button>
      <div className="share"><i style={{ width: `${(100 * g.amount) / all}%` }} /></div>
      {open === g.name && <div className="inset">{children(g.name)}</div>}
    </div>
  ))}</div>
}
