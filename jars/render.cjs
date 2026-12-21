// Render a jars page to a 1080x1920 30fps MP4 with the voiceover + SFX.
// usage: node render.cjs projects/<slug> [--stills 2,6,20] [--fps 30]
const {chromium} = require('playwright');
const {spawn, execFileSync} = require('child_process');
const path = require('path'), fs = require('fs'), os = require('os');
const proj = path.resolve(process.argv[2]);
const arg = k => process.argv.includes(k) ? process.argv[process.argv.indexOf(k)+1] : null;
const FPS = +(arg('--fps') || 30), SFX = path.resolve(__dirname, '../video/public/sfx');
const stills = arg('--stills');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({viewport:{width:1080,height:1920}, deviceScaleFactor:1});
  p.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
  await p.goto('file://' + path.join(proj, 'jars.html') + '?frames');
  await p.waitForFunction(() => window.ready === true);
  await p.waitForTimeout(800);
  const T = await p.evaluate(() => window.T), cues = await p.evaluate(() => window.CUES);
  const stage = p.locator('#stage');
  if (stills) {   // quick look: PNGs at the given seconds, no video
    for (const t of stills.split(',').map(Number)) {
      await p.evaluate(t => window.render(t), t);
      await stage.screenshot({path: path.join(proj, `still_${t}.png`)});
    }
    await b.close(); console.log('stills done'); return;
  }
  // frames are a pure function of time, so render slices in parallel pages and join them
  const frames = Math.round(T.end * FPS), W = +(arg('--workers') || Math.max(1, Math.min(4, os.cpus().length)));
  const silent = path.join(proj, 'jars.silent.mp4'), parts = [];
  await Promise.all([...Array(W).keys()].map(async k => {
    const from = Math.floor(frames * k / W), to = Math.floor(frames * (k + 1) / W), part = path.join(proj, `part_${k}.mp4`); parts[k] = part;
    const bw = await chromium.launch(), pg = await bw.newPage({viewport:{width:1080,height:1920}, deviceScaleFactor:1});
    await pg.goto('file://' + path.join(proj, 'jars.html') + '?frames');
    await pg.waitForFunction(() => window.ready === true);
    const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-',
      '-vf','scale=in_range=full:out_range=tv,format=yuv420p','-c:v','libx264','-crf','17','-preset','medium','-threads','1', part], {stdio:['pipe','inherit','inherit']});
    const done = new Promise((r, j) => ff.on('close', x => x ? j(new Error('ffmpeg ' + x)) : r()));
    for (let f = from; f < to; f++) {
      await pg.evaluate(t => window.render(t), f / FPS);
      const buf = await pg.screenshot({type:'jpeg', quality:97});
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await done; await bw.close(); console.log(`slice ${k + 1}/${W} done`);
  }));
  const list = path.join(proj, 'parts.txt'); fs.writeFileSync(list, parts.map(x => `file '${x}'`).join('\n'));
  execFileSync('ffmpeg', ['-y','-loglevel','error','-f','concat','-safe','0','-i',list,'-c','copy','-movflags','+faststart',silent]);
  [...parts, list].forEach(x => fs.unlinkSync(x));
  await p.evaluate(t => window.render(t), T.end - 0.1); await stage.screenshot({path: path.join(proj, 'final.png')});
  await b.close();

  // sound: voice + the cue list the page worked out from its own animation
  const D = JSON.parse(fs.readFileSync(path.join(proj, 'timeline.json')));
  const voice = D.file;
  const out = path.join(proj, 'jars.mp4');
  const args = ['-y','-loglevel','error','-i',silent,'-i',path.join(proj, voice)];
  const own = path.join(__dirname, 'sfx');
  cues.forEach(([f]) => args.push('-i', fs.existsSync(`${own}/${f}.wav`) ? `${own}/${f}.wav` : `${SFX}/${f}.wav`));
  const fl = [`[1:a]aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur=${T.end}[v]`];
  cues.forEach(([,t,v],i) => fl.push(`[${i+2}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${v},adelay=${Math.round(t*1000)}|${Math.round(t*1000)}[a${i}]`));
  fl.push(`[v]${cues.map((_,i)=>`[a${i}]`).join('')}amix=inputs=${cues.length+1}:normalize=0:duration=first[aout]`);
  args.push('-filter_complex', fl.join(';'), '-map','0:v','-map','[aout]','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','-t',String(T.end), out);
  execFileSync('ffmpeg', args, {stdio:'inherit'});
  fs.unlinkSync(silent);
  console.log('wrote', out);
})();
