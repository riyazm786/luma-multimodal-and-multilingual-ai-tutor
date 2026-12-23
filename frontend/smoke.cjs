const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await browser.newPage();p.setDefaultTimeout(12000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.stack)});
 p.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,100))});
 await p.goto('http://127.0.0.1:8010/studio/?adult-lab',{waitUntil:'domcontentloaded'});
 console.log(await p.title(),await p.evaluate(()=>typeof window.preparedDemo));
 await p.screenshot({path:'../home-check.jpg'});
 await p.evaluate(()=>nav('book'));
 const ask=async q=>p.evaluate(async q=>{
  $('text').value=q;$('text').dispatchEvent(new Event('input'));await respond('text','response');return $('response').innerText
 },q);
 for(const q of ['What is photosynthesis?','What is the binary representation of 65?','Explain pi with an example.','Why is the sky blue?','Explain deep learning.','Explain the Mughal family tree.','How was Earth formed?','Explain the water cycle in Kannada.','Explain gravity in Tamil.','Explain fractions in Hindi.','Solve 25 × 14.','Solve 2x + 5 = 15.','What is trading?','Why do soap bubbles show rainbow colours?',"Explain electricity and Ohm's law.",'How does a computer work?','What is artificial intelligence?','How does the Internet work?','How do airplanes fly?','What is a black hole?','How does a solar panel generate electricity?']){
 if(q.startsWith('Solve'))await p.selectOption('#language','0');
 const result=await ask(q);assert.ok(result.length>60&&!result.includes('Provider unavailable'),q);console.log(q,result.replace(/\n/g,' ').slice(0,145))
 }
 await ask('Explain deep learning');await ask('Make it simpler');console.log('follow',await p.innerText('#response pre'));
 await ask('Show me an animation');await p.waitForTimeout(1500);console.log('animation',await p.innerText('.cinema6'));await p.evaluate(()=>$('player').close());
 await ask('What is photosynthesis?');await p.click('#response .primary');
 await p.waitForTimeout(600);console.log('media',await p.evaluate(async()=>{const v=document.querySelector('#media video');v.muted=true;await v.play();await new Promise(r=>setTimeout(r,900));return [v.duration,v.currentTime,v.videoWidth,v.webkitAudioDecodedByteCount,document.querySelector('.gardenText').innerText]}));
 await p.locator('.garden11 button').filter({hasText:/^Short steps$/}).click();assert.equal(await p.evaluate(()=>document.querySelector('.garden11 video').playbackRate),.75);await p.evaluate(()=>document.querySelector('.garden11 video').currentTime=34);await p.waitForFunction(()=>document.querySelector('.gardenText').textContent.startsWith('5 / 8'));console.log('MP4 step sync OK');
 for(let i=0;i<2;i++){await p.locator('.quiz11 button',{hasText:/^Oxygen$/}).first().click();console.log('quiz',await p.innerText('.quiz11'))}
 assert.match(await p.innerText('.quiz11'),/Completed/);await p.evaluate(()=>$('player').close());
 await p.click('#response button:text("Sign & read answer")');await p.click('.follow10 button:text("Next sentence")');console.log('sign',await p.locator('.sentence12').allTextContents());await p.evaluate(()=>$('player').close());
 await p.evaluate(()=>{choosePath(2)});await p.locator('#school .classgrid button').nth(8).click();await p.locator('#school .sub5 button',{hasText:'Hindi'}).first().click();console.log('Hindi', (await p.innerText('#school')).slice(0,330));
 await p.locator('#school .chapters button').first().click();await p.fill('#schoolQ','लेखक कौन हैं?');await p.press('#schoolQ','Enter');await p.waitForFunction(()=>$('schoolReply').innerText.includes('प्रेमचंद')||$('schoolReply').innerText.includes('प्रेमचन्द'));console.log('Hindi author OK');await p.locator('#school .classgrid button').nth(1).click();assert.equal(await p.locator('#school .chapterpanel').count(),0);
 await p.evaluate(()=>nav('book'));
 await p.route('**/api/school-help',r=>r.fulfill({json:{provider:'vertex',steps:['Cloud mock only'],labels:['One','Two','Three']}}));
 await p.check('#vertex7');for(const q of ['Explain pi','What is photosynthesis?','65 in binary'])assert.match(await ask(q),/Cloud mock only/);
 console.log('Cloud routing OK');await p.uncheck('#vertex7');await p.unroute('**/api/school-help');
 console.log('offline', (await ask('What is an axolotl?')).slice(0,160));
 await p.evaluate(()=>Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async()=>{throw new DOMException('Denied','NotAllowedError')}}));await p.click('#take');await p.waitForFunction(()=>$('scan').textContent.includes('Camera unavailable'));console.log('camera',await p.innerText('#scan'));
 await p.click('button:text("Scan sample page")');await p.waitForFunction(()=>$('text').value.length>0,null,{timeout:45000});console.log('OCR',await p.inputValue('#text'));await p.selectOption('#language','2');await p.click('#explain');await p.waitForFunction(()=>$('response').innerText.includes('ಜಲಚಕ್ರ'));console.log('OCR to Kannada OK');await p.selectOption('#language','0');
 const pdf=await p.pdf({pageRanges:'1'});await p.setInputFiles('#file',{name:'test.pdf',mimeType:'application/pdf',buffer:pdf});await p.waitForFunction(()=>$('text').value.length>0,null,{timeout:30000});console.log('PDF',(await p.inputValue('#text')).slice(0,100));
 console.log('speech',await p.evaluate(async()=>{const b=await lumaSpeech('The sky is blue.');return [b.duration,b.getChannelData(0).some(x=>Math.abs(x)>.01)]}));
 await p.setViewportSize({width:390,height:844});await p.evaluate(()=>nav('home'));assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));console.log('Mobile width OK');assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
