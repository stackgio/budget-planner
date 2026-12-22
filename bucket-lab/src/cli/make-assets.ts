// Synthesises the sound kit and paper texture. All original, so there's nothing to license.
// Swap any file for your own recording: same name, WAV, under assets/sfx/.
import {execFileSync} from 'node:child_process';
import {mkdirSync, writeFileSync} from 'node:fs';
import {p} from './shared';

const SR = 44100;
let seed = 7;
const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const make = (sec: number, f: (t: number, i: number) => number) => Float64Array.from({length: Math.round(sec * SR)}, (_, i) => f(i / SR, i));

const save = (name: string, x: Float64Array, peakDb = -9) => {
	const peak = x.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-9);
	const g = 10 ** (peakDb / 20) / peak;
	const edge = Math.round(SR * 0.006);
	const buf = Buffer.alloc(44 + x.length * 2);
	buf.write('RIFF', 0);
	buf.writeUInt32LE(36 + x.length * 2, 4);
	buf.write('WAVEfmt ', 8);
	buf.writeUInt32LE(16, 16);
	buf.writeUInt16LE(1, 20);
	buf.writeUInt16LE(1, 22);
	buf.writeUInt32LE(SR, 24);
	buf.writeUInt32LE(SR * 2, 28);
	buf.writeUInt16LE(2, 32);
	buf.writeUInt16LE(16, 34);
	buf.write('data', 36);
	buf.writeUInt32LE(x.length * 2, 40);
	x.forEach((v, i) => buf.writeInt16LE(Math.round(v * g * Math.min(1, i / edge, (x.length - 1 - i) / edge) * 32767), 44 + i * 2));
	writeFileSync(p('assets/sfx', `${name}.wav`), buf);
};
/** Band of noise whose centre can move. */
const band = (sec: number, centre: (t: number) => number, amp: (t: number) => number) => {
	let lo = 0;
	let bp = 0;
	return make(sec, (t) => {
		const f = 2 * Math.sin((Math.PI * centre(t)) / SR);
		lo += f * bp;
		bp += f * (noise() - lo - 0.5 * bp);
		return bp * amp(t);
	});
};

mkdirSync(p('assets/sfx'), {recursive: true});
mkdirSync(p('assets/textures'), {recursive: true});

save('pop', make(0.12, (t) => Math.sin(2 * Math.PI * (420 * t + 1400 * t * t)) * Math.exp(-t * 38)), -12);
save('whoosh', band(0.38, (t) => 500 + 2600 * Math.sin((Math.PI * t) / 0.38), (t) => Math.sin((Math.PI * t) / 0.38) ** 2), -14);
save('strike', band(0.26, (t) => 2200 + 3000 * t, (t) => Math.min(1, t * 40) * Math.exp(-t * 9)), -13);
save('ding', make(1.1, (t) => [1, 2.76, 5.4].reduce((s, h, i) => s + (Math.sin(2 * Math.PI * 880 * h * t) * Math.exp(-t * (4 + i * 5))) / (1 + i * 2.2), 0)), -12);
// Pour: soft water hiss plus a string of little rising "glug" bubbles as the vessel fills.
const hiss = band(1.05, (t) => 900 + 700 * t, (t) => Math.min(1, t * 9) * Math.min(1, (1.05 - t) * 6) * 0.35);
for (let k = 0; k < 19; k++) {
	const at = Math.round((0.05 + k * 0.05 + (noise() + 1) * 0.012) * SR);
	const f0 = 300 + k * 21 + noise() * 70;
	for (let i = 0; i < SR * 0.07 && at + i < hiss.length; i++) {
		const t = i / SR;
		hiss[at + i] += Math.sin(2 * Math.PI * (f0 * t + 2200 * t * t)) * Math.sin((Math.PI * t) / 0.07) * 0.5;
	}
}
save('pour', hiss, -13);
save('fizz', band(1.4, () => 6200, (t) => (Math.min(1, t * 6) * Math.exp(-t * 2) * (0.5 + 0.5 * Math.abs(noise())))), -17);

execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'color=c=0xF5F0E6:s=540x960,format=yuv444p,noise=c0s=7:c0f=u:all_seed=7,scale=1080:1920', '-frames:v', '1', p('assets/textures/paper.png')]);
console.log('✓ assets/sfx/*.wav and assets/textures/paper.png');
