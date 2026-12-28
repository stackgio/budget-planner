import { useRef, useState } from 'react'
import { ArrowUp, Download, FileSpreadsheet, Sparkles, Trash2, Upload } from 'lucide-react'
import { localAssistant, type Answer, type AssistantProvider } from '../assistant'
import { parseBackup, toCSV } from '../model/backup'
import { isDate, long, pretty } from '../model/util'
import { durable } from '../storage'
import { Link, Money, Row, Section } from '../ui/bits'
import { useApp } from '../ui/ctx'
import { PayDefaults, PlanView, useShift } from './parts'
import { rulesText } from './plans'

const prompts = ['Where did my money go this month?', 'How much have I invested this year?', 'How much have I invested in VOO?', 'How much debt do I have remaining?', 'How should I distribute $700 of overtime?', 'When is my next paycheck?', 'What bills haven’t I paid?', 'What is due today?']

export function Assistant({ provider = localAssistant }: { provider?: AssistantProvider }) {
  const { d, today, hidden } = useApp()
  const [q, setQ] = useState(''), [chat, setChat] = useState<{ q: string; a: Answer }[]>([])
  const end = useRef<HTMLDivElement>(null)
  async function ask(text: string) {
    const a = await provider.ask(text.trim(), d, today)
    setChat(c => [...c, { q: text.trim(), a }]); setQ('')
    setTimeout(() => end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50)
  }
  const mask = (s: string) => (hidden ? s.replace(/\$[\d,]+\.\d\d/g, '••••') : s)
  return (
    <div className="columns wideleft"><Section title="Ask about your money" action={<Sparkles className="positive" size={19} aria-hidden="true" />}>
      <p className="muted">Answers are calculated on this device from your records, using the same math as every screen. Asking never changes anything.</p>
      <div className="chat" aria-live="polite">{chat.map((c, i) => <div key={i}><p className="mine">{c.q}</p><div className="theirs"><p>{mask(c.a.text)}</p>{c.a.rows?.map((r, j) => <div className="row" key={j}><span>{r.label}</span><b>{mask(r.value)}</b></div>)}{c.a.plan && <PlanView plan={c.a.plan.plan} />}</div></div>)}<div ref={end} /></div>
      <form className="ask" onSubmit={e => { e.preventDefault(); if (q.trim()) void ask(q) }}><input aria-label="Your question" placeholder="Ask a question" value={q} maxLength={200} onChange={e => setQ(e.target.value)} /><button className="primary" aria-label="Ask"><ArrowUp size={19} /></button></form>
    </Section><Section title="Try asking">{prompts.map(p => <Row key={p} title={p} onClick={() => void ask(p)} />)}</Section></div>
  )
}

/** Uses the share sheet on phones, where home screen apps can’t download reliably. False if the person cancels. */
async function deliver(name: string, type: string, text: string) {
  const file = new File([text], name, { type })
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return true } catch (e) { if ((e as Error).name === 'AbortError') return false }
  }
  const url = URL.createObjectURL(file), a = document.createElement('a')
  a.href = url; a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
  return true
}
const LAST = 'stack-daily-last-backup'
const lastBackup = () => { try { const v = localStorage.getItem(LAST); return isDate(v) ? v : null } catch { return null } }

export function Settings() {
  const { d, today, act, open } = useApp(), text = rulesText(d), shift = useShift(today)
  const [f, setF] = useState({ name: d.name, regular: d.regular, overtime: d.overtime }), [err, setErr] = useState(''), [last, setLast] = useState(lastBackup)
  const picker = useRef<HTMLInputElement>(null)
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  async function backup() {
    if (await deliver(`Stack-Daily-${today}.json`, 'application/json', JSON.stringify(d, null, 1))) { try { localStorage.setItem(LAST, today) } catch { /* only a reminder */ } setLast(today) }
  }
  return (
    <div className="columns"><div className="stack">
      <Section title="Profile and paydays"><form className="fields" onSubmit={e => {
        e.preventDefault()
        if (!f.name.trim() || !isDate(f.regular) || !isDate(f.overtime)) return setErr('Enter a name and both payday dates.')
        setErr(''); act(x => { x.name = f.name.trim(); x.regular = f.regular; x.overtime = f.overtime }, 'Profile saved')
      }}>
        <label className="field">Display name<input value={f.name} maxLength={30} onChange={set('name')} /></label>
        <label className="field">First regular payday<input type="date" value={f.regular} onChange={set('regular')} /></label>
        <label className="field">First overtime payday<input type="date" value={f.overtime} onChange={set('overtime')} /></label>
        <small>Each repeats every 14 days on New York time. Holidays can shift the actual deposit.</small>
        {err && <div className="negative" role="alert">{err}</div>}<button className="primary">Save profile</button></form></Section>
      <Section title="Work schedule" action={<Link onClick={() => open({ kind: 'shift' })}>Edit</Link>}><small>Today, {pretty(today, { weekday: 'long' })}</small><b>{shift}</b></Section>
      <Section title="Your data">
        <Row icon={Download} title="Export full backup" sub={last ? `Last exported ${long(last)}` : 'You haven’t exported a backup on this device yet'} onClick={() => void backup()} />
        <Row icon={FileSpreadsheet} title="Export spreadsheet" sub="Every transaction and purchase, CSV" onClick={() => void deliver(`Stack-Daily-${today}.csv`, 'text/csv', toCSV(d))} />
        <Row icon={Upload} title="Restore or import" sub="Load a backup from this app or your earlier Stack Daily" onClick={() => picker.current?.click()} />
        <input ref={picker} type="file" hidden accept=".json,application/json" aria-label="Backup file" onChange={async e => {
          const file = e.target.files?.[0]; e.target.value = ''
          if (!file) return
          try { open({ kind: 'restore', data: parseBackup(await file.text(), d) }); setErr('') } catch (x) { act(() => { throw x }, '') }
        }} />
        <Row icon={Trash2} tone="peach" title="Erase my records" sub="Keeps your settings and starting progress" onClick={() => open({ kind: 'reset' })} />
        <p className="note">{durable ? 'Everything is stored in this browser on this device. Nothing is uploaded, and your phone and computer don’t sync. Deleting the app or clearing website data erases your records, so export a backup regularly.' : 'This browser is blocking storage, so nothing here will be kept after you close it.'}</p>
      </Section></div>
      <div className="stack"><PayDefaults /><Section title="Overtime rules" action={<Link onClick={() => open({ kind: 'otRules' })}>Edit</Link>}><p className="muted">{text.order}</p><p className="muted">{text.split}</p></Section>
        <Section title="Roth targets" action={<Link onClick={() => open({ kind: 'room', year: d.overtime.slice(0, 4) })}>Set target</Link>}>{Object.keys(d.room).sort().map(y => <Row key={y} title={y} end={<Money v={d.room[y]} />} onClick={() => open({ kind: 'room', year: y })} />)}{!Object.keys(d.room).length && <small>No targets set. This app doesn’t check IRS limits or eligibility.</small>}</Section></div>
    </div>
  )
}
