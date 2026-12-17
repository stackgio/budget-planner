import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CinematicBg} from '../../../story/components/Backgrounds';
import {Camera} from '../../../story/components/Camera';
import {Sfx} from '../../../story/components/Chrome';
import {KineticText} from '../../../story/components/KineticText';
import {StoryGraph} from '../../../story/components/StoryGraph';
import {useCues} from '../../../story/lib/cues';
import {E, mix, prog, sp} from '../../../story/lib/motion';
import {cinematic as P, story} from '../../../story/theme';
import {FACTS, FUND_PATH, MARKET_PATH, pctLabel, usd} from '../facts';

const BASE = 7000; // graph floor ($7K); values are plotted relative to it
const TOP_V = 12000;

/**
 * MONTH — "Now repeat that up and down for a month. The market ends at $9,753. Your fund, $7,965."
 * Viewer sees: the market line wobbles flat, the 3x line saws downward.
 */
export const MonthScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cue} = useCues();
	const tRepeat = cue('L14', 'repeat');
	const tEndM = cue('L15', 'ends');
	const tMarket = cue('L15', '9,753');
	const tFund = cue('L16', '7,965');

	const draw = prog(frame, tRepeat, Math.max(20, tEndM - tRepeat), E.inOut);
	const mIn = sp(frame, fps, tMarket - 4, 'heavy');
	const fIn = sp(frame, fps, tFund - 4, 'heavy');
	const mV = prog(frame, tMarket - 4, 16, E.out);
	const fV = prog(frame, tFund - 4, 18, E.out);
	const rel = (a: number[]) => a.map((v) => v - BASE);

	return (
		<AbsoluteFill style={{fontFamily: story.font}}>
			<CinematicBg lightX={540} lightY={760} />
			<Camera
				keys={[
					{at: 0, zoom: 1},
					{at: tFund - 6, zoom: 1},
					{at: tFund + 20, zoom: 1.05, x: 560, y: 1000},
				]}
			>
				<div style={{position: 'absolute', left: story.safe.left, top: story.safe.top + 30, fontSize: 30, fontWeight: 900, letterSpacing: 4, color: P.muted}}>
					EXAMPLE · {FACTS.days.value} TRADING DAYS
				</div>
				<div style={{position: 'absolute', left: story.safe.left, top: 240, right: story.safe.left}}>
					<KineticText text={`UP ${FACTS.move.value}%. DOWN ${FACTS.move.value}%. REPEAT.`} at={-10} mode="none" fontSize={64} color={P.ink} colors={{'REPEAT.': P.accent}} />
				</div>

				<StoryGraph
					w={1080 - story.safe.left - 40}
					h={640}
					style={{left: story.safe.left - 20, top: 350}}
					palette={P}
					progress={draw}
					yMax={TOP_V - BASE}
					pad={{l: 120, r: 30, t: 20, b: 60}}
					yLabels={[
						{v: 8000 - BASE, text: '$8K'},
						{v: 10000 - BASE, text: '$10K'},
						{v: 12000 - BASE, text: '$12K'},
					]}
					xLabels={[
						{at: 0, text: 'DAY 0'},
						{at: 1, text: `DAY ${FACTS.days.value}`},
					]}
					series={[
						{id: 'market', values: rel(MARKET_PATH), color: P.ink, width: 6},
						{id: 'fund', values: rel(FUND_PATH), color: P.danger, width: 7},
					]}
				/>

				{/* end values, landing on the words */}
				<div style={{position: 'absolute', left: story.safe.left, top: 1060, display: 'flex', gap: 36}}>
					<div style={{width: 420, opacity: Math.min(1, mIn * 1.5), transform: `translateY(${(1 - mIn) * 30}px)`}}>
						<div style={{fontSize: 30, fontWeight: 900, letterSpacing: 4, color: P.muted}}>MARKET</div>
						<div style={{fontSize: 96, fontWeight: 900, color: P.ink, fontVariantNumeric: 'tabular-nums', lineHeight: 1.08}}>{usd(mix(FACTS.start.value, FACTS.endMarket.value, mV))}</div>
						<div style={{fontSize: 40, fontWeight: 900, color: P.body}}>{pctLabel(FACTS.endMarketPct.value)}</div>
					</div>
					<div style={{width: 440, opacity: Math.min(1, fIn * 1.5), transform: `translateY(${(1 - fIn) * 30}px)`}}>
						<div style={{display: 'flex', gap: 12, alignItems: 'center'}}>
							<div style={{background: P.danger, color: '#111', fontSize: 28, fontWeight: 900, padding: '2px 12px', borderRadius: 10}}>3x</div>
							<div style={{fontSize: 30, fontWeight: 900, letterSpacing: 4, color: P.muted}}>FUND</div>
						</div>
						<div style={{fontSize: 96, fontWeight: 900, color: P.danger, fontVariantNumeric: 'tabular-nums', lineHeight: 1.08}}>{usd(mix(FACTS.start.value, FACTS.endFund.value, fV))}</div>
						<div style={{fontSize: 40, fontWeight: 900, color: P.danger}}>{pctLabel(FACTS.endFundPct.value)}</div>
					</div>
				</div>
			</Camera>
			<Sfx at={tRepeat} name="whoosh-soft" volume={0.3} />
			<Sfx at={tMarket - 4} name="tick" volume={0.35} />
			<Sfx at={tFund - 4} name="thud" volume={0.45} />
		</AbsoluteFill>
	);
};
