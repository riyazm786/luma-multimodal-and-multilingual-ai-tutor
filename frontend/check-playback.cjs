const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await browser.newPage();
  page.setDefaultTimeout(12000);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)});
  await page.goto('http://127.0.0.1:8010/studio/?adult-lab');
  await page.evaluate(()=>nav('guide'));
  await page.getByLabel('Find an ISL dictionary word').fill('water');
  await page.screenshot({path:'../guide-checked.jpg'});
  await page.locator('#guide section button').filter({hasText:/^water$/}).first().click();
  await page.waitForSelector('#media .signClip10');await page.evaluate(()=>$('player').close());console.log('Dictionary lookup OK');
  await page.evaluate(()=>nav('book'));
  async function ask(q){
   await page.fill('#text',q);
   await page.click('#explain');
  }
  await ask('What is photosynthesis?');
  await ask('Make it simpler');
  console.log('Simple',await page.innerText('#response pre'));
  await ask('What is the water cycle?');
  await page.click('#response button:text("Sign & read answer")');
  await page.click('.follow10 button:text("Mute")');
  await page.selectOption('.follow10 select[aria-label="Word playback"]','sign');
  await page.click('.follow10 button:text("Play & follow")');
  await page.waitForFunction(()=>document.querySelector('.signClip10').currentTime>0);
  console.log('Dictionary playback',await page.innerText('.side10'));
  await page.evaluate(()=>$('player').close());
  for(const q of ['What is photosynthesis?','Explain pi','Explain the Mughal family tree','How was Earth formed?','Water cycle','Fractions','65 in binary','Solar system','Magnets']){
   await ask(q);
   await page.click('#response .film6');
   await page.click('.cinema6 button:text("Mute")');
   await page.waitForFunction(()=>document.querySelector('.cinema6 progress').value>0);
   await page.click('.cinema6 button:text("Pause")');
   await page.click('.cinema6 button:text("Next")');
   assert.ok(await page.evaluate(()=>document.querySelector('.cinema6 progress').value>=1));
   await page.evaluate(()=>$('player').close());
   console.log('Canvas OK',q)
  }
  await page.route('**/api/school-help',async r=>{
   await new Promise(resolve=>setTimeout(resolve,700));
   await r.fulfill({json:{provider:'vertex',steps:['OLD RESULT']}}).catch(()=>{})
  });
  await page.check('#vertex7');
  await ask('Explain pi');
  await page.click('button:text("Cancel request")');
  await page.waitForTimeout(900);
  assert.match(await page.innerText('#response'),/cancelled/);
  await ask('Explain pi');
  await page.fill('#text','edited');
  await page.waitForTimeout(900);
  assert.equal(await page.innerText('#response'),'');
  await page.setInputFiles('#file',{name:'private.txt',mimeType:'text/plain',buffer:Buffer.from('Fictional text')});
  await page.waitForFunction(()=>$('text').value==='Fictional text');
  await page.click('#explain');
  assert.match(await page.innerText('#response'),/Clear the document/);
  console.log('Cancellation, stale reply, TXT isolation OK');
  await page.evaluate(()=>{nav('sign');Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async()=>{throw Error('simulated denial')}});$('camera').click()});
  await page.waitForFunction(()=>$('camStatus').textContent.includes('Camera unavailable'));
  console.log('Sign camera simulated denial OK');
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

