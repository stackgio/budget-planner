import type { Data } from './model/types'

/**
 * Records live in this browser's IndexedDB and nowhere else. Each save carries the version it
 * was based on, checked inside one transaction, so two open tabs can never overwrite each other.
 */
export interface Saved { version: number; data: Data }
export class ConflictError extends Error {
  constructor() { super('Another tab saved changes first. The latest version is loaded now, so please try again.') }
}
const NAME = 'stack-daily-remake', STORE = 'state', KEY = 'main'
let db: Promise<IDBDatabase> | null = null
let memory: Saved | null = null
/** False when the browser blocks storage. The app then says so instead of pretending to save. */
export let durable = true

function open() {
  db ??= new Promise<IDBDatabase>((res, rej) => {
    const q = indexedDB.open(NAME, 1)
    q.onupgradeneeded = () => q.result.createObjectStore(STORE)
    q.onsuccess = () => {
      q.result.onversionchange = () => { q.result.close(); db = null }
      q.result.onclose = () => { db = null } // iOS may drop the connection while suspended
      res(q.result)
    }
    q.onerror = () => rej(q.error)
  }).catch(e => { db = null; throw e })
  return db
}

export async function load(): Promise<Saved | null> {
  if (!durable) return memory
  let conn: IDBDatabase
  try { conn = await open() } catch { durable = false; return memory }
  return new Promise((res, rej) => {
    const q = conn.transaction(STORE).objectStore(STORE).get(KEY)
    q.onsuccess = () => res(q.result ?? null)
    q.onerror = () => rej(q.error)
  })
}

export async function store(data: Data, base: number): Promise<number> {
  const next = { version: base + 1, data }
  if (!durable) { memory = next; return next.version }
  const conn = await open()
  await new Promise<void>((res, rej) => {
    const tx = conn.transaction(STORE, 'readwrite'), s = tx.objectStore(STORE)
    let conflict = false
    const q = s.get(KEY)
    q.onsuccess = () => {
      if (((q.result as Saved | undefined)?.version ?? 0) !== base) { conflict = true; tx.abort() } else s.put(next, KEY)
    }
    tx.oncomplete = () => res()
    tx.onabort = () => rej(conflict ? new ConflictError() : tx.error?.name === 'QuotaExceededError'
      ? new Error('This device is out of storage. Export a backup, then free up space.') : new Error('Could not save. Please try again.'))
  })
  channel?.postMessage(next.version)
  return next.version
}

const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(NAME)
export function onOtherTab(fn: () => void) {
  if (channel) channel.onmessage = fn
  return () => { if (channel) channel.onmessage = null }
}
