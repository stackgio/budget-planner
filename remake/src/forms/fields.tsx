import { useState, type ReactNode } from 'react'
import { Trash2 } from 'lucide-react'
import type { Cents } from '../model/types'
import { parseMoney } from '../model/util'

export function useFields<T extends Record<string, unknown>>(init: T) {
  const [v, setV] = useState(init)
  const set = (patch: Partial<T>) => setV(o => ({ ...o, ...patch }))
  const text = (k: keyof T) => ({ value: v[k] as string, onChange: (e: { target: { value: string } }) => set({ [k]: e.target.value } as Partial<T>) })
  const tick = (k: keyof T) => ({ checked: v[k] as boolean, onChange: (e: { target: { checked: boolean } }) => set({ [k]: e.target.checked } as Partial<T>) })
  return { v, set, text, tick }
}
export function money(text: string, zero = false): Cents {
  const c = parseMoney(text)
  if (c === null || (!zero && c === 0)) throw new Error(zero ? 'Enter an amount like 25.00, or 0.' : 'Enter an amount above zero, like 25.00.')
  return c
}
type Bound = { value: string; onChange: (e: { target: { value: string } }) => void }
export const Text = ({ label, ...p }: { label: string } & Bound & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'>) => <label className="field">{label}<input maxLength={90} {...p} /></label>
export const Amount = ({ label = 'Amount', ...p }: { label?: string } & Bound & { autoFocus?: boolean }) => <label className="field">{label}<span className="dollar"><input inputMode="decimal" placeholder="0.00" autoComplete="off" maxLength={14} {...p} /></span></label>
export const DateField = ({ label = 'Date', ...p }: { label?: string } & Bound) => <label className="field">{label}<input type="date" min="2000-01-01" max="2099-12-31" required {...p} /></label>
export const Pick = ({ label, list, ...p }: { label: string; list: readonly string[] } & Bound) => <label className="field">{label}<select aria-label={label} {...p}>{[...new Set([...list, p.value].filter(Boolean))].map(x => <option key={x}>{x}</option>)}</select></label>
export const Tick = ({ children, ...p }: { children: ReactNode; checked: boolean; onChange: (e: { target: { checked: boolean } }) => void }) => <label className="checkbox"><input type="checkbox" {...p} /><span>{children}</span></label>

/** Submit throws or rejects to show an error in place. Deleting always asks once more. */
export function Form({ submit, label, remove, children }: { submit: () => Promise<void>; label: string; remove?: { label: string; warn: string; run: () => Promise<void> }; children: ReactNode }) {
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false), [sure, setSure] = useState(false)
  async function run(fn: () => Promise<void>) {
    if (busy) return
    setBusy(true); setErr('')
    try { await fn() } catch (e) { setErr((e as Error).message); setBusy(false) }
  }
  return (
    <form className="fields" noValidate onSubmit={e => { e.preventDefault(); void run(async () => submit()) }}>
      {children}
      {err && <div className="negative" role="alert">{err}</div>}
      <button className="primary full" disabled={busy}>{busy ? 'Saving…' : label}</button>
      {remove && (sure
        ? <div className="sure"><p>{remove.warn}</p><div className="pair"><button type="button" className="secondary" onClick={() => setSure(false)}>Keep it</button><button type="button" className="secondary danger" disabled={busy} onClick={() => void run(remove.run)}>Yes, {remove.label.toLowerCase()}</button></div></div>
        : <button type="button" className="danger" onClick={() => setSure(true)}><Trash2 size={15} aria-hidden="true" />{remove.label}</button>)}
    </form>
  )
}
