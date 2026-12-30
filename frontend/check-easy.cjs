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
  await p.goto(base+'?easy=32');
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
  const options=card.locator('.easyCheck .quizChoices button');
  await options.first().click();assert.match(await card.innerText(),/Try again/);
  await options.nth(1).click();assert.match(await card.innerText(),/Well done/);
  await p.evaluate(()=>{
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
    if(this.canvas.closest('.cinema6')&&img.src?.startsWith('data:image/svg+xml')){
     const c=document.createElement('canvas');c.width=640;c.height=300;
     draw.call(c.getContext('2d'),img,0,0);
     window.sample={svg:decodeURIComponent(img.src),pixels:c.toDataURL()}
    }
    return draw.call(this,img,...args)
   }
  });
  async function artwork(page){
   await p.waitForFunction(()=>window.sample);
   const first=await p.evaluate(()=>window.sample);
   assert.match(first.svg,/@keyframes reveal/);
   await p.waitForFunction(pixels=>window.sample.pixels!==pixels,first.pixels,{timeout:3500});
   assert.match(await p.innerText('#player .sceneBadge'),new RegExp('Page '+page+'/16'));
   await p.evaluate(()=>{window.sample=null});
   return first.svg.split('</style>')[1]
  }
  await card.getByText('Play',{exact:true}).click();
  await p.waitForSelector('#player[open] .sceneBadge');
  assert.match(await p.innerText('#player .sceneBadge'),/Page 1\/16/);
  const rust=await artwork(1);
  assert.match(rust,/M97 134/);
  const film=p.locator('#player .cinema6'),canvas=film.locator('canvas');
  const click=name=>film.getByRole('button',{name,exact:true}).click();
  await film.locator('canvas[data-view="both"]').waitFor();
  await click('Pause');
  const pixels=()=>canvas.evaluate(c=>c.toDataURL());
  const both=await pixels();
  await click('Photo');
  assert.equal(await canvas.getAttribute('data-view'),'photo');
  const photo=await pixels();
  await click('Next');await click('Previous');
  await click('Animation');
  assert.equal(await canvas.getAttribute('data-view'),'animation');
  assert.equal(new Set([both,photo,await pixels()]).size,3);
  await click('Both');
  await p.evaluate(()=>$('player').close());
  // A new local path avoids a successful decode from Chrome's memory cache.
  await p.evaluate(()=>{lessonMedia.rusted_nail.photo_url='./media/missing-nail.jpg'});
  const failed=p.waitForEvent('requestfailed',r=>r.url().endsWith('/media/missing-nail.jpg'));
  await card.getByText('Play',{exact:true}).click();
  await failed;
  await click('Photo');
  await film.locator('canvas[data-view="animation"]').waitFor();
  assert.equal(await film.locator('img').count(),0);
  await p.evaluate(()=>{lessonMedia.rusted_nail.photo_url='./media/rusted_nail.jpg';window.sample=null;$('player').close()});
  console.log('PASS page 1 hybrid views and SVG recovery after image failure');
  assert.equal(await card.locator('.signAnswer').count(),0);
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
    const first=sent;
    currentPage.selected=currentPage.blocks.find(b=>b.text.includes('milk'));
    window.fetch=async(url,opts)=>{sent=JSON.parse(opts.body);return new Response('',{status:429})};
    await respond('text','response');
    let finish;
    window.fetch=()=>new Promise(resolve=>{finish=resolve});
    const pending=respond('text','response');
    await Promise.resolve();
    $('response').querySelector('.easyCheck [data-kind] button').click();
    finish(Response.json({provider:'gemini',card:data}));
    await pending;
    window.fetch=saved;window.schoolStatus12=null;
    return [provider,first.pageIndex,first.activeBlockId,sent.activeBlockId,first.question,$('response').firstElementChild.dataset.provider]
   });
   assert.deepEqual(generated,['Gemini',0,0,5,'Explain Chemical reaction using familiar everyday examples.','Fallback'])
  }
  await p.click('#later');await waitScan(2);await card.waitFor();
  assert.match(await card.innerText(),/Page 2 of 16/);
  assert.match(await card.innerText(),/white magnesium oxide/i);
  await card.getByText('Play',{exact:true}).click();
  const ribbon=await artwork(2);
  assert.match(ribbon,/M85 60/);
  assert.notEqual(rust,ribbon);
  await p.evaluate(()=>$('player').close());
  console.log('PASS distinct animated SVG pixels on pages 1 and 2');
  assert.match(await card.innerText(),/2Mg \+ O₂ → 2MgO/);
  assert.equal(await card.locator('.easyFlow svg').count(),3);
  assert.equal(await card.getAttribute('data-page-index'),'1');
  const heading=await p.locator('#docBlocks [data-type=heading]').first().innerText();
  assert.equal(heading.match(/Activity 1\.2/g)?.length,1);
  assert.equal(heading.match(/Activity 1\.3/g)?.length,1);
  const select=async pattern=>{
   const row=p.locator('#docBlocks .docRow').filter({hasText:pattern}).first();
   await row.locator('span').first().click();
   assert.equal(await card.getAttribute('data-active-block-id'),await row.getAttribute('data-block-id'))
  };
  await select(/Magnesium \+ Oxygen/i);
  assert.match(await card.innerText(),/Oxygen joins magnesium/);
  await select(/change in colour/i);
  assert.match(await card.innerText(),/apple/i);
  await select(/evolution of a gas/i);
  assert.match(await card.innerText(),/bubbles/i);
  await p.click('#later');await waitScan(3);await card.waitFor();
  assert.match(await card.innerText(),/equation/i);
  await p.click('#earlier');await waitScan(2);await card.waitFor();
  assert.match(await card.innerText(),/white magnesium oxide/i);
  await p.click('#earlier');await waitScan(1);await card.waitFor();
  assert.match(await card.innerText(),/rust/i);
  assert.doesNotMatch(await card.locator('.easyIdea').innerText(),/magnesium/i);
  await select(/milk is left/i);
  assert.match(await card.innerText(),/Sour milk and rusty iron/i);
  // Three adjacent first-try misses, including a page revisit, must trigger just one step.
  const quiz=card.locator('.easyCheck'),choices=quiz.locator('.quizChoices button');
  const wrong=async()=>{
   assert.equal(await choices.count(),4);
   await choices.first().click();
   assert.match(await quiz.innerText(),/Try again/)
  };
  await p.click('#later');await waitScan(2);await wrong();
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('luma-assessment-v1:'+learnerKey+':'+pdfPaging.state(pdfDoc).docHash)).consecutiveWeakPages),2);
  await p.click('#earlier');await waitScan(1);
  await p.click('#later');await waitScan(2);
  assert.match(await quiz.innerText(),/Level: Standard/);
  await p.click('#later');await waitScan(3);await wrong();
  assert.match(await quiz.innerText(),/Level: Easy · Extra hints on/);
  assert.equal(await choices.count(),3);
  const progress=await p.evaluate(()=>JSON.parse(localStorage.getItem('luma-assessment-v1:'+learnerKey+':'+pdfPaging.state(pdfDoc).docHash)));
  assert.equal(progress.difficultyLevel,'easy');
  assert.deepEqual(Object.keys(progress.pages),['1','2','3']);
  await p.evaluate(async()=>{await scan(()=>pdfPage(pdfDoc.numPages))});
  await waitScan(16);await quiz.locator('summary').click();
  assert.match(await quiz.innerText(),/0 \/ 3/);
  assert.equal(await quiz.locator('details button').count(),3);
  await quiz.locator('details button').first().click();await waitScan(1);
  await quiz.locator('select').selectOption('gentle');
  assert.equal(await choices.count(),2);
  await quiz.getByText('Reset level',{exact:true}).click();
  assert.equal(await choices.count(),4);
  console.log('PASS consecutive pages 1, 2, 3: standard -> easy; recap, review, override and reset');
  const levels=await p.evaluate(()=>{
   const doc={docHash:'synthetic-quiz'},sample=[{text:'Blue flowers. Tall trees. Small birds. Red apples.'}];
   const host=document.body.appendChild(document.createElement('section'));
   const open=n=>{host.replaceChildren();pageAssessment.mount(host,doc,n,3,sample)};
   const button=name=>[...host.querySelectorAll('button')].find(b=>b.textContent===name&&!b.disabled).click();
   const status=()=>pageAssessment.difficulty(doc.docHash);
   const miss=()=>[...host.querySelectorAll('.quizChoices button')].find(b=>b.textContent!=='flowers').click();
   open(1);
   for(let i=0;i<6;i++)miss();
   const steps=[status()];
   for(let i=0;i<6;i++)miss();
   steps.push(status());
   for(const n of [2,3]){
    open(n);
    button('flowers');button('Next question');
    button(n===2?'Yes':'No');button('Next question');
    button('Small');button('birds');button('Blue');button('flowers');
    if(!host.innerText.includes('Page complete'))throw Error(host.innerText)
    steps.push(status())
   }
   host.remove();return steps
  });
  assert.deepEqual(levels,['easy','gentle','gentle','easy']);
  assert.deepEqual(errors,[]);
  console.log('PASS jesc101 page 1, OCR cleanup, quiz, Play, localized speech text, page 2 sync');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
