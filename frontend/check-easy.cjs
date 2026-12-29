// node frontend/check-easy.cjs path/to/jesc101.pdf
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(15000);
  const base=process.env.LUMA_PUBLIC_URL||'https://example.test/studio/';
  let file=process.argv.slice(2).find(s=>s!=='--ocr');
  await p.route('**/*',r=>{
   const url=r.request().url();
   if(!url.startsWith(base)||r.request().method()!=='GET')return r.abort();
   if(process.env.LUMA_PUBLIC_URL)return r.continue();
   const f=path.join(__dirname,'public/studio',url.slice(base.length).split('?')[0]||'index.html');
   return fs.existsSync(f)?r.fulfill({path:f}):r.abort()
  });
  await p.goto(base+'?easy=31');
  await p.evaluate(()=>{choosePath(1);nav('book')});
  const waitScan=n=>p.waitForFunction(n=>!scanning&&pageNum===n&&currentPage?.blocks.length,n);
  await p.setInputFiles('#file',file);
  await waitScan(1);
  await p.click('#explain');
  const card=p.locator('#response .easyLesson');
  await card.waitFor();
  const cleaned=await p.evaluate(()=>easyCards.prepare(currentPage.blocks).rows.map(r=>r.text));
  assert.match(cleaned[0],/CHAPTER 1 Chemical Reactions and Equations/i);
  assert.match(cleaned[1],/^Consider/);
  assert.doesNotMatch(cleaned.join(' '),/\bn milk/);
  assert.equal(await card.locator('details[open]').count(),0);
  assert.match(await card.innerText(),/Book quote/);
  assert.doesNotMatch(await card.innerText(),/Facts are|C onsider|CHAPTER 1/);
  assert.match(await card.innerText(),/chemical reaction/i);
  assert.equal(await card.locator('.easyFlow svg').count(),3);
  assert.equal(await card.locator('.easyExamples>div').count(),4);
  if(process.env.LUMA_EASY_SHOT)await card.screenshot({path:process.env.LUMA_EASY_SHOT});
  const options=card.locator('.easyCheck button');
  await options.last().click();assert.match(await card.innerText(),/Try again/);
  await options.first().click();assert.match(await card.innerText(),/Well done/);
  await card.getByText('Play',{exact:true}).click();
  await p.waitForSelector('#player[open] .sceneBadge');
  assert.match(await p.innerText('#player .sceneBadge'),/Page 1\/16/);
  await p.evaluate(()=>$('player').close());
  await card.getByText('Sign & read answer',{exact:true}).click();
  await p.waitForSelector('#player[open] .follow10');
  await p.evaluate(()=>$('player').close());
  for(const language of [1,2,3,0]){
   await p.selectOption('#language',String(language));
   await waitScan(1);await card.waitFor();
   const idea=await card.locator('.easyIdea').innerText();
   assert(idea.split(/\s+/).length<=12);
   assert.match(idea,[/reaction/,/[अ-ह]/,/[ಕ-ಹ]/,/[அ-ஹ]/][language]);
   await p.evaluate(()=>{window.listenChapter=lines=>window.testSpeech=lines});
   await card.locator('button').nth(1).click();
   assert.equal(await p.evaluate(()=>window.testSpeech[0]),idea)
  }
  if(!process.env.LUMA_PUBLIC_URL){
   const generated=await p.evaluate(async()=>{
    window.schoolStatus12=Promise.resolve({primary:'gemini'});
    const saved=window.fetch;let sent;
    const data={big_idea:'Iron can turn into rust.',examples:['A nail','A gate','A bike'],
     visual:['Iron','Water','Rust'],keywords:[{term:'Iron',definition:'A metal.'},{term:'Rust',definition:'A new material.'}],
     quiz:{question:'Is iron a metal?',options:['Yes','No'],correct_index:0,hint:'Look again.'}};
    window.fetch=async(url,opts)=>{sent=JSON.parse(opts.body);return Response.json({provider:'gemini',card:data})};
    await respond('text','response');
    const provider=$('response').firstElementChild.dataset.provider;
    window.fetch=async()=>new Response('',{status:429});
    await respond('text','response');
    let finish;
    window.fetch=()=>new Promise(resolve=>{finish=resolve});
    const pending=respond('text','response');
    await Promise.resolve();
    $('response').querySelector('.easyCheck button').click();
    finish(Response.json({provider:'gemini',card:data}));
    await pending;
    window.fetch=saved;window.schoolStatus12=null;
    return [provider,sent.question,$('response').firstElementChild.dataset.provider]
   });
   assert.deepEqual(generated,['Gemini','Explain Chemical reaction using familiar everyday examples.','Fallback'])
  }
  await p.click('#later');await waitScan(2);await card.waitFor();
  assert.match(await card.innerText(),/Page 2 of 16/);
  assert.deepEqual(errors,[]);
  console.log('PASS jesc101 page 1, OCR cleanup, quiz, Play, ISL, localized speech text, page 2 sync');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
