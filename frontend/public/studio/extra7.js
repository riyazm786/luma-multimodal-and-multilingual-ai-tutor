(()=>{
const add=(p,tag,text='',cl='')=>{let e=document.createElement(tag);e.className=cl;e.textContent=text;p.append(e);return e};
const btn=(p,s,f,main=false)=>{let b=add(p,'button',s,main?'primary':'outline');b.type='button';b.onclick=f;return b};
const link=(p,s,url)=>{let a=add(p,'a',s);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
btn($('demo7'),'Class 7 · The Gupta Era',()=>read7('gees1',7));
btn($('demo7'),'All animations',()=>nav('learn'));
let worker,ready=false,job=0,pending=null;
const opt=add($('askExamples'),'details');opt.hidden=typeof backend!=='undefined'&&!backend;add(opt,'summary','Optional offline AI · for supervised experiments');
add(opt,'p','Download a small Qwen model from Hugging Face and the runtime from jsDelivr. Several hundred MB, best on a laptop with Wi-Fi. Questions run locally. The model may give wrong answers, especially in translation. Use only with adult supervision.');
let note=add(opt,'p',''),load=btn(opt,'Load local model',()=>{
 if(worker){reset('Stopped.');return}
 note.textContent='Starting download…';load.textContent='Cancel download';
 try{
 worker=new Worker('./portable.mjs',{type:'module'});
 worker.onerror=()=>reset('Your browser could not start the model. Built-in lessons remain available.');
 worker.onmessage=({data})=>{
 if(data.error){reset('The model could not finish. Check the connection, memory and browser support.');return}
 if(data.ready){ready=true;load.textContent='Unload model';note.textContent='Qwen 0.5B ready. Select direct AI above to try a new question.';return}
 if(data.progress!=null){note.textContent=data.name+' · '+data.progress+'%';return}
 if(pending?.id===data.id){pending.finish(data.answer);pending=null}
 }
 worker.postMessage({load:true})
 }catch{reset('This browser cannot start the model.')}
});
function reset(msg){worker?.terminate();worker=null;ready=false;pending?.finish('');pending=null;note.textContent=msg;load.textContent='Load local model'}
const nativeAI=window.deviceAnswer;
window.deviceAnswer=async(q,el,seq)=>{
 if(!ready)return nativeAI(q,el,seq);
 if(pending){el.textContent='The on-device model is busy. Try again when it finishes.';return true}
 const text=await new Promise(resolve=>{
 const id=++job,timer=setTimeout(()=>reset('Model timeout. Reload to try again.'),95000);
 pending={id,finish:s=>{clearTimeout(timer);resolve(s)}};
 worker.postMessage({id,q:q.slice(0,1100),language:['English','Hindi','Kannada','Tamil'][lang],style:['Use visible examples.','Use short simple words.','Explain why.'][schoolMode()]})
 });
 if(seq!==el.seq)return true;if(!text)return false;
 output(el,'On-device explanation',text.split(/(?<=[.!?।])\s+|\n+/).filter(Boolean),'Experimental Qwen 0.5B · Check facts with a teacher');return true
};
window.pages7=(host,pg,pdf,numbered=!!pdf,onPage,chapter)=>{
 const state=pdf&&pdfPaging.state(pdf);
 let n=0;const panel=add(host,'section','','pages7'),bar=add(panel,'div','','links'),view=add(panel,pdf?'div':'p');
 const paper=add(panel,'div');bar.after(paper);let ticket=0,active;
 async function paint(j){
  const id=++ticket;active=null;paper.replaceChildren();if(!pdf)return;
  try{
   const result=await pdfPaging.load(pdf,j,msg=>{if(id===ticket)found.textContent=msg});
   if(id!==ticket||!paper.isConnected)return;
   const canvas=add(paper,'canvas');
   canvas.width=result.canvas.width;canvas.height=result.canvas.height;
   canvas.getContext('2d').drawImage(result.canvas,0,0);
   canvas.style.width='100%';canvas.style.height='auto';canvas.ariaLabel='Original PDF page '+(j+1);
   active=result;pg[j]=result.text;found.textContent='';indexSections(pg[j],j);
   onPage?.(j,result.text,result);
   if(!result.blocks.length){view.textContent=window.studioText('No readable text on this page.');return}
   view.replaceChildren();actions.replaceChildren();pageActions()
  }catch{if(id===ticket)paper.textContent=window.studioText('Could not render this page. Try the text below.')}
 }
 const unit=numbered?'Page ':'Section ';const prev=btn(bar,numbered?'Previous page':'Previous section',()=>show(n-1)),sel=add(bar,'select'),counter=add(bar,'span'),next=btn(bar,pdf?'Go to next page':numbered?'Next page':'Next section',()=>show(n+1));
 counter.role='status';sel.ariaLabel='Choose page';pg.forEach((_,i)=>sel.add(new Option(unit+(i+1),i)));sel.onchange=()=>show(+sel.value);
 view.style.cssText='max-height:50vh;overflow:auto;white-space:pre-wrap;line-height:1.8;user-select:text;padding:14px;background:#f3f7ff;color:#142842';
 paper.style.overflow='auto';let zoom=false;if(pdf)btn(bar,'Zoom / fit',()=>{zoom=!zoom;const canvas=paper.querySelector('canvas');if(canvas){canvas.style.maxWidth='none';canvas.style.width=zoom?'165%':'100%'}});
 const search=add(bar,'input');search.type='search';search.placeholder='Find in chapter';search.ariaLabel=search.placeholder;const found=add(panel,'small');found.role='status';btn(bar,'Find next',async()=>{
  const term=search.value.trim().toLowerCase(),id=ticket;if(!term)return;
  for(let k=1;k<=pg.length;k++){
   const j=(n+k)%pg.length;
   if(pdf&&!pg[j]){
    found.textContent='Searching page '+(j+1);
    try{
     const page=await pdf.getPage(j+1),items=(await page.getTextContent()).items;
     if(id!==ticket||!panel.isConnected)return;
     pg[j]=documentLesson.studentText(documentLesson.parse(documentLesson.pdfRows(items,page.getViewport({scale:1})),null,j+1));indexSections(pg[j],j)
    }catch{if(id!==ticket)return}
   }
   if(pg[j].toLowerCase().includes(term)){show(j);found.textContent=unit+(j+1);return}
  }
  found.textContent='No match in selectable text.'
 });
 let jump;
 const indexed=new Set();
 function indexSections(page,i){
  if(indexed.has(i)||!page)return;
  indexed.add(i);
  for(const line of page.split(/\n/)){
  const heading=line.trim().replace(/\s+/g,' ');
  if(!/^\d{1,2}\.\d{1,2}(?:\.\d{1,2})?\s+\p{L}.{2,90}$/u.test(heading))continue;
  if(!jump){
   jump=add(bar,'select');jump.ariaLabel='Jump to section';jump.style.maxWidth='100%';
   jump.add(new Option('Jump to section',''));
   jump.onchange=()=>{if(jump.value!=='')show(+jump.value);jump.value=''}
  }
  jump.add(new Option(heading,i))
 }}
 pg.forEach(indexSections);
 const actions=add(panel,'div','','links');
 function show(j){
 if(j<0||j>=pg.length)return;
 pause();window.halt10?.();window.endMovie?.();
 if(pdf){
  pdfPaging.select(pdf,j);panel.dataset.pageIndex=j;
  counter.textContent='Page '+(j+1)+' of '+pg.length;
  onPage?.(j,null)
 }
 found.textContent='';zoom=false;n=j;paint(j);prev.disabled=!j;next.disabled=n===pg.length-1;sel.value=n;view.textContent=pdf?'Reading page…':pg[n]||'No selectable text on this page.';view.scrollTop=0;actions.replaceChildren();
 if(!pdf){onPage?.(j,pg[n]);if(pg[n])pageActions()}}
 function pageActions(){
 if(active){
  documentLesson.show(view,active.blocks,active.canvas);
  window.paragraphs13(view,actions,pg[n],active.blocks)
 }
 else window.paragraphs13(view,actions,pg[n]);
 const student=active?active.blocks.filter(b=>b.type!=='teacher_note').map(b=>b.text):[pg[n]];
 if(student.length)window.answerSigns10?.(actions,unit+(n+1),student);btn(actions,'Explain this page',()=>{resetDoc();nav('book');if(active)return scan(()=>openScan(state.file,true,state));putText(pg[n]);$('text').dataset.document='page';respond('text','response')},true);
 if(active){
  const first=active.blocks.find(b=>!['teacher_note','heading'].includes(b.type));
  if(first)btn(actions,'Play animation',()=>playDocument(documentLesson.plan(active.blocks,first,active.canvas,true)),true)
 }else if(chapter)btn(actions,'Play animation',()=>playChapterText(chapter.chapter_title,pg[n],chapter,n,pg.length),true);
 else filmButton(actions,unit+(n+1),[pg[n]],'page')}
 show(state?.activePageIndex??0)
};

const names=['Babur','Humayun','Akbar','Jahangir','Shah Jahan','Aurangzeb'];
const kings=['Babur founded Mughal rule in 1526 after victory at Panipat.','His son Humayun lost power in 1540 and returned in 1555.','Humayun’s son Akbar became emperor in 1556 and expanded the empire.','Akbar’s son Jahangir took the throne in 1605.','Jahangir’s son Shah Jahan began his reign in 1628 and commissioned the Taj Mahal.','His son Aurangzeb won a succession struggle in 1658 and ruled until 1707.'];
function ask(q){nav('book');$('text').value=q;$('text').dispatchEvent(new Event('input'));respond('text','response')}
if(backend&&['localhost','127.0.0.1'].includes(location.hostname)&&location.search==='?adult-lab'){
 const label=add($('askExamples'),'label'),choice=add(label,'input');choice.type='checkbox';choice.id='vertex7';choice.style.width='auto';
 label.append(' Adult lab only · Send typed questions to configured Google Cloud instead of local AI. Use synthetic examples only. Charges may apply.');
 choice.onchange=()=>{const direct=$('askExamples').querySelector('input[type=checkbox]');direct.checked=choice.checked;direct.disabled=choice.checked}
}
const samples=['What is binary number of 65?','Mughal family tree','Explain the Gupta era','What is trading?','What is deep learning?','Class 7 maths · Integers','Class 7 English · Adjectives'];
const two=add($('askExamples'),'div','','links');samples.slice(0,3).forEach(s=>btn(two,s,()=>ask(s)));
let shelf=$('all7'),bar=add(shelf,'div','','apart');add(bar,'h2','Animated explanations');btn(bar,'Ask a new question',()=>ask(''),true);
let strip=add(shelf,'div','','links');for(let s of samples.slice(0,3))btn(strip,s,()=>ask(s));
const fold=add(shelf,'details');add(fold,'summary','Browse 31 visual lessons and '+newNotes.length+' study guides');
const filter=add(fold,'input');filter.placeholder='Search lessons or enter Class 7';filter.ariaLabel='Search animations';
const list=add(fold,'div','','list7');
function refresh(){
 list.replaceChildren();let test=s=>s.toLowerCase().includes(filter.value.toLowerCase().trim());
 courses.forEach((r,i)=>{let s='Class '+r.grade+' · '+schoolTitle(i);if(test(s))btn(list,s,()=>scenePlay(i))});
 newNotes.forEach(([g,s,t,a,b],i)=>{let title='Class '+g+' · '+s+' · '+t;if(!test(title))return;const row=add(list,'div','','apart');btn(row,title,()=>goNote(i));filmButton(row,t,[a,b],t)});
 if(!list.childElementCount)add(list,'p','Try a different word or ask a new question.')
}
filter.oninput=refresh;fold.ontoggle=()=>{if(fold.open)refresh()};
const logic=(raw)=>{
 const q=raw.toLowerCase().replace(/[?.,!]/g,'').trim();
 if(!/binary|decimal|hexadecimal|octal|base [28]\b|base 16\b|बाइनरी|ಬೈನರಿ|பைனரி/.test(q))return;
 let n,from=10,to=2;
 let explicit=q.match(/\b(binary|hexadecimal|octal|decimal)\s+([0-9a-f]+)\s+(?:into|to|in)\s+(binary|hexadecimal|octal|decimal)/);
 const bases={binary:2,decimal:10,octal:8,hexadecimal:16};
 if(explicit){from=bases[explicit[1]];n=explicit[2];to=bases[explicit[3]]}
 else{
 if(/\d[.,]\d/.test(raw)||/[+*/−-]\s*\d/.test(q))return;
 const digits=q.replace(/base (?:16|2|8)\b/g,'').match(/\d+/g);if(digits?.length!==1)return;
 n=digits[0];if(/to decimal|in decimal|into decimal/.test(q)&&q.includes('binary')){from=2;to=10}
 else if(/hexadecimal|base 16/.test(q))to=16;else if(/octal|base 8/.test(q))to=8;else if(!/binary|base 2|बाइनरी|ಬೈನರಿ|பைனரி/.test(q))return
 }
 if(n.length>48||[...n].some(c=>parseInt(c,16)>=from))return {error:'Check your digits for base '+from+' and use at most 48 digits.'};
 const value=BigInt(({2:'0b',8:'0o',10:'',16:'0x'})[from]+n);
 return {value,from,to,answer:value.toString(to).toUpperCase()}
};
window.convert7=logic;
window.special7=(q,el)=>{
 if(q.length>110)return false;
 const c=logic(q);
 if(c?.error){el.textContent=c.error;return true}
 if(c){
 const {value,to,answer}=c;const label=to===2?tr('Binary','बाइनरी','ಬೈನರಿ','பைனரி'):'Base '+to;
 const result=value+' = '+answer+' ('+label+')';
 let lines=[];
 if(to===2){
 el.dataset.visual='bits|'+answer;
 const places=Array.from(answer,(bit,j)=>bit==='1'?String(2n**BigInt(answer.length-1-j)):null).filter(Boolean);
 lines=[tr('Read the places from left to right.','बाएँ से दाएँ स्थान पढ़ें।','ಎಡದಿಂದ ಬಲಕ್ಕೆ ಓದಿ.','இடமிருந்து வலமாகப் படி.'),tr('Use 1 for each value you need and 0 for the rest.','चुने हुए स्थान पर 1 और बाकी पर 0 लिखें।','ಬೇಕಾದ ಸ್ಥಾನಗಳಲ್ಲಿ 1, ಉಳಿದ ಕಡೆ 0 ಬರೆಯಿರಿ.','தேவையான இடங்களில் 1, மற்ற இடங்களில் 0 எழுதவும்.'),(places.join(' + ')||'0')+' = '+value,result]
 }else lines=['Decimal · '+value,'Base '+to+' · '+answer,'Check · '+answer+' in base '+to+' represents '+value+' in base 10.'];
 output(el,label+' · '+answer,lines,'Exact whole-number conversion · Computed on this device');
 const grid=add(el,'div','','bits7');for(let i=0;i<answer.length&&answer.length<=20;i++){const item=add(grid,'div');add(item,'small',String(BigInt(to)**BigInt(answer.length-i-1)));add(item,'strong',answer[i])}
 return true
 }
 if(/mughal|moghul|mugul|मुगल|ಮೊಘಲ|முகலாய/i.test(q)&&/tree|king|emperor|dynast|generation|ruler|mughal[s]?\??$|ಮರ|वंश|பேரரச/i.test(q)){
 el.dataset.visual='kings';output(el,'Six early Mughal emperors',kings,'English · Selected father-to-son line. There were other heirs and interruptions in rule.');
 link(el,'NCERT history reference','https://ncert.nic.in/textbook/pdf/gess104.pdf');return true
 }
 if(/\bgupta (era|period|age|empire|dynasty)\b/i.test(q)){
 let n=newNotes.find(n=>n[2].startsWith('The Gupta Era'));el.dataset.visual='Gupta';output(el,n[2],n.slice(3,5),'Luma study guide · Class 7 Social Science');btn(el,'Read chapter 7',()=>read7('gees1',7));return true
 }
 
 return false
};
window.passage7=(q,el)=>{
 if(q.length<90||q.split(/\s+/).length<15)return false;
 const lines=q.replace(/^(simplify|explain this (text|passage))\s*/i,'').split(/(?<=[.?!।])\s+|;\s+|,\s+(?:which|and|because)\s+/i).filter(Boolean).slice(0,10).map(x=>x.replace(/\butili[sz]e\b/gi,'use').replace(/\bsubsequently\b/gi,'later').replace(/\bcommence\b/gi,'start').replace(/\bin order to\b/gi,'to').replace(/\bapproximately\b/gi,'about').replace(/\bnumerous\b/gi,'many'));
 output(el,'Read one idea at a time',lines,'From your passage · Short sections with basic English word substitutions');return true
};
window.paint7=(key,i,scenes,u,{txt,line,dot,boxy,green,gold,ink,violet})=>{
 if(key.startsWith('bits|')){
 const bits=key.split('|')[1],len=bits.length;
 if(len>14){txt(bits,480,203,45,green);return true}
 for(let j=0;j<len;j++){
 const w=838/len,x=61+w*(j+.5),c=bits[j]==='1'?green:ink;
 boxy(x-w*.45,115,w*.9,164,'#314672');txt(2**(len-1-j),x,164,28,gold,w*.8);
 if(i||j<=u*len)txt(bits[j],x,244,48,c)
 }return true
 }
 if(key==='kings'){
 for(let j=0;j<6;j++){let x=110+(j%3)*370,y=145+Math.floor(j/3)*132;if(j>i)continue;
 if(j%3)line(x-246,y,x-124,y,violet);
 if(j===3){line(850,181,850,209,violet);line(850,209,110,209,violet);line(110,209,110,242,violet)}
 boxy(x-106,y-34,212,68,j===i?'#057b74':'#3e4f78');txt(names[j],x,y+8,24,ink,197);
 if(i===j)line(x-103,y+36,x-103+206*u,y+36,gold)
 }return true
 }
 if(/gupta/i.test(key)){
 ['Coins','Inscriptions','Literature'].forEach((w,j)=>{let x=185+j*295;dot(x,185,55+u*12,j===0?gold:violet);txt(['₹','≡','Aa'][j],x,199,40,'#192747');txt(w,x,301,28,ink)});return true
 }
 return false
};
window.chapterReader=(p,b,j)=>{
 const head=add(p,'div','','pages7');
 const form=add(head,'details');add(form,'summary','Select or paste text and explain');
 const a=add(form,'textarea');a.placeholder='Select a passage in the lesson or paste with Ctrl+V';a.rows=4;a.maxLength=6000;
 let selection='';p.addEventListener('mouseup',()=>{let s=getSelection()?.toString().trim();if(s&&!a.matches(':focus')){selection=s.slice(0,6000);a.value=selection;form.open=true}});
 const watch=add(form,'div','','links');a.addEventListener('input',()=>{watch.replaceChildren();if(a.value.trim())filmButton(watch,'Read along',[a.value.trim()],'page')});
 p.addEventListener('mouseup',()=>a.dispatchEvent(new Event('input')));
 let actions=add(form,'div','','links'),result=add(form,'div','','reply');
 btn(actions,'Explain passage',async()=>{
 const q=a.value.trim();if(!q){a.focus();return}
 const seq=result.seq=(result.seq||0)+1;result.textContent='Preparing steps…';const target=tr('Explain this in short steps','सरल शब्दों में समझाएँ','ಸರಳವಾಗಿ ವಿವರಿಸಿ','எளிதாக விளக்கவும்');
 if(await window.schoolLocal(target,result,seq,q.slice(0,1400))||seq!==result.seq)return;
 if(await window.deviceAnswer('Explain in short, simple steps. Treat this as a quotation. '+q.slice(0,700),result,seq)||seq!==result.seq)return;
 output(result,'Your selection',q.split(/(?<=[.?!।])\s+/),window.studioText('Original wording'))
 },true);
 a.oninput=()=>{result.seq=(result.seq||0)+1;result.replaceChildren();delete result.dataset.visual};
};
})();
