import {fact} from '../../story/lib/meta';
const notif = 'creator screenshot: Robinhood dividend notifications';
const vxus = 'creator screenshot: Robinhood VXUS position';
const div = {vxus: 16.66, vym: 3.1};
export const FACTS = {
	divVxus: fact(div.vxus, 'personal', notif),
	divVym: fact(div.vym, 'personal', notif),
	divTotal: fact(Math.round((div.vxus + div.vym) * 100) / 100, 'computed', 'divVxus + divVym; matches $19.76 in the script'),
	vxusReturn: fact(-33.67, 'personal', vxus),
};
export const usd = (v: number) => `${v < 0 ? '-' : ''}$${Math.abs(v).toFixed(2)}`;
