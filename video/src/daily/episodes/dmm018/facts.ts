// DMM-018 · every on-screen number, with provenance.
import {fact} from '../../../story/lib/meta';

// Bankrate press release, 23 Sep 2024: "Over 2 in 5 U.S. Adults Have at Least One Unused Gift Card, Totaling
// About $27 Billion". YouGov for Bankrate, n = 2,373 U.S. adults (1,010 with unused cards), fieldwork
// 19–21 Aug 2024. Among those with at least one unused gift card, voucher or store credit, the average
// amount per person is $244 (up from $187 in 2023).
export const AVG_UNUSED = fact(244, 'historical', 'Bankrate/YouGov Aug 2024: average unused gift card balance among holders, $244');
export const SHARE_WITH = fact(43, 'historical', 'Bankrate/YouGov Aug 2024: 43% of U.S. adults have at least one unused gift card');
export const SURVEY_YEAR = 2024;

// EXAMPLE only: one grocery run paid with a gift card instead of cash.
export const EXAMPLE_BILL = fact(40, 'hypothetical', 'EXAMPLE grocery bill paid with a gift card');

// Narration: "two hundred forty four dollars" — exact, no rounding.
if (AVG_UNUSED.value !== 244) throw new Error('two hundred forty four dollars');
if (EXAMPLE_BILL.value > AVG_UNUSED.value) throw new Error('example bill must fit inside the average balance');
