import type { Data } from './types'

/**
 * Neutral starting point used when no personal setup file is present.
 * These are round placeholder figures, not anyone's finances.
 */
export function template(): Data {
  return {
    schema: 1, name: 'there', pay: 200000, regular: '2027-01-08', overtime: '2027-01-15',
    rates: [55, 20, 15, 10], reserve: 15000, weight: 2, sequential: false, order: [0, 1, 0], room: {},
    challenges: [
      { name: 'Debt payoff', short: 'Debt', desc: 'Pay down the balance', count: 50, special: { 50: 2500 } },
      { name: 'Emergency & moving', short: 'Savings', desc: 'Half for each savings fund', count: 60, special: {} },
      { name: 'SCHD', short: 'SCHD', desc: 'Whole-tile investing challenge', count: 40, special: {} },
    ],
    tiles: {}, entries: [], tasks: [], goals: [],
    bills: [{ name: 'Rent', amount: 60000 }, { name: 'Phone & Wi-Fi', amount: 5050 }],
    shift: { label: 'Work', days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00' },
  }
}

export const labels = ['Needs', 'Investing', 'Goals', 'Life']
export const categories = {
  income: ['Side hustle', 'Tax refund', 'Content income', 'Cash back', 'Dividends', 'Gift', 'Other income'],
  expense: ['Food', 'Groceries', 'Gas', 'Rent', 'Phone & Wi-Fi', 'Car rental', 'Transportation', 'Entertainment', 'Subscriptions', 'Shopping', 'Haircut', 'Debt payoff', 'Travel', 'Other expense'],
  transfer: ['Credit card payment', 'Savings', 'Brokerage transfer', 'Other transfer'],
}
export const accounts = ['Brokerage', 'Roth IRA', 'Traditional IRA', '401(k)', 'Other']
export const buySources = ['Paycheck', 'Overtime', 'Side hustle', 'Cash back', 'Reinvested dividend', 'Other']
export const tileSources = ['Extra cash', 'Side hustle', 'Paycheck', 'Cash back', 'Gift', 'Tax refund', 'Correction']
export const REINVESTED = 'Reinvested dividend'
