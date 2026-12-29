// Builds us.json: contiguous-U.S. outline (us-atlas, Census data) + 500 seeded points inside it, one per S&P 500 company.
// Run from video/: node src/videos/four-etfs-2027/make_geo.mjs
import {readFileSync, writeFileSync} from 'fs';
import {feature} from 'topojson-client';
const topo = JSON.parse(readFileSync('node_modules/us-atlas/nation-albers-10m.json'));
const g = feature(topo, topo.objects.nation).features[0].geometry;
const rings = g.coordinates.map((p) => p[0]);
const area = (r) => Math.abs(r.reduce((s, [x, y], i) => { const [a, b] = r[(i + 1) % r.length]; return s + x * b - a * y; }, 0) / 2);
const main = rings.sort((a, b) => area(b) - area(a))[0];
const pts = [main[0]];
for (const p of main) { const q = pts[pts.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.2) pts.push(p); }
const inside = (x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [d, e] = pts[j]; if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c; } return c; };
let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const dots = []; let min = 24;
while (dots.length < 500) {
	let ok = false;
	for (let k = 0; k < 4000 && !ok; k++) { const x = rnd() * 975, y = rnd() * 610; if (inside(x, y) && dots.every(([a, b]) => Math.hypot(a - x, b - y) > min)) { dots.push([+x.toFixed(1), +y.toFixed(1)]); ok = true; } }
	if (!ok) min *= 0.94;
}
writeFileSync('src/videos/four-etfs-2027/us.json', JSON.stringify({path: 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join('L') + 'Z', dots}));
console.log(pts.length, 'outline points,', dots.length, 'dots');
