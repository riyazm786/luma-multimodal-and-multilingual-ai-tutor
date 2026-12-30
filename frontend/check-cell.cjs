const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const base=process.env.LUMA_PUBLIC_URL||'https://example.test/studio/';
  await p.route('**/*',r=>{
   const url=r.request().url();
   if(!url.startsWith(base)||r.request().method()!=='GET')return r.abort();
   if(process.env.LUMA_PUBLIC_URL)return r.continue();
   const file=path.join(__dirname,'public/studio',url.slice(base.length).split('?')[0]||'index.html');
   return fs.existsSync(file)?r.fulfill({path:file}):r.abort()
  });
  await p.goto(base);
  p.setDefaultTimeout(7000);
  await p.evaluate(()=>{
   choosePath(0);nav('sign');
   window.schoolStatus12=Promise.resolve({primary:'gemini'});
   window.asks=0;$('askSign').addEventListener('click',()=>window.asks++);
   const play=storyboard.play;
   storyboard.play=(plan,open)=>play(plan,result=>{window.art=result.frames.map(f=>f.svg_markup);open(result)})
  });
  await p.route('**/api/school-help',r=>r.fulfill({status:400,json:{error:{message:'API key not valid.'}}}));
  const draft=await p.evaluate(()=>{
   function palm(x,y=.55){
 const h=Array.from({length:21},()=>({x,y}));
 h[0].y=y+.14;
 for(const [i,dx] of [[4,-.19],[8,-.08],[12,-.03],[16,.03],[20,.08]])h[i]={x:x+dx,y:y-.15};
 return h
}
const space=[palm(.5)],ask=[palm(.23),palm(.77)],undo=[palm(.42),palm(.58)];
undo[0][0].x=.58;undo[1][0].x=.42;

   let t=0;
   function hold(pose){
    for(let j=0;j<22;j++)window.symbolFrame(pose,t+=100);
    window.symbolFrame([],t+=100);window.symbolFrame([],t+=700)
   }
   window.writeLetter('B');hold(undo);
   for(const c of 'CELL')window.writeLetter(c);
   hold(space);hold(undo);
   const before=window.scrollY;hold(ask);
   return [$('signed').value,window.asks,window.scrollY===before]
  });
  assert.deepEqual(draft,['CELL',1,true]);
  await p.locator('#signReply .film6').click();
  await p.waitForSelector('#player[open] .sceneBadge[data-type="cell_structure"]');
  assert.equal(await p.innerText('#keyNotice'),'AI offline (using curriculum & SVG fallback)');
  const art=await p.evaluate(()=>window.art);
  assert.equal(new Set(art).size,4);
  assert(art.every(s=>s.includes('pulse')&&s.includes('M140 160')));
  const modal=p.locator('#player .cinema6');
  await modal.getByText('Next',{exact:true}).click();
  assert.match(await modal.locator('p').innerText(),/membrane/);
  await modal.getByText('Next',{exact:true}).click();
  assert.match(await modal.locator('p').innerText(),/nucleus/);
  await modal.getByText('Next',{exact:true}).click();
  assert.match(await modal.locator('p').innerText(),/Mitochondria/);
  assert.deepEqual(errors,[]);
  console.log('PASS simulated UNDO, SPACE, CELL, ASK once, invalid-key notice and four cell SVG beats');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
