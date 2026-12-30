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
   window.schoolStatus12=Promise.resolve({primary:'gemini'});
   const real=storyboard.play;
   storyboard.play=(plan,open)=>real(plan,result=>{
    window.art=result.frames.map(f=>f.svg_markup);
    open(result)
   })
  });
  let sent;
  await p.route('**/api/school-help',r=>{
   sent=r.request().postDataJSON();
   return r.fulfill({json:{provider:'gemini',title:'Digestion',scene_type:'biology_process',beats:Array(4).fill({caption:'Stomach',duration_ms:3500,highlight_label:'Food',sound_cue:'none',svg_markup:'broken'})}})
  });
  let chemistry;
  for(const mode of [0,1,2]){
   for(const chapter of [1,5]){
    await p.evaluate(([mode,n])=>{choosePath(mode);read7('jesc1',n)},[mode,chapter]);
    const reply=await p.evaluate(()=>{
     const host=document.createElement('div');
     window.answerSigns10(host,'Test',['Test']);
     return host.querySelectorAll('.signAnswer').length
    });
    assert.equal(reply,Number(mode===0));
    const panel=p.locator('.chapterpanel');
    assert.equal(await panel.getByText('Sign & read (ISL)',{exact:true}).count(),Number(mode===0));
    assert.equal(await p.locator('#signNav').isVisible(),mode===0);
    if(mode!==0){
     await p.evaluate(()=>nav('sign'));
     assert.equal(await p.locator('#sign').isVisible(),false);
     assert.equal(await panel.locator('.follow10,.signAnswer').count(),0)
    }
    await panel.getByText('Animated explanation',{exact:true}).click();
    const badge=p.locator('#player[open] .sceneBadge');
    await badge.waitFor();
    assert.equal(sent.chapter_index,chapter-1);
    assert(sent.page_text.length>5);
    assert.equal(await badge.getAttribute('data-type'),chapter===1?'chemistry_reaction':'biology_process');
    const art=await p.evaluate(()=>window.art);
    assert.equal(new Set(art).size,4);
    if(chapter===1){
     assert.match(await badge.getAttribute('title'),/topic mismatch/);
     if(chemistry)assert.deepEqual(art,chemistry);
     chemistry=art
    }else assert.notDeepEqual(art,chemistry);
    await p.evaluate(()=>$('player').close());
    console.log('PASS mode',mode,'chapter',chapter,sent.chapter_title)
   }
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
