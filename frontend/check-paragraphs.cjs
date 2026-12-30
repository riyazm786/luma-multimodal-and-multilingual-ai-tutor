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
  await p.goto(base+'?document=26');
  const sample=await browser.newPage();
  const cases=[
   ['Iron nails rust in moist air.','rusting_nail'],
   ['Milk is left at room temperature during summer.','milk_curdling'],
   ['Grapes get fermented.','grape_fermentation'],
   ['Food is cooked.','cooking_heat'],
   ['Food gets digested in our body.','digestion_tract'],
   ['Consider the following situations of daily life.','']
  ];
  await sample.setContent('<main style="font:18px Arial;margin:45px"><h2>Chemical reactions and equations</h2>'+cases.map(([s])=>'<p style="margin-bottom:36px">'+s+'</p>').join('')+'</main>');
  const buffer=await sample.pdf();
  await sample.close();
  await p.evaluate(()=>{choosePath(1);read7('jesc1',1);window.schoolStatus12=Promise.resolve({primary:'offline'})});
  await p.setInputFiles('#chapterFile',{name:'examples.pdf',mimeType:'application/pdf',buffer});
  const modal=p.locator('#player[open]');
  for(const [text,key] of [...cases,cases[1]]){
   const row=p.locator('.book13 .docRow').filter({hasText:text});
   await row.getByRole('button',{name:'Play',exact:true}).click({timeout:13000});
   await modal.waitFor({timeout:4000});
   const body=await modal.innerText();
   console.log(key||"text card");
   if(key){
    assert.equal(await modal.locator('.sceneBadge').getAttribute('data-type'),key);
    if(key==='milk_curdling'){
     assert.match(body,/milk/i);
     assert.doesNotMatch(body,/rust|iron nail/i);
     assert.equal(await modal.locator('[aria-label="Rust layer"]').count(),0);
    }
   }else{
    assert.match(body,/Simple visual not available for this line yet/);
    assert(body.includes(text));
    assert.equal(await modal.locator('canvas').count(),0);
   }
   await p.click('#dismiss');
  }
  const hashes=await p.evaluate(async()=>{
   const ids=[];
   window.schoolStatus12=Promise.resolve({primary:'gemini'});
   window.aiFetch=async(_,options)=>{
    const payload=JSON.parse(options.body);
    ids.push(payload.docHash);
    return new Response('{}',{status:429})
   };
   for(const [mode,text] of [[1,'Milk turns sour.'],[1,'Milk becomes curd.'],[2,'Milk turns sour.'],[1,'Milk turns sour.']]){
    choosePath(mode);
    const paragraph={id:1,page:1,text,type:'body_paragraph'};
    const frames=[{block:paragraph,text,kind:'story'}];
    await storyboard.play({paragraph,frames,requestGemini:true,heading:'Chemistry',docHash:'a'.repeat(64)},()=>{})
   }
   return ids
  });
  assert.equal(hashes.length,4);
  assert.equal(new Set(hashes).size,3);
  assert.equal(hashes[0],hashes[3]);
  console.log('PASS paragraph text and mode cache isolation');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
