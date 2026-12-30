const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const base=process.env.LUMA_PUBLIC_URL||'https://example.test/studio/';
  await p.route('**/*',r=>{
   const url=r.request().url();
   if(!url.startsWith(base)||r.request().method()!=='GET')return r.abort();
   if(process.env.LUMA_PUBLIC_URL)return r.continue();
   const file=path.join(__dirname,'public/studio',url.slice(base.length).split('?')[0]||'index.html');
   return fs.existsSync(file)?r.fulfill({path:file}):r.abort()
  });
  await p.goto(base);
  p.setDefaultTimeout(7000);
  await p.evaluate(()=>{
   choosePath(0);
   window.schoolStatus12=Promise.resolve(null);
   window.playChapterText('Cell','An animal cell has a nucleus.',{chapter_title:'Animal cell',chapter_id:'cell',chapter_index:0});
  });
  const modal=p.locator('#player[open] .cinema6'),dots=modal.locator('.diagramDot'),card=modal.locator('.diagramCard');
  const click=name=>modal.locator(':scope > .links').getByRole('button',{name,exact:true}).click();
  await dots.first().waitFor();
  assert.equal(await dots.count(),3);
  const nucleus=modal.getByRole('button',{name:'Nucleus',exact:true});
  await nucleus.focus();await p.keyboard.press('Enter');
  assert.match(await card.innerText(),/instructions/);
  await card.getByText('Sign',{exact:true}).click();
  await card.locator('.follow10').waitFor();
  await p.keyboard.press('Escape');
  await card.waitFor({state:'hidden'});
  assert(await nucleus.evaluate(n=>document.activeElement===n));
  await click('Next');assert.equal(await dots.count(),3);
  await p.evaluate(()=>$('player').close());
  await p.evaluate(()=>{
   choosePath(2);
   window.listened='';
   window.lumaSpeech=async text=>{window.listened=text;return lumaAudio().createBuffer(1,400,16000)};
   window.playChapterText('Rust','A nail rusts in moist air.',{chapter_title:'Chemical reactions and equations',chapter_id:'rust',chapter_index:0});
  });
  await modal.locator('canvas[data-view="both"]').waitFor();
  const rust=modal.getByRole('button',{name:'Rust layer',exact:true});
  for(const mode of ['Both','Animation','Photo']){
   await click(mode);
   await rust.click();
   assert.equal(await card.getByText('Sign',{exact:true}).count(),0);
   await card.getByText('Listen',{exact:true}).click();
   assert.match(await p.evaluate(()=>window.listened),/rough brown/);
   await card.getByText('Close',{exact:true}).click();
   assert.equal(await modal.locator('canvas').getAttribute('data-view'),mode.toLowerCase())
  }
  await click('Next');await click('Previous');
  await p.evaluate(()=>$('player').close());
  await p.evaluate(()=>window.playChapterText('Fractions','We divide a whole into equal parts.',{chapter_title:'Fractions',chapter_id:'math',chapter_index:0}));
  await modal.locator('canvas').waitFor();
  assert.equal(await modal.locator('.diagramStage').count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS cell keyboard, ISL, dismissal, chemistry views and Listen, unchanged unannotated beat');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
