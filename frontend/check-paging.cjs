// node frontend/check-paging.cjs [path/to/20-page.pdf]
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
  if(!file){
   await p.setContent(Array.from({length:20},(_,i)=>'<section style="break-before:page"><h1>Activity '+(i+1)+'</h1>A. Draw a '+(i%2?'horizontal':'vertical')+' line for example '+(i+1)+'.</section>').join(''));
   file={name:'sample.pdf',mimeType:'application/pdf',buffer:await p.pdf()}
  }
  let scan;
  if(process.argv.includes('--ocr')){
   const html=await p.evaluate(()=>['vertical','horizontal'].map(dir=>{
    const c=document.createElement('canvas');c.width=780;c.height=210;
    const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,780,210);
    g.fillStyle='black';g.font='34px Arial';g.fillText('A. Draw a '+dir+' line on paper.',30,110);
    return '<section style="break-before:page"><img style="width:100%" src="'+c.toDataURL()+'"></section>'
   }).join(''));
   await p.setContent(html);
   scan={name:'scan.pdf',mimeType:'application/pdf',buffer:await p.pdf()}
  }
  await p.route('**/*',r=>{
   const url=r.request().url();
   if(!url.startsWith(base)||r.request().method()!=='GET')return r.abort();
   if(process.env.LUMA_PUBLIC_URL)return r.continue();
   const f=path.join(__dirname,'public/studio',url.slice(base.length).split('?')[0]||'index.html');
   return fs.existsSync(f)?r.fulfill({path:f}):r.abort()
  });
  await p.goto(base+'?paging=25');
  await p.evaluate(()=>{choosePath(0);nav('book')});
  const waitScan=n=>p.waitForFunction(n=>!scanning&&pageNum===n&&currentPage?.blocks.length,n);
  await p.setInputFiles('#file',file);
  await waitScan(1);
  assert.equal(await p.innerText('#pages'),'Page 1 of 20');
  assert(await p.isDisabled('#earlier'));
  assert.equal(await p.evaluate(()=>pdfPaging.state(pdfDoc).pages.filter(x=>x.rows).length),1);
  const first=await p.inputValue('#text');
  await p.click('#explain');
  await p.click('#later');await waitScan(2);
  assert.notEqual(await p.inputValue('#text'),first);
  assert.equal(await p.innerText('#pages'),'Page 2 of 20');
  assert.equal(await p.locator('#response .docRow').first().innerText(),await p.locator('#docBlocks .docRow').first().innerText());
  await p.locator('#docBlocks button').first().click();
  assert.match(await p.innerText('#playTitle'),/2/);
  assert.match(await p.innerText('#player .sceneBadge'),/Page 2\/20/);
  await p.evaluate(()=>$('player').close());
  await p.click('#earlier');await waitScan(1);
  assert.equal(await p.inputValue('#text'),first);
  const open=n=>p.evaluate(n=>read7('jesc1',n),n);
  const waitChapter=n=>p.waitForFunction(n=>document.querySelector('.book13 .pages7')?.dataset.pageIndex===String(n-1)&&document.querySelector('.book13 .docRow')&&document.querySelector('.slot10')?.innerText.includes('Page '+n+' of 20'),n);
  await open(2);await p.setInputFiles('#chapterFile',file);await waitChapter(1);
  const next=p.locator('.book13').getByRole('button',{name:'Go to next page'});
  const initial=await p.innerText('.slot10');
  await next.click();await waitChapter(2);
  assert.notEqual(await p.innerText('.slot10'),initial);
  await p.selectOption('.book13 select[aria-label="Choose page"]','19');await waitChapter(20);
  assert(await next.isDisabled());
  await open(3);await open(2);await waitChapter(20);
  await p.locator('.book13').getByText('Explain this page',{exact:true}).click();await waitScan(20);
  assert(await p.isDisabled('#later'));
  await p.click('#earlier');await waitScan(19);
  await p.locator('#bookTrail').getByText('Back to book').click();await waitChapter(19);
  if(scan){
   await p.evaluate(()=>nav('book'));
   p.setDefaultTimeout(95000);
   await p.setInputFiles('#file',scan);await waitScan(1);
   assert.match(await p.inputValue('#text'),/vertical/i);
   await p.click('#later');await waitScan(2);
   assert.match(await p.inputValue('#text'),/horizontal/i);
   await p.click('#earlier');await waitScan(1);
   assert.match(await p.inputValue('#text'),/vertical/i);
   console.log('PASS: image-only PDF paging')
  }
  assert.deepEqual(errors,[]);
  console.log('PASS: lazy scan, explanation, animation, ISL, boundaries and chapter resume across 20 pages')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
