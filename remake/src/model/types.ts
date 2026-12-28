/** All money is integer cents. All dates are YYYY-MM-DD strings in New York time. */
export type Cents = number
export type ISODate = string

export interface Bill { name: string; amount: Cents; date?: ISODate; paid?: boolean }
export type EntryKind = 'pay' | 'ot' | 'income' | 'expense' | 'transfer' | 'roth' | 'buy'

export interface Entry {
  id: string
  kind: EntryKind
  date: ISODate
  amount: Cents
  note?: string
  /** income, expense and transfer category */
  cat?: string
  /** pay: percentages and bills are snapshots, so later default changes leave old checks alone */
  rates?: number[]
  extra?: boolean
  bills?: Bill[]
  /** ot: the saved plan */
  picks?: number[][]
  shares?: Cents[]
  roth?: Cents
  fun?: Cents
  /** ot: date the reserved Roth deposit was actually made */
  sent?: ISODate
  /** ot and roth: contribution tax year */
  year?: string
  /** transfer into a custom goal */
  goal?: string
  /** buy */
  ticker?: string
  type?: 'ETF' | 'Stock'
  account?: string
  source?: string
  qty?: string
}

/** A tile record exists only when the tile is paid or reserved. */
export interface Tile {
  /** starting progress: counts toward the challenge, never toward the ledger */
  seed?: boolean
  /** reserved by an overtime plan, not paid yet */
  hold?: boolean
  /** overtime entry id */
  ot?: string
  /** linked purchase entry id, which owns the ledger record */
  buy?: string
  /** progress only: the transaction was logged separately */
  skip?: boolean
  source: string
  date?: ISODate
  account?: string
}

export interface Challenge {
  name: string
  short: string
  desc: string
  count: number
  /** tiles whose dollar value differs from their printed number */
  special: Record<string, Cents>
}

export interface Task {
  id: string
  name: string
  date: ISODate
  time?: string
  habit?: boolean
  /** weekdays 0-6 for a habit, empty means every day */
  days?: number[]
  done: ISODate[]
}

export interface Goal { id: string; name: string; amount: Cents; target: Cents }
export interface Shift { label: string; days: number[]; start: string; end: string }

export interface Data {
  schema: 1
  name: string
  pay: Cents
  regular: ISODate
  overtime: ISODate
  rates: number[]
  /** protected for Roth and fun before SCHD */
  reserve: Cents
  /** Roth share of leftovers in thirds, 0-3 */
  weight: number
  /** SCHD tiles smallest first */
  sequential: boolean
  /** debt (0) and savings (1) steps tried on every overtime pass */
  order: number[]
  /** personal Roth target by tax year */
  room: Record<string, Cents>
  /** always [debt, savings, SCHD] */
  challenges: Challenge[]
  tiles: Record<string, Tile>
  entries: Entry[]
  tasks: Task[]
  goals: Goal[]
  bills: Bill[]
  shift: Shift
}

export interface Plan { picks: number[][]; shares: Cents[]; roth: Cents; fun: Cents; year: string }

export interface MoneyRow {
  id: string
  kind: EntryKind | 'bill' | 'tile'
  date: ISODate
  amount: Cents
  cat: string
  flow: 'in' | 'out' | 'move'
  note?: string
  goal?: string
  /** bill position on its paycheck */
  index?: number
  tile?: string
}

export interface BuyRow {
  id: string
  kind: 'buy' | 'tile'
  date: ISODate
  amount: Cents
  ticker: string
  type: 'ETF' | 'Stock'
  account: string
  source: string
  note?: string
  qty?: string
  tile?: string
}
