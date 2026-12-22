import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from './components/Captions';
import {Shelf, type TimedCallout} from './components/Shelf';
import type {Episode, Visual} from './lib/schema';
import {ease, timedActions} from './lib/shelf';
import {C, FONT, FPS, H, safe, W, zone} from './lib/theme';
import {captionChunks, cueTime, type BeatWindow, type Timeline} from './lib/timing';
import {Broll, Card, Checklist, Headline, Metaphor, Myth, Split} from './visuals/Cutaways';
import {Mix, POUR} from './visuals/Mix';

export type Props = {
	episode: Episode;
	timeline: Timeline;
	voice: string | null; // path under assets/
	broll: Record<string, number>; // clips that exist under assets/broll/ -> seconds
	beatBroll: Record<string, string>; // beat id -> clip dropped in assets/broll/<episode>/<beat>.mp4
	guides: boolean;
};

type Cut = {v: Visual; win: BeatWindow; start: number; end: number};
type Cutaways = {cuts: Cut[]; callouts: TimedCallout[]; sounds: {file: string; sec: number; volume: number}[]};

const plan = ({episode: ep, timeline: tl, beatBroll}: Props): Cutaways => {
	const cuts: Cut[] = [];
	const callouts: TimedCallout[] = [];
	const sounds: Cutaways['sounds'] = [];
	ep.beats.forEach((b, i) => {
		const win = tl.beats[i];
		const visuals: Visual[] = beatBroll[b.id] ? [{kind: 'broll', file: beatBroll[b.id], caption: ''}] : b.visuals;
		const starts = visuals.map((v) => cueTime(win, v.at));
		visuals.forEach((v, j) => cuts.push({v, win, start: starts[j], end: starts[j + 1] ?? win.end}));
		b.callouts.forEach((c, j) => {
			const sec = cueTime(win, c.at);
			const next = b.callouts[j + 1] ? cueTime(win, b.callouts[j + 1].at) : win.end;
			callouts.push({text: c.text, bucket: c.bucket, sec, end: Math.max(sec + 0.6, Math.min(next, win.end))});
			if (ep.sfx === 'full') sounds.push({file: 'pop', sec, volume: 0.4});
		});
		visuals.forEach((v, j) => {
			if (v.kind === 'mix') v.pours.forEach((p) => sounds.push({file: 'pour', sec: cueTime(win, p.at, starts[j]) + POUR.flow, volume: 0.45}));
			if (v.kind === 'mix' && v.reaction === 'fizz') sounds.push({file: 'fizz', sec: cueTime(win, v.pours[v.pours.length - 1].at, starts[j]) + POUR.stop - 0.2, volume: 0.35});
			if (ep.sfx === 'full' && v.kind === 'myth') sounds.push({file: 'strike', sec: cueTime(win, v.strikeAt, starts[j] + 0.8), volume: 0.45});
			if (ep.sfx === 'full' && v.kind !== 'mix' && starts[j] > 0.2) sounds.push({file: 'whoosh', sec: starts[j] - 0.1, volume: 0.35});
		});
	});
	sounds.push({file: 'ding', sec: tl.beats[tl.beats.length - 1].start, volume: 0.45});
	return {cuts, callouts, sounds: ep.sfx === 'off' ? [] : sounds};
};

const Stage: React.FC<{cut: Cut; props: Props}> = ({cut, props}) => {
	const sec = useCurrentFrame() / FPS;
	const {v, win, start, end} = cut;
	const {buckets} = props.episode;
	const last = win === props.timeline.beats[props.timeline.beats.length - 1] && end >= win.end;
	const out = last ? 1 : ease((end - sec) / 0.14);
	const at = (c: string | number | undefined, fallback: number) => cueTime(win, c, fallback);
	const body = () => {
		switch (v.kind) {
			case 'headline':
				return <Headline v={v} start={start} still={start === 0} />;
			case 'card':
				return <Card v={v} start={start} />;
			case 'myth':
				return <Myth v={v} start={start} strikeSec={at(v.strikeAt, start + 0.8)} truthSec={at(v.truthAt, start + 1.4)} />;
			case 'metaphor':
				return <Metaphor v={v} start={start} rightSec={at(v.rightAt, start + 0.7)} />;
			case 'checklist':
				return <Checklist v={v} start={start} itemSecs={v.items.map((it, i) => at(it.at, start + 0.5 + i * 0.6))} />;
			case 'mix':
				return <Mix v={v} start={start} buckets={buckets} pours={v.pours.map((p, i) => ({...p, sec: at(p.at, start + 0.2 + i * 1.6)}))} />;
			case 'split':
				return <Split v={v} start={start} buckets={buckets} steps={v.steps.map((s) => ({sec: at(s.at, start), percent: s.percent}))} />;
			case 'broll':
				return props.broll[v.file] ? <Broll file={v.file} duration={props.broll[v.file]} start={start} /> : <Headline v={{text: v.caption}} start={start} />;
		}
	};
	return <div style={{position: 'absolute', ...zone.stage, opacity: out, transform: `scale(${0.96 + 0.04 * out})`}}>{body()}</div>;
};

const Backdrop: React.FC<{brand: string}> = ({brand}) => (
	<AbsoluteFill style={{background: C.bg}}>
		<Img src={staticFile('textures/paper.png')} style={{position: 'absolute', width: W, height: H}} />
		<svg width={W} height={H} style={{position: 'absolute'}}>
			{Array.from({length: 26}, (_, i) => (
				<line key={i} x1={0} x2={W} y1={i * 60} y2={i * 60} stroke={C.line} strokeWidth={1.5} opacity={0.45} />
			))}
			{Array.from({length: 18}, (_, i) => (
				<line key={i} y1={0} y2={1540} x1={i * 60 + 30} x2={i * 60 + 30} stroke={C.line} strokeWidth={1.5} opacity={0.45} />
			))}
			{/* the bench fills the area the app covers with its own buttons and caption */}
			<rect y={1540} width={W} height={H - 1540} fill={C.bench} />
			<rect y={1540} width={W} height={6} fill={C.ink} />
		</svg>
		<div style={{position: 'absolute', top: 1576, width: W, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 32, color: C.muted}}>{brand}</div>
	</AbsoluteFill>
);

const Guides: React.FC = () => (
	<AbsoluteFill>
		<div style={{position: 'absolute', left: safe.left, top: safe.top, width: safe.right - safe.left, height: safe.bottom - safe.top, outline: '3px dashed #d0f'}} />
		<div style={{position: 'absolute', right: 0, top: 960, width: 130, height: 640, background: 'rgba(221,0,255,.18)'}} />
		<div style={{position: 'absolute', left: 0, top: safe.bottom, width: W, bottom: 0, background: 'rgba(221,0,255,.18)'}} />
	</AbsoluteFill>
);

export const BucketVideo: React.FC<Props> = (props) => {
	const {episode: ep, timeline: tl} = props;
	const sec = useCurrentFrame() / FPS;
	const {cuts, callouts, sounds} = React.useMemo(() => plan(props), [props]);
	const actions = React.useMemo(() => timedActions(ep, tl), [ep, tl]);
	const chunks = React.useMemo(() => captionChunks(tl), [tl]);
	return (
		<AbsoluteFill>
			<Backdrop brand={ep.brand} />
			<div style={{position: 'absolute', top: zone.title, width: W, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 36, letterSpacing: -0.6, color: C.ink}}>
				{ep.chip}
				<div style={{margin: '14px auto 0', width: 420, height: 8, borderRadius: 4, background: C.line, overflow: 'hidden'}}>
					<div style={{width: `${(100 * sec) / tl.durationSec}%`, height: '100%', background: C.accent}} />
				</div>
			</div>
			{cuts
				.filter((c) => sec >= c.start && sec < c.end)
				.map((c) => (
					<Stage key={`${c.win.id}-${c.start}`} cut={c} props={props} />
				))}
			<Shelf ep={ep} actions={actions} callouts={callouts} />
			<Captions chunks={chunks} />
			<div style={{position: 'absolute', top: zone.disclaimer, left: 100, width: W - 200, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 24, lineHeight: 1.25, textWrap: 'balance', color: C.muted}}>{ep.disclaimer}</div>
			{props.voice && <Audio src={staticFile(props.voice)} />}
			{sounds.map((s, i) => (
				<Sequence key={i} from={Math.max(0, Math.round(s.sec * FPS))} layout="none">
					<Audio src={staticFile(`sfx/${s.file}.wav`)} volume={s.volume} />
				</Sequence>
			))}
			{props.guides && <Guides />}
		</AbsoluteFill>
	);
};
