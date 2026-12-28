import { createContext, useContext } from 'react'
import type { Data, Entry, Goal, ISODate, Task } from '../model/types'

export const pages = ['Home', 'Budget', 'Cash flow', 'Overtime', 'Challenges', 'Investments', 'Tasks', 'Goals', 'Assistant', 'Settings'] as const
export type Page = (typeof pages)[number]

export type Modal =
  | { kind: 'choose' | 'more' | 'payRules' | 'otRules' | 'shift' | 'reset' }
  | { kind: 'pay' | 'ot' | 'buy' | 'roth'; r?: Entry }
  | { kind: 'income' | 'expense' | 'transfer'; r?: Entry; goal?: Goal }
  | { kind: 'otDetail'; id: string }
  | { kind: 'bill'; payId: string; index: number | null }
  | { kind: 'template'; index: number | null }
  | { kind: 'room'; year: string }
  | { kind: 'task'; r?: Task; date?: ISODate }
  | { kind: 'goal'; r?: Goal }
  | { kind: 'tiles'; keys: string[] }
  | { kind: 'tile'; k: string }
  | { kind: 'restore'; data: Data }

export type Change = (d: Data) => void
export interface App {
  d: Data
  today: ISODate
  /** YYYY-MM shown across the money pages */
  period: string
  setPeriod(p: string): void
  page: Page
  /** second part of the address, such as a challenge or filter */
  param: string
  go(p: Page, param?: string): void
  open(m: Modal): void
  close(): void
  /** Saves and rejects with a readable error. Forms use this. */
  save(fn: Change, message: string): Promise<void>
  /** Saves and shows any error in the page banner. Buttons and checkboxes use this. */
  act(fn: Change, message: string): void
  hidden: boolean
  toggleHidden(): void
}
export const Ctx = createContext<App>(null!)
export const useApp = () => useContext(Ctx)
