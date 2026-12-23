const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)});
  page.setDefaultTimeout(12000);
  let quota=false;
  await page.route('**/api/school-status',r=>r.fulfill({json:{lab:true,primary:null,local:false}}));
  await page.route('**/api/school-help',r=>{
   const q=r.request().postDataJSON();
   assert.equal(q.lesson,true);assert.equal(q.excerpt,undefined);
   return r.fulfill(quota?{status:429,json:{detail:'quota'}}:{json:{provider:'vertex',language:'English',scenes:['A leaf.','A root.','A seed.'].map(narration_female=>({narration_female,'3d_object':'food'})),labels:['Leaf','Root','Seed'],quiz:{question:'Which is a root?',options:['Pea','Carrot'],correct_index:1,hint:'Look underground.'}}})
  });
  await page.goto('http://127.0.0.1:8010/studio/?adult-lab');
  const audio=await page.evaluate(async()=>{
   const output=[];
   for(const [language,phrase] of [['en','A green leaf'],['hi','हरी पत्ती'],['kn','ಹಸಿರು ಎಲೆ'],['ta','பச்சை இலை']]){
    const clip=await lumaSpeech(phrase,language+'+f3');
    output.push([language,clip.duration,clip.getChannelData(0).some(v=>Math.abs(v)>.01)])
   }
   return output
  });
  console.log('Narration',audio);assert.ok(audio.every(([,seconds,signal])=>seconds>0&&signal));
  const open=(mode,book,row)=>page.evaluate(([mode,book,row])=>{choosePath(mode);read7(book,row)},[mode,book,row]);
  const close=()=>page.evaluate(()=>$('player').close());
  const film=page.locator('#school .read5 .film6').first();
  const names=['eeev103','jesc102'],dir=process.env.LUMA_TEST_PDFS;
  await open(1,'eeev1',3);
  const gen=page.locator('#school .path13 button');
  await gen.click();await page.waitForFunction(()=>document.querySelector('#school .check5')?.innerText.includes('Carrot'));
  quota=true;await gen.click();await page.waitForFunction(()=>document.querySelector('.path13 small')?.innerText.includes('unavailable'));
  assert.match(await page.innerText('#school .check5'),/Carrot/);
  console.log('Generated lesson and quota fallback OK');
  if(dir){
   await page.locator('#school input[multiple]').setInputFiles(names.map(x=>dir+'/'+x+'.pdf'));
   await page.waitForFunction(()=>document.querySelector('.book13 select')?.options.length>1,null,{timeout:45000});
   await page.reload()
  }
  for(const [mode,code,row,topic] of [[1,'eeev1',3,'food'],[2,'jesc1',2,'pH']]){
   await open(mode,code,row);
   if(dir){
    await page.waitForFunction(()=>document.querySelector('.book13 select')?.options.length>1,null,{timeout:45000});
    const info=await page.evaluate(()=>{const sel=document.querySelector('.book13 select');const info=[sel.options.length,document.querySelector('.book13 .para13')?.textContent.length];sel.selectedIndex=sel.options.length-1;sel.onchange();return info});
    console.log(code,info[0],'pages',info[1],'first text length');await page.waitForSelector('.book13 canvas')
   }
   for(const l of [0,1,2,3]){
    await page.selectOption('#language',String(l));
    await film.click();
    const box=page.locator('.chapter13');
    await box.waitFor();
    const names=box.locator('.links').first().locator('button');
    await names.nth(3).click();
    await names.nth(1).click();
    const prev=await box.locator('canvas').evaluate(el=>el.toDataURL());
    await names.nth(5).click();
    assert.notEqual(await box.locator('canvas').evaluate(el=>el.toDataURL()),prev);
    assert.equal(await box.locator('select').inputValue(),mode===1?'0.75':'1');
    await box.locator('select').selectOption('0.5');await names.nth(2).click();await names.first().click();
    if(!l)await page.screenshot({path:'../'+topic+'-chapter.jpg'});
    for(let k=0;k<20&&await names.nth(2).isEnabled();k++)await names.nth(2).click();
    await box.locator('.quiz13 button').first().click();
    const script=[/[a-z]/i,/[\u0900-\u097f]/,/[\u0c80-\u0cff]/,/[\u0b80-\u0bff]/][l];
    assert.match(await box.locator('.quiz13 p').first().innerText(),script);
    assert.match(await box.locator('.quiz13 p').last().innerText(),script);
    await close();
   }
   console.log(topic,'four languages, rotate, controls and quiz OK');
   await page.selectOption('#language','0')
  }
  await page.selectOption('#language','2');await page.reload();assert.equal(await page.inputValue('#language'),'2');
  await page.selectOption('#language','0');await open(2,'jesc1',2);
  await page.setInputFiles('#chapterFile',{name:'long.txt',mimeType:'text/plain',buffer:Buffer.from('Learning together.\n'.repeat(11000)+'Final marker.')});
  await page.waitForFunction(()=>document.querySelector('.book13 select')?.options.length>40);
  await page.fill('.book13 input[type=search]','Final marker');await page.click('.book13 button:text("Find next")');
  assert.match(await page.locator('.book13 .pages7>p').first().innerText(),/Final marker/);
  console.log('Persistent language and untruncated TXT OK');
  await page.evaluate(()=>{Object.defineProperty(speechSynthesis,'getVoices',{value:()=>[{name:'Voice A',lang:'en-US',voiceURI:'a'},{name:'Microsoft Zira',lang:'en-US',voiceURI:'b'}]});if(preferredVoice(true).voiceURI!=='b')throw Error('Voice preference')});
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
