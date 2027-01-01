import React from 'react';
import {AmazonLogo, AppleLogo, type Icon} from '@phosphor-icons/react';
import {E, kf} from '../../../story/lib/motion';
import {FACTS} from '../facts';
import {At, C, FundCard, Glass, Pill, Ring, S, T, useT} from '../kit';

/** Four flat squares. */
const MicrosoftMark: Icon = React.forwardRef<SVGSVGElement, {size?: number | string; color?: string}>(({size = 100, color}, ref) => <svg ref={ref} width={size} height={size} viewBox="0 0 100 100" fill={color}><path d="M10 10H47V47H10ZM53 10H90V47H53ZM10 53H47V90H10ZM53 53H90V90H53Z" /></svg>) as Icon;

const COLS = 25, GAP = 29;
const DOTS = Array.from({length: FACTS.companies.value}, (_, i) => {
	const x = (i % COLS) - 12, y = Math.floor(i / COLS) - 9.5;
	return {x: 540 + x * GAP, y: 1002 + y * GAP, d: Math.hypot(x, y)};
});
const LINE: [number, number][] = [[162, 1290], [240, 1240], [318, 1262], [400, 1170], [480, 1200], [560, 1080], [640, 1110], [720, 960], [800, 990], [918, 800]];

/** $40 → VOO: slot flips into the card, 500 dots light up, three names step forward. */
export const VooScene: React.FC = () => {
	const {t, c, s, p, pop} = useT();
	const amt = c('L3', '$40');
	const flip = c('L3', 'into') - 0.12;
	const tick = c('L3', 'VOO.');
	const five = c('L4', '500');
	const like = c('L4', 'like') - 0.1;
	const grid = c('L4', 'instantly') - 0.25;
	const names = [
		{n: 'Apple', I: AppleLogo, at: c('L4', 'Apple,')},
		{n: 'Microsoft', I: MicrosoftMark, at: c('L5', 'Microsoft,')},
		{n: 'Amazon', I: AmazonLogo, at: c('L5', 'Amazon.')},
	];
	const rot = -180 * (1 - kf(t, [flip, flip + 0.5], [0, 1], E.back));
	const dim = p(like, 0.35, E.inOut);
	const draw = p(c('L3', 'First,'), 2.9, E.inOut);
	return (
		<>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<defs><linearGradient id="voo-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.g} stopOpacity={0.3} /><stop offset="1" stopColor={C.g} stopOpacity={0} /></linearGradient><clipPath id="voo-c"><rect x={150} y={600} width={780 * draw} height={760} /></clipPath></defs>
				<g clipPath="url(#voo-c)" opacity={1 - 0.62 * p(grid, 0.5)}>
					<path d={`M${LINE.join('L')}L918,1340L162,1340Z`} fill="url(#voo-a)" />
					<path d={`M${LINE.join('L')}`} fill="none" stroke={C.g} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" opacity={0.75} />
				</g>
				{DOTS.map((d, i) => {
					const on = p(grid + d.d * 0.035, 0.3);
					const lit = p(five + d.d * 0.045, 0.28);
					const wave = Math.max(0, 1 - Math.abs(t - five - d.d * 0.045 - 0.12) / 0.16);
					return on > 0 ? <circle key={i} cx={d.x} cy={d.y} r={(5 + 2.5 * lit + 5 * wave) * on} fill={wave > 0.3 ? '#B9F7E0' : lit > 0.4 ? C.g : '#3A4248'} opacity={(0.35 + 0.65 * lit) * (1 - 0.86 * dim)} /> : null;
				})}
				{names.slice(0, 2).map((a, i) => {
					const q = p(names[i + 1].at - 0.05, 0.35);
					const x = 292 + i * 248;
					return q > 0 ? <line key={i} x1={x + 100} y1={990} x2={x + 100 + 48 * q} y2={990} stroke={C.gHi} strokeWidth={5} strokeLinecap="round" /> : null;
				})}
			</svg>
			<FundCard i={0} amountAt={flip + 0.4} tickFrom={tick} tickTo={c('L3', 'VOO.', 0, 'end')} meter="bar" rotY={rot} back={t < amt - 0.03 ? <T size={150} weight={900}>Pick <span style={{color: C.gHi}}>#1</span></T> : <div style={{transform: `scale(${s(amt, 'bouncy') * pop(amt + 0.25, 0.12)})`}}><T size={210} weight={900} color={C.gHi} glow={1}>$40</T></div>} />
			<At y={692} s={s(five, 'bouncy') * pop(c('L4', 'biggest'), 0.05)}><Pill size={42}><span style={{color: C.gHi}}>500</span> Largest U.S. Companies</Pill></At>
			{names.map((a, i) => {
				const k = s(like + 0.05 + i * 0.07, 'snappy');
				const on = p(a.at - 0.03, 0.15);
				return (
					<At key={a.n} x={292 + i * 248} y={1020} s={k * pop(a.at, 0.16)} o={k}>
						<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24}}>
							<Glass w={200} h={200} r={52} green={on > 0.5} glow={on}>
								<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><a.I size={116} weight="fill" color={on > 0.5 ? C.gHi : '#5B646C'} /></div>
							</Glass>
							<T size={40} color={on > 0.5 ? C.ink : C.muted}>{a.n}</T>
						</div>
					</At>
				);
			})}
			<Ring at={tick} y={426} r={620} />
			<S at={amt} n="pop" v={0.4} /><S at={flip} n="card" v={0.45} /><S at={tick} n="thud" v={0.3} />
			<S at={five} n="chime" v={0.22} />
			{names.map((a) => <S key={a.n} at={a.at} n="pop" v={0.35} />)}
		</>
	);
};
