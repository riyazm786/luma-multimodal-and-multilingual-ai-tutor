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
  await page.goto(base+'?v=22');
  await page.waitForFunction(()=>window.ncertCatalogReady);
  await page.evaluate(()=>window.ncertCatalogReady);
  const catalog=await page.evaluate(()=>fetch('./ncert_manifest.json').then(r=>r.json()));
  assert.equal(new Set(catalog.map(b=>b.grade)).size,12);
  for(let grade=1;grade<=12;grade++){
   const book=catalog.find(b=>b.grade===grade);
   await page.evaluate(b=>{choosePath(2);read7(b.code,b.chapters)},book);
   const code=book.code+String(book.chapters).padStart(2,'0');
   assert.equal(await page.locator('.chapterDownloads a').getAttribute('href'),'https://ncert.nic.in/textbook/pdf/'+code+'.pdf');
  }
  console.log('Sample chapter links for all 12 classes passed');
  await page.evaluate(()=>read7('gecu1',3));
  assert.equal(await page.locator('.chapterDownloads a').getAttribute('href'),'https://ncert.nic.in/textbook/pdf/gecu103.pdf');
  const [picker]=await Promise.all([page.waitForEvent('filechooser'),page.getByText('Scan downloaded PDF',{exact:true}).click()]);
  if(process.env.LUMA_TEST_PDFS){
   await picker.setFiles(path.join(process.env.LUMA_TEST_PDFS,'gecu103.pdf'));
   await page.waitForFunction(()=>document.querySelector('#text').value.toLowerCase().includes('electricity'));
   assert.match(await page.innerText('#pages'),/1\s*\/\s*18/);
   console.log('Class 7 PDF scan and page count verified');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
