// Render a battle page to a 1080x1920 30fps MP4 with sound effects.
// usage: node render.cjs <page.html> <out.mp4> [--png final.png]
const {chromium} = require('playwright');
const {spawn, execFileSync} = require('child_process');
const path = require('path'), fs = require('fs');
const [,, page_, out] = process.argv;
const pngOut = process.argv.includes('--png') ? process.argv[process.argv.indexOf('--png')+1] : null;
const FPS = 30, SFX = path.resolve(__dirname, '../video/public/sfx');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({viewport:{width:1080,height:1920}, deviceScaleFactor:1});
  await p.goto('file://' + path.resolve(page_) + '?frames');
  await p.waitForFunction(() => window.ready === true);
  await p.waitForTimeout(800);
  const T = await p.evaluate(() => window.T);
  const frames = Math.round(T.end * FPS);
  const silent = out.replace(/\.mp4$/, '.silent.mp4');
  const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','png','-i','-',
    '-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','medium','-movflags','+faststart', silent], {stdio:['pipe','inherit','inherit']});
  const stage = p.locator('#stage');
  for (let f = 0; f < frames; f++) {
    await p.evaluate(t => window.render(t), f / FPS);
    const buf = await stage.screenshot({type:'png'});
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) process.stdout.write(`frame ${f}/${frames}\n`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  if (pngOut) { await p.evaluate(t => window.render(t), T.end); await stage.screenshot({path: pngOut}); }
  await b.close();

  // sound design: [file, time, volume]
  const cues = [['whoosh',0.2,.5],['whoosh',0.8,.5],['pop',0.6,.6],['card',1.4,.5],['card',2.0,.5],['card',2.5,.5],['whoosh-soft',T.race0,.4]];
  for (let i = 1; i <= 10; i++) cues.push(['tick', T.race0 + (T.race1-T.race0)*i/10, .35]);
  cues.push(['stamp',T.reveal,.8],['chime',T.reveal+.05,.6],['cash',T.reveal+1.6,.7],['pop',T.stats,.5],['pop',T.stats+.45,.5]);
  const args = ['-y','-loglevel','error','-i',silent,'-f','lavfi','-t',String(T.end),'-i','anullsrc=r=48000:cl=stereo'];
  cues.forEach(([f]) => args.push('-i', `${SFX}/${f}.wav`));
  const fl = cues.map(([,t,v],i) => `[${i+2}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${v},adelay=${Math.round(t*1000)}|${Math.round(t*1000)}[a${i}]`);
  fl.push(`[1:a]${cues.map((_,i)=>`[a${i}]`).join('')}amix=inputs=${cues.length+1}:normalize=0:duration=first[aout]`);
  args.push('-filter_complex', fl.join(';'), '-map','0:v','-map','[aout]','-c:v','copy','-c:a','aac','-b:a','192k','-shortest', out);
  execFileSync('ffmpeg', args, {stdio:'inherit'});
  fs.unlinkSync(silent);
  console.log('wrote', out);
})();
