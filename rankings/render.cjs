// Render a ranking page to a 1080x1920 30fps MP4 with the voiceover + SFX.
// usage: node render.cjs projects/<slug> [--stills 2,6,20] [--fps 30]
const {chromium} = require('playwright');
const {spawn, execFileSync} = require('child_process');
const path = require('path'), fs = require('fs');
const proj = path.resolve(process.argv[2]);
const arg = k => process.argv.includes(k) ? process.argv[process.argv.indexOf(k)+1] : null;
const FPS = +(arg('--fps') || 30), SFX = path.resolve(__dirname, '../video/public/sfx');
const stills = arg('--stills');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({viewport:{width:1080,height:1920}, deviceScaleFactor:1});
  await p.goto('file://' + path.join(proj, 'ranking.html') + '?frames');
  await p.waitForFunction(() => window.ready === true);
  await p.waitForTimeout(800);
  const T = await p.evaluate(() => window.T);
  const stage = p.locator('#stage');
  if (stills) {   // quick look: PNGs at the given seconds, no video
    for (const t of stills.split(',').map(Number)) {
      await p.evaluate(t => window.render(t), t);
      await stage.screenshot({path: path.join(proj, `still_${t}.png`)});
    }
    await b.close(); console.log('stills done'); return;
  }
  const frames = Math.round(T.end * FPS);
  const silent = path.join(proj, 'ranking.silent.mp4');
  // split the frames into chunks rendered side by side (one page + one encoder each), then join them losslessly
  const JOBS = Math.max(1, Math.min(4, +(arg('--jobs') || require('os').cpus().length)));
  const part = j => path.join(proj, `ranking.part${j}.mp4`);
  await Promise.all([...Array(JOBS).keys()].map(async j => {
    const from = Math.round(frames * j / JOBS), to = Math.round(frames * (j + 1) / JOBS);
    const pg = j === 0 ? p : await b.newPage({viewport:{width:1080,height:1920}, deviceScaleFactor:1});
    if (j) { await pg.goto(p.url()); await pg.waitForFunction(() => window.ready === true); await pg.waitForTimeout(800); }
    const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','png','-i','-',
      '-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','medium', part(j)], {stdio:['pipe','inherit','inherit']});
    const done = new Promise((res, rej) => ff.on('close', c => c ? rej(new Error('ffmpeg exit ' + c)) : res()));
    for (let f = from; f < to; f++) {
      await pg.evaluate(t => window.render(t), f / FPS);
      const buf = await pg.locator('#stage').screenshot({type:'png'});
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await done; process.stdout.write(`chunk ${j + 1}/${JOBS} done\n`);
  }));
  const list = path.join(proj, 'ranking.parts.txt');
  fs.writeFileSync(list, [...Array(JOBS).keys()].map(j => `file '${part(j)}'`).join('\n'));
  execFileSync('ffmpeg', ['-y','-loglevel','error','-f','concat','-safe','0','-i',list,'-c','copy','-movflags','+faststart',silent], {stdio:'inherit'});
  [...Array(JOBS).keys()].forEach(j => fs.unlinkSync(part(j))); fs.unlinkSync(list);
  await p.evaluate(t => window.render(t), T.end - 0.1); await stage.screenshot({path: path.join(proj, 'final.png')});
  await b.close();

  // sound: voice + whoosh on intro, soft whoosh as each item card enters, thud as each chip lands, chime on the S tier
  const D = JSON.parse(fs.readFileSync(path.join(proj, 'timeline.json')));
  const spec = JSON.parse(fs.readFileSync(path.join(proj, 'spec.json')));
  const voice = fs.readdirSync(proj).find(f => /^voice\.(mp3|wav|m4a|aac|flac|ogg)$/.test(f));
  const cues = [['whoosh', 0.05, .45]];
  D.segments.filter(s => s.kind === 'item').forEach(s => cues.push(['whoosh-soft', Math.max(0, s.s - 0.15), .3]));
  D.lands.forEach((t, i) => cues.push(['thud', t + 0.42, .5]));
  spec.items.forEach((it, i) => { if (it.tier.toUpperCase() === 'S') cues.push(['chime', D.lands[i] + 0.45, .45]); });
  const out = path.join(proj, 'ranking.mp4');
  const args = ['-y','-loglevel','error','-i',silent,'-i',path.join(proj, voice)];
  cues.forEach(([f]) => args.push('-i', `${SFX}/${f}.wav`));
  const fl = [`[1:a]aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur=${T.end}[v]`];
  cues.forEach(([,t,v],i) => fl.push(`[${i+2}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${v},adelay=${Math.round(t*1000)}|${Math.round(t*1000)}[a${i}]`));
  fl.push(`[v]${cues.map((_,i)=>`[a${i}]`).join('')}amix=inputs=${cues.length+1}:normalize=0:duration=first[aout]`);
  args.push('-filter_complex', fl.join(';'), '-map','0:v','-map','[aout]','-c:v','copy','-c:a','aac','-b:a','192k','-t',String(T.end), out);
  execFileSync('ffmpeg', args, {stdio:'inherit'});
  fs.unlinkSync(silent);
  console.log('wrote', out);
})();
