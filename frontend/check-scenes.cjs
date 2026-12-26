const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage();
  const base=process.env.LUMA_PUBLIC_URL||'https://example.test/luma/';
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{
   const url=new URL(r.request().url());
   if(!url.href.startsWith(base)||r.request().method()!=='GET')return r.abort();
   if(process.env.LUMA_PUBLIC_URL)return r.continue();
   const file=path.join(__dirname,'build','studio',url.pathname.slice(6)||'index.html');
   return fs.existsSync(file)?r.fulfill({path:file}):r.abort()
  });
  await p.goto(base+'?scenes=29');
  await p.waitForFunction(()=>typeof planMovie==='function');
  await p.evaluate(()=>{
   choosePath(1);
   window.showSample=(name,words)=>{
    const e=document.createElement('div');filmButton(e,name,words,'page');e.firstChild.click()
   };
   const fake={lang:'en-IN',name:'Microsoft Neerja',voiceURI:'female'};
   Object.defineProperty(speechSynthesis,'getVoices',{value:()=>[{name:'David',lang:'en-IN',voiceURI:'saved'},fake]});
   $('voices').add(new Option('David','saved',true,true));
   window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
   speechSynthesis.speak=s=>{window.lastSpeech=[s.lang,s.voice.name,s.rate,s.text]};
  });
  assert.deepEqual(await p.evaluate(()=>{
   const issues=[],canvas=document.createElement('canvas');
   canvas.width=500;canvas.height=700;
   for(const text of ['A','B.','1.','(C)','Dr.','e.g.','U.S.','Fig.']){
    const b={type:'body_paragraph',text};
    if(teachingBeats([text]).length||documentLesson.plan([b],b,canvas).frames.length)issues.push(text)
   }
   const fixtures={water:'The water cycle',plant:'Roots and leaves',fraction:'3/4',power:'3²',acid:'Compare acids and bases.',story:'Dr. Rao waved.',pose_blocks_3d:'Try a yoga pose.'};
   for(const [kind,text] of Object.entries(fixtures)){
    const b={type:'activity_items',marker:'B',page:1,text,source_image_ref:{top:.55,bottom:.68}};
    const plan=documentLesson.plan([b],b,canvas);
    if(plan.frames[0]?.kind!==kind||plan.frames.some(f=>f.text.split(/\s+/).length>12))issues.push(kind);
    playDocument(plan);$('player').close();endMovie()
   }
   return issues
  }),[]);
  await p.waitForTimeout(100);
  const box=p.locator('.cinema6');
  const close=async()=>{await p.evaluate(()=>$('player').close());await p.waitForTimeout(55)};
  await p.evaluate(()=>showSample('Read along',['A.','Dr. Rao waved.','B.','1. Anita ran home.']));
  assert.equal(await box.locator('progress').getAttribute('max'),'2');
  assert.equal(await box.locator('p').first().textContent(),'Dr. Rao waved.');
  await box.locator('select').selectOption('1.25');
  const [language,voice,speed,text]=await p.evaluate(()=>lastSpeech);
  assert.equal(language,'en-IN');assert.equal(voice,'Microsoft Neerja');assert.ok(speed>1);assert.equal(text,'Dr. Rao waved.');
  for(const action of ['Pause','Play','Mute','Next','Previous','Replay frame'])await box.getByRole('button',{name:action,exact:true}).click();
  await close();
  await p.evaluate(()=>{
   const canvas=document.createElement('canvas');canvas.width=500;canvas.height=700;
   const blocks=documentLesson.parse([{text:'2.1 Litmus as an indicator',y:.1,h:.04},{text:'• Observe the change. • Record your observations.',y:.3,h:.02}],canvas,2,16);
   if(blocks.filter(b=>b.type==='activity_items').length!==2)throw Error('Activity bullets merged');
   playDocument(documentLesson.plan(blocks,blocks[1],canvas))
  });
  assert.match(await box.locator('.sceneBadge').innerText(),/chemistry_indicator · Source: Fallback · Page 2\/16/);
  await box.locator('.sceneCheck summary').click();
  await p.waitForSelector('.sceneBadge[data-type=quiz_check]');
  assert.match(await box.locator('.sceneCheck div').innerText(),/red/);
  await close();
  const samples={indicator:'Blue litmus paper',reveal:'Spray liquid on a white sheet of paper.',growth:'Seed germination',lines:'Horizontal lines',water:'Water cycle',digestion:'Digestion',chain:'Food chain',reaction:'Chemical reactions',plant:'Roots seeds and leaves',acid:'Acids vs bases',circuit:'Electric circuit',power:'Squares and cubes',ph:'pH scale',fraction:'Fractions 3/4',number:'Number line 2 + 3',yoga:'Yoga',story:'A child waved hello.',space:'Solar system'};
  const snapshot=await p.evaluate(async samples=>{
   const grid=document.createElement('canvas');grid.width=1080;grid.height=180*6;
   let i=0;
   for(const [kind,name] of Object.entries(samples)){
    showSample(name,[name]);
    const b=document.querySelector('.cinema6');
    if(b.dataset.scene!==kind)throw Error(kind+' rendered '+b.dataset.scene);
    const cv=b.querySelector('canvas');
    const previous=cv.toDataURL();
    await new Promise(r=>setTimeout(r,220));
    if(cv.toDataURL()===previous)throw Error(kind+' stationary');
    b.querySelectorAll('.links button')[2].click();
    await new Promise(r=>setTimeout(r,320));
    grid.getContext('2d').drawImage(cv,i%3*360,Math.floor(i/3)*180,360,180);
    if(kind==='ph'){
     const slider=b.querySelector('input[type=range]');slider.value=12;slider.dispatchEvent(new Event('input'));
     if(slider.hidden||slider.value!=='12')throw Error('pH slider');
    }
    i++;$('player').close();await new Promise(r=>setTimeout(r,50))
   }
   return grid.toDataURL('image/png')
  },samples);
  if(process.env.LUMA_CONTACT_SHEET)fs.writeFileSync(process.env.LUMA_CONTACT_SHEET,Buffer.from(snapshot.split(',')[1],'base64'));
  for(const n of [0,1,2,3]){
   await p.selectOption('#language',String(n));
   const problems=await p.evaluate(samples=>{
    const re=[/[A-Za-z]/,/[\u0900-\u097f]/,/[\u0c80-\u0cff]/,/[\u0b80-\u0bff]/][lang];
    return Object.values(samples).filter(title=>{
     const plan=planMovie(title,[title],'page');
     return !re.test(plan.heading)||plan.frames.some(f=>!re.test(f.text)||f.text.split(/\s+/).length>12||f.labels.some(l=>!re.test(l)))
    })
   },samples);
   assert.deepEqual(problems,[])
  }
  assert.deepEqual(errors,[]);
  console.log('PASS: scene routing, animation, fragments, controls, female speech, pH interaction and four languages')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
