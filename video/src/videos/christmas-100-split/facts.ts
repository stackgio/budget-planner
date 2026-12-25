import {fact} from '../../story/lib/meta';

/** Allocation: the creator's own split, from the locked script. */
export const ETFS = [
	{ticker: 'VOO', amount: fact(60, 'personal', 'locked script'), segs: 6, role: 'Large U.S. companies'},
	{ticker: 'SCHD', amount: fact(20, 'personal', 'locked script'), segs: 2, role: 'Dividends'},
	{ticker: 'QQQM', amount: fact(20, 'personal', 'locked script'), segs: 2, role: 'More tech exposure'},
] as const;
export const GIFT = fact(100, 'personal', 'locked script').value;

/** Hypothetical: zero opening balance, 240 month-end deposits. No taxes, fees or inflation. Unrelated to the ETF split. */
export const MONTHLY = fact(100, 'hypothetical', 'locked script').value;
export const RATE = fact(0.08, 'hypothetical', 'locked script: nominal annual, compounded monthly').value;
export const MONTHS = 240;
const r = RATE / 12;
export const balance = (m: number) => (MONTHLY * ((1 + r) ** m - 1)) / r;
export const contributed = (m: number) => MONTHLY * m;
export const growth = (m: number) => balance(m) - contributed(m);

export const FINAL = balance(MONTHS);
/** Share of the final balance that is the viewer's own money (unrounded, sizes the bar). */
export const OWN_SHARE = contributed(MONTHS) / FINAL;
/** Rounded for the screen, exactly as narrated. */
const k = (v: number) => `$${(Math.round(v / 1000) * 1000).toLocaleString('en-US')}`;
export const SHOWN = {total: `≈${k(FINAL)}`, own: k(contributed(MONTHS)), growth: `≈${k(growth(MONTHS))}`};
