// Simulate an HTTPS host with local assets. No external API keys or calls.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage();
  p.setDefaultTimeout(9000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  let calls=0,primary='gemini',status=200,localLookup=false;
  await p.route('**/*',r=>{
   const {pathname}=new URL(r.request().url());
   if(pathname==='/api/school-status')return r.fulfill({json:{primary,local:primary==='local',chapters:true}});
   if(pathname==='/api/school-help'){
    calls++;
    if(status!==200)return r.fulfill({status,json:{error:{code:status,message:'test error',status:'TEST_ERROR'}}});
    return r.fulfill({json:{provider:primary,cached:true,steps:['Hosted explanation.','Another step.'],labels:['Root','Stem','Leaf']}})
   }
   if(pathname==='/api/school-chapter/jesc104')return r.fulfill({json:{code:'jesc104',grade:10,title:'Test chapter',source:'Fixture only',pages:['First sample.','Second sample.']}});
   if(pathname==='/api/ncert/catalog')return r.fulfill({json:[]});
   if(pathname==='/api/ncert/chapter')localLookup=new URL(r.request().url()).searchParams.get('local_only')==='true';
   if(pathname.startsWith('/api/ncert/')||pathname.startsWith('/api/school-chapter/'))return r.fulfill({status:404,json:{detail:'Local library unavailable'}});
   if(pathname.startsWith('/api/'))return r.fulfill({json:{}});
   const f=path.join(__dirname,'build',pathname.endsWith('/')?pathname+'index.html':pathname);
   if(!fs.existsSync(f))return r.abort();
   return r.fulfill({path:f})
  });
  await p.goto('https://school.example/studio/');
  async function ask(q){
   await p.evaluate(()=>nav('book'));
   await p.fill('#text',q);
   await p.click('#explain');
   await p.waitForFunction(()=>document.querySelector('#response').innerText.length>35);
   return p.innerText('#response')
  }
  assert.match(await ask('Explain pi'),/Cached · Gemini/);
  assert.equal(calls,1);
  status=429;
  const fallback=await ask('Explain pi');
  assert.doesNotMatch(fallback,/429|test error/);
  assert.equal(await p.innerText('#keyNotice'),'AI offline (using curriculum & SVG fallback)');
  assert.match(fallback,/3.14159/);assert.equal(calls,2);
  status=401;
  const unknown=await ask('What is an axolotl?');
  assert.doesNotMatch(unknown,/401/);assert.equal(await p.locator('#keyNotice:visible').count(),1);assert.match(unknown,/Wikipedia/);assert.doesNotMatch(unknown,/START-LOCAL/);
  await p.evaluate(()=>{choosePath(2);read7('jesc1',4)});
  await p.waitForFunction(()=>document.querySelector('.book13')?.innerText.includes('First sample.'));
  await p.click('.book13 button:text("Next page")');
  assert.match(await p.innerText('.book13'),/Second sample/);
  await p.locator('#school .read5 .film6').first().click();
  await p.waitForSelector('.chapter13 canvas');
  await p.click('.chapter13 button:text("Turn model")');
  await p.evaluate(()=>$('player').close());
  await p.goto('http://127.0.0.1:8010/studio/?adult-lab');
  assert.equal(await p.isChecked('#vertex7'),false);
  const before=calls;
  await ask('Water cycle');
  assert.equal(calls,before);
  status=200;
  assert.match(await ask('What is an axolotl?'),/Hosted explanation/);
  assert.equal(await p.locator('#keyNotice').isVisible(),false);
  status=403;
  const failure=await ask('Explain axolotl gills');
  assert.match(failure,/Gemini 403 · test error/);
  assert.doesNotMatch(failure,/No matching prepared lesson/);
  assert.equal(calls,before+2);
  await p.goto('https://school.example/studio/');
  await p.evaluate(()=>{choosePath(2);read7('jesc1',2)});
  for(const [language,pattern] of [[0,/Acids/],[1,/अम्ल/],[2,/ಆಮ್ಲ/],[3,/அமில/]]){
   await p.selectOption('#language',String(language));
   const panel=p.locator('.chapterpanel');
   await p.waitForFunction(()=>document.querySelector('.chapterpanel')?.innerText.includes(studioText('Full text unavailable here. Add your authorized PDF, TXT or JSON.')));
   assert.match(await panel.locator('h3').first().innerText(),pattern);
   const upload=await p.evaluate(()=>studioText('Add chapter PDF'));
   assert.equal(await panel.getByText(upload,{exact:true}).count(),1);
   if(language)assert.doesNotMatch(upload,/Add chapter/);
   assert.equal(await p.evaluate(()=>studioText('Unmapped title')),'Unmapped title');
   await p.fill('#schoolQ','What is an axolotl?');
   await p.press('#schoolQ','Enter');
   await p.waitForFunction(()=>document.querySelector('#schoolReply').innerText.includes('403'));
   assert.match(await p.innerText('#schoolReply'),/test error/);
   if(language)assert.doesNotMatch(await p.innerText('#schoolReply'),/Provider access denied/);
  }
  assert(localLookup);
  await p.setInputFiles('#chapterFile',{name:'chapter.txt',mimeType:'text/plain',buffer:Buffer.from('User supplied chapter text.')});
  await p.waitForFunction(()=>document.querySelector('.book13')?.innerText.includes('User supplied chapter text.'));
  await p.selectOption('#language','0');
  primary='local';status=200;await p.goto('https://school.example/studio/');
  assert.match(await ask('What is an axolotl?'),/Ollama/);
  assert.deepEqual(errors,[]);
  console.log('Hosted routing, 401/403/429 fallback, indexed Class 10 pages and carbon model passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

