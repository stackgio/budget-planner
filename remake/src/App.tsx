import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChartNoAxesCombined, Clock3, Ellipsis, House, Layers, ListChecks, Plus, ReceiptText, Settings as Gear, ShieldCheck, Sparkles, Target, Wallet, X, type LucideIcon } from 'lucide-react'
import type { Data } from './model/types'
import { parseBackup } from './model/backup'
import { template } from './model/template'
import { pretty, todayNY } from './model/util'
import * as storage from './storage'
import { Row, MonthPicker } from './ui/bits'
import { Ctx, pages, useApp, type App as Ctxt, type Change, type Modal, type Page } from './ui/ctx'
import * as F from './forms/forms'
import Home from './pages/Home'
import { Budget, CashFlow, Investments } from './pages/money'
import { Challenges, Goals, Overtime, Tasks } from './pages/plans'
import { Assistant, Settings } from './pages/tools'

const icons: LucideIcon[] = [House, Wallet, ReceiptText, Clock3, Layers, ChartNoAxesCombined, ListChecks, Target, Sparkles, Gear]
const screens = { Home, Budget, 'Cash flow': CashFlow, Overtime, Challenges, Investments, Tasks, Goals, Assistant: () => <Assistant />, Settings }
const slug = (p: string) => p.toLowerCase().replace(' ', '-')
function readHash(): { page: Page; param: string } {
  const [, p, param = ''] = location.hash.split('/')
  return { page: pages.find(x => slug(x) === p) ?? 'Home', param: decodeURIComponent(param) }
}
const HIDE = 'stack-daily-hide'

export default function App() {
  const [data, setData] = useState<Data | null>(null), [fresh, setFresh] = useState(false), [fatal, setFatal] = useState('')
  const latest = useRef<storage.Saved>({ version: 0, data: template() }), queue = useRef<Promise<unknown>>(Promise.resolve())
  const [today, setToday] = useState(todayNY), [period, setPeriod] = useState(() => todayNY().slice(0, 7))
  const [route, setRoute] = useState(readHash), [modal, setModal] = useState<Modal | null>(null), [error, setError] = useState('')
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null), timer = useRef(0), inApp = useRef(false)
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem(HIDE) === '1' } catch { return false } })

  const show = useCallback((s: storage.Saved) => { latest.current = s; setData(s.data) }, [])
  const reload = useCallback(() => {
    queue.current = queue.current.then(async () => { const s = await storage.load(); if (s && s.version !== latest.current.version) show(s) }).catch(() => {})
  }, [show])

  useEffect(() => {
    storage.load().then(s => {
      if (s) show(s)
      else if (__PROFILE__) show({ version: 0, data: parseBackup(JSON.stringify(__PROFILE__), template()) })
      else setFresh(true)
    }).catch(() => setFatal('Stack Daily couldn’t open its storage. Close other tabs and reload.'))
    void navigator.storage?.persist?.().catch(() => {})
    const clock = () => { const now = todayNY(); setToday(old => { if (old !== now) setPeriod(p => (p === old.slice(0, 7) ? now.slice(0, 7) : p)); return now }) }
    const wake = () => { if (!document.hidden) { clock(); reload() } }
    // the back button closes an open sheet, in-app navigation manages its own
    const onHash = () => { setRoute(readHash()); if (!inApp.current) setModal(null); inApp.current = false; window.scrollTo(0, 0) }
    const t = setInterval(clock, 30_000), off = storage.onOtherTab(reload)
    document.addEventListener('visibilitychange', wake); window.addEventListener('hashchange', onHash)
    return () => { clearInterval(t); off(); document.removeEventListener('visibilitychange', wake); window.removeEventListener('hashchange', onHash) }
  }, [reload, show])

  const flash = useCallback((text: string, undo?: () => void) => { setToast({ text, undo }); clearTimeout(timer.current); timer.current = window.setTimeout(() => setToast(null), undo ? 6000 : 3000) }, [])

  /** One save at a time, always from the newest data. The screen updates only after the write succeeds. */
  const commit = useCallback((fn: Change, message: string, undoable = true) => {
    const job = queue.current.catch(() => {}).then(async () => {
      const before = latest.current, next = structuredClone(before.data)
      fn(next)
      try { show({ version: await storage.store(next, before.version), data: next }) } catch (e) {
        if (e instanceof storage.ConflictError) { const s = await storage.load(); if (s) show(s) }
        throw e
      }
      setError('')
      const at = latest.current.version
      flash(message, undoable ? () => {
        if (latest.current.version !== at) return setToast(null)
        void commit(x => {
          for (const k of Object.keys(x)) delete (x as unknown as Record<string, unknown>)[k]
          Object.assign(x, structuredClone(before.data))
        }, 'Undone', false).catch(e => setError(e.message))
      } : undefined)
    })
    queue.current = job
    return job
  }, [flash, show])

  const app = useMemo<Ctxt | null>(() => data && {
    d: data, today, period, setPeriod, ...route,
    go(p, param = '') {
      const h = `#/${slug(p)}${param && '/' + encodeURIComponent(param)}`
      setModal(null)
      if (location.hash === h) window.scrollTo(0, 0)
      else if (p === route.page) { history.replaceState(null, '', h); setRoute({ page: p, param }) } else { inApp.current = true; location.hash = h }
    },
    open: setModal, close: () => setModal(null),
    save: (fn, message) => commit(fn, message).then(() => setModal(null)),
    act: (fn, message) => { commit(fn, message).catch(e => { setModal(null); setError(e.message) }) },
    hidden, toggleHidden: () => { setHidden(!hidden); try { localStorage.setItem(HIDE, hidden ? '0' : '1') } catch { /* stays for this visit */ } },
  }, [data, today, period, route, hidden, commit])

  if (fatal) return <main className="loading"><h2>Stack Daily</h2><p className="negative" role="alert">{fatal}</p></main>
  if (!data && fresh) return <F.Welcome start={async text => { const d = text === null ? template() : parseBackup(text, template()); show({ version: await storage.store(d, 0), data: d }); setFresh(false) }} />
  if (!app) return <main className="loading"><small>Opening your dashboard…</small></main>
  const { page } = app, Screen = screens[page], brand = <div className="brand"><Logo />Stack Daily</div>
  const item = (i: number) => { const I = icons[i]; return <button type="button" key={i} className={page === pages[i] ? 'active' : ''} aria-current={page === pages[i] ? 'page' : undefined} onClick={() => app.go(pages[i])}><I aria-hidden="true" />{pages[i]}</button> }
  return (
    <Ctx.Provider value={app}>
      <aside>{brand}<div className="sidenav">{[0, 6].map(item)}<span>Money</span>{[1, 2, 3, 4, 5, 7].map(item)}<span>Tools</span>{[8, 9].map(item)}</div><footer><ShieldCheck size={17} aria-hidden="true" /> Stored on this device</footer></aside>
      <main>
        <div className="mobilehead">{brand}<button type="button" aria-label="Settings" onClick={() => app.go('Settings')}><Gear size={20} /></button></div>
        <div className="pagehead"><div><small>{pretty(today, { weekday: 'long', month: 'long', day: 'numeric' })}</small><h1>{page === 'Home' ? `${greeting()}, ${data!.name}` : page}</h1></div>
          <div className="actions">{['Home', 'Cash flow', 'Investments'].includes(page) && <MonthPicker />}<button type="button" className="primary quick" onClick={() => setModal({ kind: 'choose' })}><Plus size={18} aria-hidden="true" />Quick add</button></div></div>
        {!storage.durable && <div className="warning" role="status">This browser is blocking storage, so changes won’t be kept after you close it. Open Stack Daily from its own web address instead.</div>}
        {error && <div className="warning" role="alert"><span className="grow">{error}</span><button type="button" aria-label="Dismiss" onClick={() => setError('')}><X size={18} /></button></div>}
        <div className="screen" key={page}><Screen /></div>
      </main>
      <nav aria-label="Main">{[0, 1].map(item)}<button type="button" className="raise" onClick={() => setModal({ kind: 'choose' })} aria-label="Quick add"><Plus /></button>{item(6)}<button type="button" className={!['Home', 'Budget', 'Tasks'].includes(page) ? 'active' : ''} onClick={() => setModal({ kind: 'more' })}><Ellipsis aria-hidden="true" />More</button></nav>
      {modal && <Sheet key={modal.kind} modal={modal} />}
      <div className="toastWrap" role="status">{toast?.text && <div className="toast">{toast.text}{toast.undo && <button type="button" onClick={toast.undo}>Undo</button>}</div>}</div>
    </Ctx.Provider>
  )
}
const greeting = () => { const h = Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/New_York' }).format(new Date())); return h < 5 ? 'Hey' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening' }
const Logo = () => <svg width="34" height="34" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="13" fill="#45eb99" /><path d="m8 16 16-8 16 8-16 8Z" fill="#06281b" /><path d="m9 24 15 8 15-8M9 32l15 8 15-8" stroke="#06281b" fill="none" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" /></svg>

function content(m: Modal): [string, React.ReactNode] {
  switch (m.kind) {
    case 'choose': return ['Quick add', <F.Choose />]
    case 'more': return ['All sections', <More />]
    case 'pay': return [m.r ? 'Edit paycheck' : 'Log paycheck', <F.PayForm r={m.r} />]
    case 'ot': return [m.r ? 'Edit overtime' : 'Split overtime', <F.OvertimeForm r={m.r} />]
    case 'otDetail': return ['Overtime plan', <F.OvertimeDetail id={m.id} />]
    case 'otRules': return ['Overtime rules', <F.OvertimeRules />]
    case 'bill': return [m.index === null ? 'Add bill' : 'Edit bill', <F.BillForm payId={m.payId} index={m.index} />]
    case 'template': return [m.index === null ? 'Add recurring bill' : 'Edit recurring bill', <F.TemplateForm index={m.index} />]
    case 'payRules': return ['Pay and percentages', <F.PayRules />]
    case 'income': case 'expense': case 'transfer': return [m.goal ? 'Goal deposit' : `${m.r ? 'Edit' : 'Log'} ${m.kind}`, <F.MoneyForm kind={m.kind} r={m.r} goal={m.goal} />]
    case 'buy': return [m.r ? 'Edit purchase' : 'Log investment', <F.BuyForm r={m.r} />]
    case 'roth': return [m.r ? 'Edit Roth deposit' : 'Roth deposit', <F.RothForm r={m.r} />]
    case 'room': return ['Roth target', <F.RoomForm year={m.year} />]
    case 'tiles': return ['Review tiles', <F.TilesForm keys={m.keys} />]
    case 'tile': return ['Tile details', <F.TileForm k={m.k} />]
    case 'task': return [m.r ? 'Edit task' : 'Add task', <F.TaskForm r={m.r} date={m.date} />]
    case 'goal': return [m.r ? 'Edit goal' : 'Savings goal', <F.GoalForm r={m.r} />]
    case 'shift': return ['Work schedule', <F.ShiftForm />]
    case 'restore': return ['Restore backup', <F.RestoreForm data={m.data} />]
    case 'reset': return ['Erase records', <F.ResetForm />]
  }
}
const More = () => { const { go } = useApp(); return <div>{pages.map((p, i) => <Row key={p} icon={icons[i]} title={p} onClick={() => go(p)} />)}</div> }

function Sheet({ modal }: { modal: Modal }) {
  const { close } = useApp(), ref = useRef<HTMLDialogElement>(null), dirty = useRef(false), [title, body] = content(modal)
  useEffect(() => { const el = ref.current!; if (!el.open) el.showModal() }, [])
  return (
    // a stray tap outside closes the sheet only while nothing has been typed
    <dialog ref={ref} aria-label={title} onCancel={e => { e.preventDefault(); close() }} onChange={() => { dirty.current = true }} onPointerDown={e => { if (e.target === ref.current && !dirty.current) close() }}>
      <div className="modal"><div className="row header"><h2>{title}</h2><button type="button" aria-label="Close" onClick={close}><X size={20} /></button></div>{body}</div>
    </dialog>
  )
}
