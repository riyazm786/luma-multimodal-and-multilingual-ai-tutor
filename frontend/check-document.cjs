// Usage: node frontend/check-document.cjs path/to/bejm105.pdf [--ocr]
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
  await p.evaluate(()=>{choosePath(1);nav('book')});
  const file=process.argv[2];
  await p.setInputFiles('#file',file);
  await p.waitForFunction(()=>!scanning&&currentPage);
  const check=async host=>{
   const rows=p.locator(host+' .docRow');
   assert.deepEqual(await rows.locator('button:text-matches("^Play [A-E]$")').allTextContents(),['Play A','Play B','Play C','Play D','Play E']);
   assert.equal(await rows.locator('button').count(),await rows.locator('button:not(aside button)').count());
   assert.match(await p.locator(host+' aside').first().innerText(),/Facilitate/i);
   if(host==='#docBlocks'){
    assert(await p.evaluate(()=>currentPage.blocks.every(b=>b.source_image_ref.page===1&&
     b.source_image_ref.id===b.id&&b.narration_bullets.length>0)));
    await rows.filter({hasText:'Activity E.'}).locator('strong').click();
    assert.match(await p.inputValue('#text'),/^E\. Try/i);
    assert.doesNotMatch(await p.inputValue('#text'),/Circle|Facilitate/i);
    assert(await p.getByRole('button',{name:'Next paragraph',exact:true}).isDisabled())
   }
   await rows.getByRole('button',{name:'Play B',exact:true}).click();
   if(host==='#docBlocks')assert.match(await p.inputValue('#text'),/^B\. Tick/i);
   const modal=p.locator('#player .cinema6');
   assert.equal(await modal.getAttribute('data-scene'),'pose_blocks_3d');
   assert.match(await modal.locator('p').innerText(),/^B\..*vertical and slanting/i);
   await modal.getByText('Next',{exact:true}).click();
   assert.match(await modal.locator('p').innerText(),/^C\..*curved/i);
   await modal.getByText('Previous',{exact:true}).click();
   await modal.getByText('Mute',{exact:true}).click();
   await modal.locator('select').selectOption('1.25');
   await modal.getByText('Replay frame',{exact:true}).click();
   await modal.getByText('Pause',{exact:true}).click();
   await p.evaluate(()=>$('player').close())
  };
  await check('#docBlocks');
  assert.doesNotMatch(await p.inputValue('#text'),/Facilitate/i);
  if(!process.env.LUMA_PUBLIC_URL){
   let sent;
   await p.route('**/api/school-help',r=>{
    sent=r.request().postDataJSON();
    return r.fulfill({json:{provider:'gemini',title:'Lines',scene_type:'math_visual',beats:Array.from({length:4},(_,i)=>({
     caption:'Look for a straight vertical line.',highlight_label:'vertical',duration_ms:4100,sound_cue:'none',
     svg_markup:'<svg viewBox="0 0 640 300"><script>bad()</script><path class="draw" onclick="bad()" fill="url(http://bad)" stroke="blue" d="M300 20V'+(200+i)+'"/></svg>'
    }))}})
   });
   await p.evaluate(()=>{
    window.schoolStatus12=Promise.resolve({primary:'gemini'});
    documentLesson.show($('docBlocks'),currentPage.blocks,currentPage.canvas)
   });
   await p.locator('#docBlocks button:text("Gemini")').first().click();
   await p.waitForSelector('#player[open]');
   assert.equal(sent.question,'lines in yoga poses using vertical lines');
   assert.equal(sent.storyboard,true);
   assert.match(sent.docHash,/^[a-f0-9]{64}$/);
   assert.doesNotMatch(await p.evaluate(()=>storyboard.sanitize('<svg viewBox="0 0 640 300"><script>bad()</script><circle r="10" fill="url(http://bad)" onclick="bad()"/></svg>')),/bad/);
   await p.locator('#player').getByText('Next',{exact:true}).click();
   assert.match(await p.locator('#player .cinema6 p').innerText(),/straight vertical/);
   assert.equal(await p.locator('#player .sceneBadge').getAttribute('data-source'),'Gemini');
   await p.evaluate(()=>{$('player').close();window.schoolStatus12=null});
   console.log('Mock Gemini topic and explanation passed')
  }
  const presets=await p.evaluate(()=>{
   const {blocks,canvas}=currentPage;
   const plan=documentLesson.plan(blocks,blocks[2],canvas);
   if(plan.frames.some(f=>f.block.type==='teacher_note'||!f.source_image_ref||!f.narration_bullets.length))throw Error('Invalid scene');
   const items=['Hold a thread in a horizontal line.','Compare the two shapes.'].map(text=>({text,type:'body_paragraph'}));
   return documentLesson.plan(items,items[0],canvas).frames.map(f=>f.kind)
  });
  assert.deepEqual(presets,['line_geometry_3d','split_compare_3d']);
  console.log('PDF blocks, source references, presets and playback passed');
  if(process.argv.includes('--ocr')){
   const png=await p.evaluate(()=>paper.toDataURL().split(',')[1]);
   await p.setInputFiles('#file',{name:'scan.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
   await p.waitForFunction(()=>!scanning,null,{timeout:95000});
   await check('#docBlocks');
   console.log('Image OCR passed')
  }
  await p.evaluate(()=>{choosePath(2);read7('jesc1',2)});
  await p.setInputFiles('#chapterFile',file);
  await p.waitForSelector('.book13 .docRow',{timeout:45000});
  await check('.book13');
  assert.deepEqual(errors,[]);
  console.log('Chapter upload passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
