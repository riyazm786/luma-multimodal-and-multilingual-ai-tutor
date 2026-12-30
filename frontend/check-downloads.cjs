const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  const base=process.env.LUMA_PUBLIC_URL||'https://example.test/luma/';
  await page.route('**/*',r=>{
   const url=new URL(r.request().url());
   if(r.request().method()!=='GET'||!url.href.startsWith(base))return r.abort();
   if(process.env.LUMA_PUBLIC_URL)return r.continue();
   const file=path.join(__dirname,'build','studio',url.pathname.slice(6)||'index.html');
   return fs.existsSync(file)?r.fulfill({path:file}):r.abort()
  });
  const fixture=async html=>{
   await page.setContent(html);
   return {name:'sample.pdf',mimeType:'application/pdf',buffer:await page.pdf()}
  };
  const image=await page.evaluate(()=>{
   const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=200;
   const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,1200,200);
   ctx.fillStyle='black';ctx.font='44px sans-serif';ctx.fillText('ದೊಡ್ಡವರ ದಾರಿ ನಮ್ಮ ಪಾಠ. ನಾವು ಪುಸ್ತಕ ಓದುತ್ತೇವೆ.',24,90);
   return canvas.toDataURL()
  });
  const kannada=await fixture('<img width="720" src="'+image+'">');
  page.setDefaultTimeout(60000);
  const science=await fixture('<p>An electric circuit carries current through wires.</p><p style="break-before:page">A bulb lights up when the switch closes.</p>');
  await page.goto(base+'?v=30');
  await page.waitForFunction(()=>window.ncertCatalogReady);
  await page.evaluate(()=>window.ncertCatalogReady);
  const {books,sources}=await page.evaluate(()=>syllabusCatalog);
  const keys=new Set();
  for(let grade=1;grade<=10;grade++)for(const subject of ['Kannada','Hindi','English','Mathematics','Science','Social Science']){
   const items=books.filter(b=>b.grade===grade&&b.subject===subject);
   assert(items.length);
   for(const b of items){
    assert(b.chapters.length>1);
    assert.match(sources[b.board],/^https:.*gov.in|^https:.*nic.in/);
    b.chapters.forEach(({number,title},i)=>{
     assert.equal(number,b.chapters[0].number+i);
     assert(title.trim()&&!/^(Chapter|ಪಾಠ|पाठ) *[0-9]+$/.test(title));
     const key=[grade,subject,b.code,number].join(':');assert(!keys.has(key));keys.add(key)
    })
   }
  }
  const open=(code,n)=>page.evaluate(([code,n])=>read7(code,n),[code,n]);
  const click=name=>page.locator('.chapterpanel').getByText(name,{exact:true}).first().click();
  const waitPage=n=>page.waitForFunction(n=>document.querySelector('.book13 .pages7')?.dataset.pageIndex===String(n-1)&&document.querySelector('.book13 .docRow'),n);
  await page.evaluate(()=>{choosePath(0);nav('catalog')});
  await page.locator('#school .classgrid').getByText('Class 6',{exact:true}).click();
  await page.locator('#school .sub5').getByText('Kannada',{exact:true}).click();
  assert.equal(await page.locator('#school .chapters button').count(),21);
  await page.locator('#school .chapters button').first().click();
  assert.match(await page.innerText('.chapterpanel > h3:first-child'),/ದೊಡ್ಡವರ ದಾರಿ/);
  assert.equal(await page.locator('.chapterDownloads a').getAttribute('href'),sources.KTBS);
  assert.equal(await page.locator('.chapterDownloads button:visible').count(),1);
  assert.equal(await page.locator('#chapterFile').isVisible(),false);
  assert.equal(await page.locator('.chapterDownloads details').evaluate(el=>el.open),false);
  await click('More sources');
  await page.check('.tools10 input[type=checkbox]');
  const upload=async (label,file)=>{
   const [picker]=await Promise.all([page.waitForEvent('filechooser'),click(label)]);
   await picker.setFiles(file);await waitPage(1)
  };
  await upload('Add chapter PDF',kannada);
  assert.match(await page.innerText('.slot10'),/[ಕ-ಹ]/);
  await click('Simplified text');
  assert.match(await page.locator('.chapterpanel > .example5').innerText(),/[ಕ-ಹ]/);
  await click('Sign & read (ISL)');
  await click('Animated explanation');
  await page.waitForSelector('#player[open] .sceneBadge');
  await page.evaluate(()=>$('player').close());
  await open('gecu1',3);
  assert.equal(await page.locator('.chapterDownloads a').getAttribute('href'),sources.NCERT);
  await upload('Add chapter PDF',process.env.LUMA_TEST_PDFS?path.join(process.env.LUMA_TEST_PDFS,'gecu103.pdf'):science);
  await click('Go to next page');await waitPage(2);
  await click('Animated explanation');
  await page.waitForSelector('#player[open] .sceneBadge');
  assert.match(await page.innerText('#player .sceneBadge'),/Page 2\//);
  await page.evaluate(()=>$('player').close());
  await open('ktbs-kn-6',1);await waitPage(1);
  assert.match(await page.innerText('.slot10'),/[ಕ-ಹ]/);
  await open('gecu1',3);await waitPage(2);
  await open('gecu1',5);
  assert.equal(await page.locator('.book13 .docRow').count(),0);
  await click('More sources');
  await upload('Scan downloaded PDF',science);
  await open('gecu1',3);await waitPage(2);
  await page.reload();await page.evaluate(()=>choosePath(0));
  await open('ktbs-kn-6',1);await waitPage(1);
  assert.match(await page.innerText('.slot10'),/[ಕ-ಹ]/);
  console.log('PASS',keys.size,'entries, 60 combinations, Kannada and Science scan, ISL, animation and page isolation');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
