import {Flag, GlobeHemisphereWest, ShieldCheck} from '@phosphor-icons/react';
import React from 'react';
import {E, mix, prog} from '../../../story/lib/motion';
import {At, Bg, P, Pill, Proof, S, T, useT, VXUS, VYM} from '../kit';

const H = 760;
export const PositionScene: React.FC = () => {
	const {frame, cue, s} = useT();
	const tV = cue('L10') + 2;
	const tWhile = cue('L10', 'while') - 4;
	const tIn = cue('L12', 'both') - 3;
	const tTax = cue('L12', "don't") - 4;
	const intro = s(tV - 6, 'smooth');
	const pan = prog(frame, tV + 4, 20, E.inOut);
	const dock = prog(frame, tWhile, 16, E.inOut);
	const vym = s(tWhile + 5, 'snappy');
	const best = s(cue('L11'), 'bouncy');
	const box = prog(frame, tIn, 24, E.inOut);
	const pill = s(tTax, 'bouncy');
	const up = prog(frame, cue('L11') - 5, 14, E.inOut);
	const W = 770 / 900;
	const y1 = mix(mix(800, 536, dock), 598, up);
	const y2 = mix(1048, 1085, up);
	const sc = mix(mix(1, W, dock), 0.79, up);
	const sc2 = mix(W, 0.79, up);
	const per = 2 * (900 + 1010);
	return (
		<>
			<Bg glowY={800} />
			<At y={345} s={0.8 + 0.2 * intro} o={intro * (1 - dock)}><T size={130}>VXUS</T></At>
			<At y={450} o={s(cue('L10', 'outside') - 3) * (1 - dock)} z={3}><Pill size={46} icon={GlobeHemisphereWest}>OUTSIDE THE U.S.</Pill></At>
			<At y={y1} s={sc * (0.9 + 0.1 * intro)} z={2}>
				<Proof {...VXUS} crop={{x: 0, y: mix(180, 1026, pan), w: 1206, h: H}} w={900} rings={[
					{box: {x: 612, y: 1232, w: 250, h: 82}, p: prog(frame, tV + 26, 12)},
					{box: {x: 736, y: 1698, w: 412, h: 82}, p: prog(frame, tV + 44, 12), color: P.danger},
				]}>
					<div style={{position: 'absolute', right: 26, top: 14, opacity: dock}}><Pill size={33} icon={GlobeHemisphereWest}>VXUS · OUTSIDE U.S.</Pill></div>
				</Proof>
			</At>
			<At y={y2 + (1 - vym) * 700} s={sc2} o={vym * 2} z={3}>
				<Proof {...VYM} crop={{x: 0, y: 872, w: 1206, h: H}} w={900} rings={[
					{box: {x: 612, y: 1076, w: 254, h: 82}, p: prog(frame, tWhile + 26, 12)},
					{box: {x: 720, y: 1542, w: 428, h: 82}, p: prog(frame, cue('L10', 'bigger'), 12)},
				]}>
					<div style={{position: 'absolute', right: 26, top: 14}}><Pill size={33} icon={Flag}>VYM · U.S.</Pill></div>
				</Proof>
			</At>
			{/* the Roth wrapper draws around both holdings */}
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<rect x={92} y={345} width={896} height={980} rx={56} fill="none" stroke={P.accent} strokeWidth={9} strokeDasharray={per} strokeDashoffset={per * (1 - box)} opacity={box > 0 ? 1 : 0} />
			</svg>
			<At y={320} s={best} o={1 - prog(frame, tTax - 5, 6)} z={8}><Pill size={58} solid>BEST PART?</Pill></At>
			<At y={320} s={pill} z={8}><Pill size={41} solid icon={ShieldCheck}>ROTH IRA · TAX-DRAG FREE GROWTH</Pill></At>
			<S at={0} n="whoosh" v={0.4} /><S at={tV + 27} n="tick" /><S at={tV + 45} n="knock" v={0.28} /><S at={tWhile} n="whoosh-soft" /><S at={tWhile + 27} n="tick" /><S at={cue('L10', 'bigger')} n="tick" />
			<S at={cue('L11')} n="pop" /><S at={tIn} n="whoosh-soft" /><S at={tTax} n="lock" v={0.4} />
		</>
	);
};
