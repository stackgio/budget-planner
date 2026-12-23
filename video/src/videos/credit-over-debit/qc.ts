type F = (line: string, word?: string, offsetSec?: number) => number;
export const qcBeats = (f: F): [string, number][] => [
	['hook_hit', 17], ['hook_icons', f('L1', 'everything.', 0.3)],
	['fraud_alert', f('L3', '$800', 0.5)], ['fraud_zero', f('L3', 'gone', 0.5)], ['fraud_wait', f('L3', 'bank.', 0.2)], ['fraud_safe', f('L4', 'yours.', 0.3)],
	['cash_receipt', f('L6', 'groceries,', 0.3)], ['cash_eq', f('L6', 'hands', 0.1)], ['cash_360', f('L6', '$360', 0.7)], ['cash_free', f('L7', 'money.', 0.3)],
	['score_up', f('L9', 'score,', 0.6)], ['score_saved', f('L9', 'house', 0.5)], ['score_debit', f('L10', 'that.', 0.1)],
	['buy_gone', f('L12', 'up?', 0.25)], ['buy_stamp', f('L13', 'it.', 0.35)], ['buy_cover', f('L14', 'broken.', 0.3)],
	['dep_hold', f('L16', 'deposits.', 0.1)], ['dep_ice', f('L17', 'frozen.', 0.3)], ['dep_safe', f('L18', 'limit.', 0.3)],
	['rule_equal', f('L19', 'debit', 0.4)], ['rule_checks', f('L20', 'month,', 0.2)], ['rule_scale', f('L20', 'interest', 0.4)], ['rule_final', f('L21', 'budget.', 0.4)],
	['cta_banks', f('L22', 'win', 0.2)], ['cta_follow', f('L22', 'follow.', 0.4)],
];
