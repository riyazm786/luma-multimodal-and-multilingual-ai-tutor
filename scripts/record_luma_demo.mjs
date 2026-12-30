// From the project root, with Playwright Core, Chrome and FFmpeg installed.
// Start Luma on port 8010, then run node scripts/record_luma_demo.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, readdirSync, copyFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(require.resolve('playwright-core', {paths:[root,resolve(root,'../Luma-check-tools')]}));
const url = 'http://127.0.0.1:8010/studio/';
const bin = resolve(root,'../Luma-check-tools/media/imageio_ffmpeg/binaries');
const exe = existsSync(bin) && readdirSync(bin).find(f=>/^ffmpeg.*\.exe$/.test(f));
const ffmpeg = process.env.FFMPEG || (exe ? join(bin,exe) : 'ffmpeg');
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
const p = await browser.newPage({viewport:{width:1280,height:800}});
p.setDefaultTimeout(30000);
const loc = s => typeof s === 'string' ? p.locator(s).first() : s;
const label = (s,name) => p.locator(s).getByText(name,{exact:true}).first();
const fps = 10;
let seconds = 0, encoder;

async function show(target, caption, duration, motion=false) {
  const el = loc(target);
  await el.waitFor({state:'visible'});
  await el.evaluate((e,caption)=>{
    e.scrollIntoView({block:'center',behavior:'instant'});
    const tag = document.createElement('div');
    tag.id = 'tour-caption';
    tag.popover = 'manual';
    tag.textContent = caption;
    tag.style.cssText = 'position:fixed;inset:auto auto 16px 50%;transform:translateX(-50%);margin:0;border:0;border-left:6px solid #56efdc;border-radius:10px;background:#102746;color:white;font:600 23px/1.3 Arial;padding:12px 24px;box-shadow:0 4px 16px #10274644;white-space:nowrap;pointer-events:none';
    document.body.append(tag);
    tag.showPopover();
    e.style.outline='4px solid #00847d';
    e.style.outlineOffset='3px';
  },caption);
  await p.waitForTimeout(350);
  const start = Date.now(), total = duration*fps;
  let n=0;
  while(n<total){
    const frame=await p.screenshot({type:'jpeg',quality:92});
    const end=motion ? Math.min(total,Math.max(n+1,Math.round((Date.now()-start)*fps/1000))) : total;
    for(;n<end;n++) if(!encoder.stdin.write(frame)) await once(encoder.stdin,'drain');
    if(n<total) await p.waitForTimeout(Math.max(0,start+n*1000/fps-Date.now()));
  }
  seconds+=duration;
  console.log(seconds,caption);
  await el.evaluate(e=>{
    document.getElementById('tour-caption').remove();
    e.style.removeProperty('outline');e.style.removeProperty('outline-offset');
  });
}
async function tap(target,...args){
  await show(target,...args);
  await loc(target).click();
}
async function home(){
  await p.locator('[data-tab="home"]:visible').first().click();
}
async function chapter(){
  await tap(label('#school .classgrid','Class 10'),'Choose Class 10',1.5);
  await tap(label('#school .sub5','Science'),'Select Science',1.5);
  await tap('#school .chapters button','Open Chemical reactions and equations',2);
}
async function verify(){
  await p.goto(url);
  await p.click('#startTour');
  const v=p.locator('#media video');
  await v.evaluate(v=>v.play());
  await p.waitForFunction(()=>{
    const video=document.querySelector('#media video'),track=video?.textTracks[0];
    return video?.currentTime>2 && !video.muted && video.volume>0 && video.webkitAudioDecodedByteCount>0 &&
      track?.mode==='showing' && track.activeCues?.length>0 && track.cues.length>0;
  });
  console.log(await v.evaluate(v=>({time:v.currentTime,duration:v.duration,audioBytes:v.webkitAudioDecodedByteCount,captions:v.textTracks[0].cues.length,active:v.textTracks[0].activeCues[0].text,source:v.currentSrc})));
}
async function record(){
  const output=join(mkdtempSync(join(tmpdir(),'luma-tour-')),'guide9.mp4');
  const sample=await browser.newPage();
  await sample.setContent('<main style="font:24px/1.6 Arial;margin:60px"><h1>Rusting of iron</h1><p>An iron nail slowly changes in moist air. Iron reacts with oxygen and water to form rust.</p><p>Look for a reddish-brown coating on the nail. This new material is a sign of a chemical reaction.</p><h2>Think about it</h2><p>How does painting an iron gate help prevent rust?</p></main>');
  const buffer=await sample.pdf({format:'A4'});
  await sample.close();
  await p.goto(url);
  // Retain the timed English narration on re-records. If timings change,
  // update CUES and run scripts/narrate_luma_demo.py after recording.
  const narrated=join(root,'frontend/public/studio/guide9.mp4');
  encoder=spawn(ffmpeg,['-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-i',narrated,'-map','0:v','-map','1:a:0','-c:a','copy','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',output],{stdio:['pipe','ignore','inherit']});
  const done=once(encoder,'close');
  await once(encoder,'spawn');
  await tap('.path.p2','Start with Simplified AI Tutor',2);
  await show('#modeTitle','Explore lessons by class and subject',2);
  await chapter();
  const add=label('.chapterDownloads','Add chapter PDF');
  await show(add,'Add a chapter PDF from your device',2);
  const [picker]=await Promise.all([p.waitForEvent('filechooser'),add.click()]);
  await picker.setFiles({name:'Rusting of iron.pdf',mimeType:'application/pdf',buffer});
  await show('.book13 .docRow','Check the text Luma found on the page',2);
  await tap(label('.chapterpanel','Simplified text'),'Choose Simplified text',2);
  await show('.chapterpanel > .example5','Read the key points at your own pace',2);
  await home();
  await tap('.path.p0','Switch to Deaf Learning',1.5);
  await tap(label('#modeTools','Sign & ask'),'Open Sign & ask',1.5);
  await show('#symbolStrip','Review the camera gestures for Ask, Space and Undo',2);
  await tap('#switch','Try the on-screen alphabet without a camera',1.5);
  await tap(label('#alphabet','A'),'Select a letter to practise fingerspelling',1.5);
  await tap('#erase','Use Undo to correct a letter',1);
  await p.fill('#signed','What is photosynthesis?');
  await tap('#askSign','Check the question and choose Ask Luma',2);
  await label('#signReply','Sign & read answer').waitFor();
  await label('#signReply','Sign & read answer').click();
  await show('#media .follow10','Choose Sign & read answer to follow each word',2,true);
  await p.click('#dismiss');
  await home();
  await tap('.path.p1','Try Down Syndrome Learning',2);
  await chapter();
  await tap(label('.chapterpanel','Play visual lesson'),'Play the visual lesson',2);
  await show('#media .diagramStage','Watch the diagram and photo together',3,true);
  await tap(label('#media','Animation'),'Focus on the animation',1.5,true);
  await tap(label('#media','Both'),'Bring the photo back with Both',1.5,true);
  await tap('#media .diagramDot:visible','Select a dot to pause and explore',1.5);
  await show('#media .diagramCard','Read the explanation or choose Listen',3);
  encoder.stdin.end();
  if((await done)[0]!==0)throw Error('Video encoding failed');
  const check=await browser.newPage();
  await check.goto(pathToFileURL(output).href);
  await check.waitForFunction(t=>{const v=document.querySelector('video');return v?.readyState>=2 && Math.abs(v.duration-t)<0.2},seconds);
  await check.close();
  for(const tree of ['public','build']){
    const folder=join(root,'frontend',tree,'studio');
    if(existsSync(folder))copyFileSync(output,join(folder,'guide9.mp4'));
  }
}
try{
  if(!process.argv.includes('--verify')) await record();
  await verify();
} catch(error){
  console.error(error.message.slice(0,550), (await p.locator('body').innerText()).slice(-500));
  process.exitCode=1;
} finally {
  encoder?.stdin.end();
  await browser.close();
}
