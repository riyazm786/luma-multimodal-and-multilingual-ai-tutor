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
  await p.evaluate(()=>{choosePath(2);window.schoolStatus12=Promise.resolve(null);read7('gecu1',3)});
  const play=p.locator('.chapterpanel').getByRole('button',{name:'Play visual lesson',exact:true});
  const modal=p.locator('#player[open] .cinema6');
  const close=()=>p.evaluate(()=>$('player').close());
  async function check(){
   await play.click();
   await modal.waitFor();
   assert.equal(await modal.locator('.lessonScope').innerText(),'Generated for this class');
   assert.equal(await modal.locator('.sceneBadge').getAttribute('data-type'),'physics_motion');
   assert.equal(await modal.locator('.diagramDot').count(),3);
   await modal.getByRole('button',{name:'Bulb',exact:true}).click();
   assert.match(await modal.locator('.diagramCard').innerText(),/current flows/);
   await modal.getByRole('button',{name:'Close',exact:true}).click()
  }
  await check();await close();
  if(process.argv[2]){
   await p.setInputFiles('#chapterFile',process.argv[2]);
   await p.waitForSelector('.book13 .docRow',{timeout:45000});
   await check();
   await modal.locator('canvas[data-view="both"]').waitFor();
   await close();
   await p.click('.book13 button:text("Next page")');
   await p.waitForSelector('.book13 .docRow',{timeout:45000});
   await check();assert.match(await modal.locator('.sceneBadge').innerText(),/Page 2\//);await close()
  }
  for(const code of ['aemr1','bejm1','ceev1','demm1','fepr1','hees1','iemh1']){
   await p.evaluate(code=>read7(code,1),code);
   await play.click();await modal.waitFor();
   assert.equal(await modal.locator('.lessonScope').innerText(),'Generated for this class');
   assert(await modal.locator('.diagramDot').count()>=2,code);
   await close()
  }
  await p.evaluate(()=>read7('eeev1',3));
  await play.click();await modal.waitFor();
  assert.equal(await modal.locator('.lessonScope').innerText(),'Curated');
  await close();
  await p.evaluate(()=>read7('jesc1',1));
  await play.click();await modal.waitFor();
  assert.equal(await modal.locator('.lessonScope').innerText(),'Curated');
  await close();
  const count=await p.evaluate(async()=>{
   const original=window.playEasyCard;
   let pending,checked=0;
   window.playEasyCard=plan=>{pending=storyboard.play(plan,result=>{
    if(!result.frames.length||!result.frames.every(f=>f.svg_markup&&f.hotspots?.length&&f.text))throw Error(plan.heading);
    checked++
   })};
   const warn=console.warn;console.warn=()=>{};
   try{
    for(const book of syllabusCatalog.books){
     if(book.board!=='NCERT')continue;
     for(const [index,{title}] of book.chapters.entries()){
      visualLessons.play({title,chapter:{chapter_title:title,chapter_index:index,chapter_id:book.code+':'+index,grade:book.grade,subject:book.subject}});
      await pending
     }
    }
   }finally{window.playEasyCard=original;console.warn=warn}
   return checked
  });
  assert(count>0);
  console.log('PASS offline title resolution for',count,'NCERT catalog entries');
  assert.deepEqual(errors,[]);
  console.log('PASS Class 7 Science Ch. 3, circuit hotspots, Class 10 curated override',process.argv[2]?'and PDF pages 1 and 2':'')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
