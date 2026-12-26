(()=>{
const {books,cb}=schoolData,root=$('school'),portal='https://ncert.nic.in/textbook.php',syllabus='https://cbseacademic.nic.in/curriculum_2027.html';
let catalog=[];
if(typeof backend!=='undefined'&&typeof fetch==='function')window.ncertCatalogReady=fetch(backend?'/api/ncert/catalog':'./ncert_manifest.json',{signal:AbortSignal.timeout(5000)}).then(r=>r.ok?r.json():null).then(items=>{
 if(!Array.isArray(items))return;
 catalog=items;
 if(grade&&!book)draw();
 return true
}).catch(()=>{});
function edition(item){
 const existing=books.find(b=>b.g===item.grade&&b.c===item.code&&!b.custom&&!b.strand&&b.rows.length===item.chapters);
 if(existing&&existing.rows.every(([title],j)=>Number(title.match(/^chapter[ -]*(\d+)/i)?.[1]||j+1)===j+1))return existing;
 return {g:item.grade,s:item.subject,c:item.code,t:item.title,textbook:true,
  rows:Array.from({length:item.chapters},(_,i)=>['Chapter '+(i+1),''])}
}
let grade=0,subject='',book=null,row=-1,pages=[],revision=0,reading='';
const $add=(p,tag,t='',cl='')=>{const e=document.createElement(tag);e.textContent=t;e.className=cl;p.append(e);return e};
const button=(p,t,f,chosen=false)=>{const e=$add(p,'button',t,chosen?'primary':'outline');e.type='button';e.onclick=f;return e};
const link=(p,t,url)=>{let e=$add(p,'a',t+' ↗');e.href=url;e.target='_blank';e.rel='noopener noreferrer';return e};
const label=()=>book?'Class '+grade+' • '+subject+' • '+book.t+(row<0?'':' • '+book.rows[row][0]):'';
let pdf9,numbered=false;
function releasePdf(){numbered=false;pdf9?.destroy();pdf9=null}
const stopReading=()=>{window.halt10?.();document.querySelectorAll('#school audio').forEach(a=>a.pause());pause()};
function move(g,s='',b=null,i=-1){
 if(s&&!b){
 const options=books.filter(x=>x.g===g&&x.s===s&&!x.custom&&!x.strand);
 const editions=catalog.filter(x=>x.grade===g&&x.subject===s);
 if(options.length===1){
  const match=editions.find(x=>x.code===options[0].c)||editions[0];
  b=match?edition(match):options[0]
 }else if(!options.length&&editions.length)b=edition(editions[0]);
 }
 stopReading();grade=g;subject=s;book=b;row=i;releasePdf();pages=[];revision++;reading='';draw();(row>=0?root.querySelector('.chapterpanel')||root:root).scrollIntoView({block:'start',behavior:'instant'})
}
const hook=window.onPage;
window.onPage=tab=>{
 hook(tab);
 if(tab!=='catalog')stopReading();
 else if(!root.childElementCount||root.dataset.key!==lang+'-'+schoolMode()||
  pdf9&&Number(root.querySelector('.book13 .pages7')?.dataset.pageIndex)!==pdfPaging.state(pdf9).activePageIndex)draw();
 if(tab==='book'||tab==='sign')context(tab);
 if(tab==='book')refreshScan()
};
function context(tab){
 let el=$(tab+'Trail');el.replaceChildren();el.hidden=!book;if(!book)return;
 $add(el,'strong',label());button(el,'Back to book',()=>nav('catalog'));
}
const classLabel=()=>tr('Class','कक्षा','ತರಗತಿ','வகுப்பு');
window.clearGrade8=()=>{grade=0;subject='';book=null;row=-1;releasePdf();pages=[];revision++;reading='';draw()};
function draw(){window.halt10?.();
 $('unfiltered8').hidden=!!grade;$('hubAsk').hidden=!!grade;
 root.classList.toggle('focused8',!!grade);root.classList.toggle('hindi8',subject==='Hindi');

 root.dataset.key=lang+'-'+schoolMode();root.replaceChildren();
 let top=$add(root,'div','','apart');$add(top,'h2',tr('Choose your class','अपनी कक्षा चुनें','ನಿಮ್ಮ ತರಗತಿ ಆಯ್ಕೆಮಾಡಿ','உங்கள் வகுப்பைத் தேர்ந்தெடுக்கவும்'));
 if(grade)button(top,'All classes',()=>move(0));else link(top,'CBSE 2026–27',syllabus);
 let grid=$add(root,'div','','classgrid');
 for(let i=1;i<13;i++){let b=button(grid,classLabel()+' '+i,()=>move(i),grade===i);b.setAttribute('aria-pressed',grade===i)}
 $('kicker').textContent='Open questions   /   Visual lessons   /   CBSE';
 if(!grade&&!backend)window.chapterFolder?.($add(root,'div','','links'),()=>catalog);
 if(!grade){$add(root,'p','Pick a class to open subjects, books and study notes. Or go straight to an interactive lesson.');for(const g of [5,10]){let t=$add(root,'div','','apart');$add(t,'h3','Class '+g+' · Visual lessons');button(t,'All subjects →',()=>move(g));pickGrade(root,g)}return}
 const editions=catalog.filter(x=>x.grade===grade);
 const allBooks=books.filter(x=>x.g===grade);
 const list=allBooks.filter(x=>!(x.custom&&allBooks.some(y=>y.s===x.s&&!y.custom))&&!(x.actual&&allBooks.some(y=>y.c===x.c&&y.s===x.s&&!y.actual))),subjects=[...new Set([...list.map(x=>x.s),...editions.map(x=>x.subject)])].sort(window.subjectOrder);
 if(!subject){const more=$add(root,'div','','choose5');$add(more,'h3','Select a subject');const flow=$add(more,'div','','sub5');
 for(const s of subjects){
 let subset=list.filter(b=>b.s===s),total=subset.reduce((n,b)=>n+b.rows.length,0);
 const b=button(flow,'',()=>move(grade,s));$add(b,'small',({'Mathematics':'∑','Science':'⚗','English':'Aa','Social Science':'◎','Hindi':'अ','Kannada':'ಕ','Physics':'λ','Biology':'♧','Chemistry':'⚛','Physical Education':'↗','Arts':'✎','Economics':'₹'})[s]||'▤');
 const body=$add(b,'span');$add(body,'strong',s);$add(body,'span',!subset.length?'NCERT':subset.every(x=>x.custom)?'Guided study':'');
 }
 if(grade===5)$add(root,'p','Science and Social Science organise the chapters of Our Wondrous World by theme. Kannada activities are supplementary.','foot');
 }
 let navs=$add(root,'div','','pad');
 if(subject){
 button(navs,'← All subjects',()=>move(grade));$add(navs,'strong','Class '+grade+'   /   '+subject);
 let picker=$add(navs,'select');picker.ariaLabel='Change subject';for(let s of subjects)picker.add(new Option(s,s,false,s===subject));picker.onchange=()=>move(grade,picker.value)
 }
 let extras=$add(root,'details'),sum=$add(extras,'summary',grade>=9?'All listed CBSE subjects & syllabus links':'More subjects & official books');
 if(subject)extras.hidden=true;let more=$add(extras,'div','','links');
 link(more,'NCERT textbook portal',portal);link(more,'CIET Class '+grade,'https://ciet.ncert.gov.in/audio-books?class='+grade);
 for(let [t,u] of new Map(cb[grade]||[]))link(more,t,u);
 for(const [s,[url,terms]] of Object.entries(window.topicPages?.[grade]||{})){
 const match=subject&&(s===subject||s.startsWith(subject+' '));
 const panel=$add(match?root:extras,'details');$add(panel,'summary',s+' · CBSE '+(grade>10?'XI–XII':grade)+' syllabus pages');
 const items=$add(panel,'div','','links');
 for(const [term,page] of Object.entries(terms))link(items,term+' · p. '+page,url+'#page='+page)
 }
 if(!subject)return
 const available=editions.filter(x=>x.subject===subject);
 if(available.length){
  const bar=$add(root,'div','','links'),label=$add(bar,'label','NCERT textbook ');
  const pick=$add(label,'select');pick.ariaLabel='NCERT textbook';pick.style.maxWidth='100%';
  pick.add(new Option('Choose textbook and language',''));
  for(const b of available)pick.add(new Option(b.title+' · '+b.chapters+' chapters',b.code,false,b.code===book?.c));
  pick.onchange=()=>{const b=available.find(x=>x.code===pick.value);if(b)move(grade,subject,edition(b))};
  if(!book&&!list.some(b=>b.s===subject))return;
  if(!book)$add(bar,'small','Select an edition above for the complete textbook chapter list.');
 }
 if(!book){
 if(grade===7&&subject==='Science')button(root,'Solar system · Earth, Moon and Sun',()=>move(7,'Science',books.find(x=>x.c==='gecu1'),11),true);
 for(const item of list.filter(x=>x.s===subject)){
 const group=$add(root,'section','','books8');$add(group,'h3',item.t);
 const stack=$add(group,'div','','stack8');item.rows.forEach(([t],j)=>button(stack,(j+1)+' · '+t,()=>move(grade,subject,item,j)))
 }
 return;
 }else{
 const bar=$add(root,'div','','links');if(list.filter(x=>x.s===subject).length>1)button(bar,'Books',()=>move(grade,subject));$add(bar,'h3',book.t);
 if(!book.custom)link(bar,'NCERT textbook',book.c?portal+'?'+book.c+'=0-'+({jeff1:9,fees1:14,aejm1:13,iemh1:15,iebe1:11}[book.c]||book.rows.length):portal);
 if(grade>=9&&subject!=='Hindi'){const syllabusRow=(cb[grade]||[]).find(([s])=>s===subject||s.startsWith(subject+' '));if(syllabusRow)link(bar,'CBSE syllabus',syllabusRow[1])}
 if(book.a&&subject!=='Hindi')link(bar,'CIET audio index','https://ciet.ncert.gov.in/audio-book/'+book.a);
 const shelves=$add(root,'div','','both'),items=$add(shelves,'div','','chapters');
 book.rows.forEach(([t,u],i)=>{let b=button(items,t.match(/^(Chapter|Unit|Project|पाठ|\d)/i)?t:(i+1)+'. '+t,()=>move(grade,subject,book,i),i===row);if(i===row)items.scrollTop=b.offsetTop-20});
 let panel=$add(shelves,'div','','chapterpanel');
 if(row<0){$add(panel,'h3','Pick a chapter, unit or audio track');$add(panel,'p','Listen to an available recording or add the matching chapter PDF to find passages by page. You can also ask a question in your lesson language.')}
 else chapter(panel);
 }
 $add(root,'p','Source guide · NCERT and CIET listings include different editions, language versions and supplementary tracks. Some books have partial coverage. Check your school’s edition and CBSE syllabus for assessed topics.','foot')
}
const words=s=>s.toLowerCase().match(/[\p{L}\p{M}\d]+/gu)||[];
const stopWords=new Set('a about after an are and at by can do explain for from how in is it of on or please tell the to what when which who why with me this my class chapter unit part lesson'.split(' '));
function tokens(s){return [...new Set(words(s).filter(w=>!stopWords.has(w)&&w.length>1))]}
const tags=[['acid','base','salts'],['cell'],['bond'],['chemical reaction'],['counting'],['circuit'],['electricity'],['senses'],['food chain'],['fraction','equal share'],['addition','add '],['plant','flower'],['habitat'],['time','clock','day?'],['times','multiplication'],['zero','integer'],['equation','algebra'],['sound'],['gravity'],['heredity'],['life processes','circulat'],['reflection','light','mirror'],['living creature'],['magnet'],['force'],['plant','life processes'],['shape','round'],['earth','space','solar'],['states of water','matter'],['trigonometr'],['water','rain']];
function chapter(p){
 const [title,url]=book.rows[row];$add(p,'h3',title);
 const note10=newNotes[book.ids?.[row]];
 const downloads=$add(p,'div','','links chapterDownloads');
 const slot=$add(p,'div','','slot10');
 const reader=schoolMode()===0;
 const show10=(list,source)=>{
 window.halt10?.();slot.replaceChildren();
 if(reader)window.follow10(slot,title,list,source);
 };
 if(reader&&note10)show10([note10.slice(3,5).join('\n\n')],'Luma study guide');
 if(reader&&!note10)show10([title],'Title only · add the chapter below');
 const tools10=$add(p,'div','','links tools10');
 if(reader&&book.c==='gecu1'&&row===11){
 button(tools10,'Watch six signs',()=>{schoolPlayer('Space · ISL vocabulary');const v=$add($('media'),'video');v.controls=true;v.playsInline=true;v.src='./sign-reel10.mp4';v.play().catch(()=>{});link($('media'),'Download practice video','./sign-reel10.mp4').download='Luma-Sign-and-Read.mp4'},true);
 button(tools10,'Practise Earth · Sun · Moon',()=>{show10(['Earth. Sun. Moon. Star. Day. Night.'],'Key signs');slot.querySelector('button').click()});
 }
 if(reader&&note10)button(tools10,'Read study guide',()=>{show10([note10.slice(3,5).join('\n\n')],'Luma study guide');slot.scrollIntoView({block:'start',behavior:'instant'})});
 const upload10=button(tools10,'Add full chapter PDF',()=>file.click(),!note10);
 const loading10=$add(p,'small','');loading10.role='status';
 const deck=$add(p,'div','','book13');
 const originalFirst=()=>{slot.before(loading10,deck);tools10.hidden=true;field.hidden=true;file.hidden=true;
  if(!p.querySelector('.changeSource'))button(p,'Use a different chapter file',()=>{tools10.hidden=false;field.hidden=false;file.hidden=false}).classList.add('changeSource')};
 if((book.c==='gecu1'&&row===9)||(book.c==='jesc1'&&row===4))button(tools10,'Photosynthesis lab',()=>plant11(),true);
 window.depthPane(p,book,row);
 const known=book.ids?.[row]!=null;
 if(!known&&!reader&&!pages.length){
 const note=$add(p,'section','','read5');
 $add(note,'strong','Read with the recording');
 $add(note,'p','Read the local chapter below or add your own PDF. You can also paste a passage to watch it with narration.');
 }
 
 window.chapterReader?.(p,book,row);
 if(url){
 const audioBox=$add(p,'section','','audio9');
 $add(audioBox,'strong','Full CIET recording');
 $add(audioBox,'p',known?'Follow the study notes above or add the PDF for the full text. The summary is shorter than this recording.':'Use the page controls to follow along at your own pace.');
 const a=$add(audioBox,'audio');a.onplay=()=>{window.halt10?.();pause();window.endMovie?.()};a.controls=true;a.preload='none';a.src='https://ciet.ncert.gov.in'+url;a.setAttribute('aria-label',title);
 a.onerror=()=>{if(a.isConnected){a.remove();$add(p,'p','Audio could not load here. Use the CIET audio index above.')}};
 }
 let controls=$add(p,'div','','links');if(schoolMode()===0&&subject!=='Hindi')button(controls,'Sign & ask',()=>nav('sign'));button(controls,'Scan a question',()=>nav('book'));
 const related=tags.flatMap((terms,i)=>terms.some(t=>title.toLowerCase().includes(t))?[i]:[]);
 const direct=window.depthLinks(book,row);if(direct.length)related.splice(0,related.length,...direct);
 if(book.a===166&&row===7)related.splice(0,related.length,28,30);
 for(let k=related.length-1;k>=0;k--)if(courses[related[k]]?.grade!==grade||subject==='Hindi')related.splice(k,1);
 if(related.length){let quick=$add(p,'div','','links');button(quick,'▶ Visual lesson',()=>scenePlay(related[0]),true);button(quick,'Theory & quiz',()=>schoolLesson(related[0]));controls.after(quick);$add(p,'small','Related Luma lessons');let l=$add(p,'div','','pad');for(let i of related)button(l,schoolTitle(i),()=>schoolLesson(i))}
 if(related.length)button(p,tr('Explain a key idea','एक विचार समझाएँ','ವಿವರಿಸಿ','விளக்கவும்'),()=>{$('schoolQ').value=courses[related[0]].title[0];respond('schoolQ','schoolReply')});
 let field=$add(p,'label','Add your chapter PDF, TXT or JSON for page references');field.htmlFor='chapterFile';let file=$add(p,'input');file.id='chapterFile';file.type='file';file.accept='.pdf,.txt,.json';

 const recording=p.querySelector('.audio9');if(recording){recording.style.position='sticky';recording.style.top='74px';recording.style.zIndex='2'}
 function renderPages(){
  const cards=document.createElement('div');
  window.pages7?.(deck,pages,pdf9,numbered,(index,text)=>{
   cards.replaceChildren();
   if(text===null){
    stopReading();slot.replaceChildren();
    const reply=p.querySelector('#schoolReply');
    if(reply){reply.pending?.abort();reply.seq=(reply.seq||0)+1;reply.replaceChildren()}
    return
   }
   if(reader)show10([text],'Page '+(index+1)+' of '+pages.length);
   if(text)window.studyDeck(cards,[text],true,index)
  });
  deck.append(cards);
  if(!pdf9&&pages.some(x=>x.trim()))window.studyDeck(cards,pages,numbered)
 }
 if(pages.length)renderPages();
 let status=$add(p,'small',reading||'Processed on this device. PDFs up to 12 MB and 100 pages.');status.role='status';
 if(recording)recording.after(field,file,status)
 file.onchange=()=>loadChapter(file.files[0],true);
 const showPages=()=>{
 if(reader){
 show10(pages,'Chapter text · '+pages.length+' page(s)');
 if(!pages.some(x=>x.trim()))$add(slot,'p','Image-only PDF. Original pages are below. Paste text to use Sign & read.');
 }
 };
 if(pages.length&&!pdf9)showPages();
 const initial=revision;
 const library=window.chapterLibrary?.(tools10,book,row,loadChapter,()=>slot.isConnected&&initial===revision&&!pages.length,loading10,()=>catalog);
 const ref=library?.ref||'',chapterNo=Number(ref.slice(-2));
 const entry=catalog.find(x=>x.code===ref.slice(0,-2)&&x.grade===grade);
 const mapped=/^[a-l][a-z0-9]{2,20}\d{2}$/.test(ref)&&chapterNo>0&&
  (entry?chapterNo<=entry.chapters:!catalog.length&&!!book.c&&!book.custom);
 if(mapped){
  const pdf=link(downloads,'Download chapter PDF', 'https://ncert.nic.in/textbook/pdf/'+ref+'.pdf');
  pdf.className='outline';pdf.title='Open '+ref+'.pdf on NCERT in a new tab';
 }else link(downloads,'Find textbook on NCERT',portal);
 button(downloads,'Scan downloaded PDF',()=>{nav('book');$('upload').click()});
 $add(downloads,'small',mapped?'If the PDF opens in a new tab, save it there. Return here to scan it or use Add full chapter PDF to read it.':'Choose the matching NCERT textbook and chapter for a direct PDF link.');
 if(pages.length){loading10.textContent=reading;originalFirst()}
 if(reader)button(tools10,'Paste chapter text',()=>{
 const box=$add(slot,'div','','paste10'),input=$add(box,'textarea');input.placeholder='Paste text here';input.rows=5;input.maxLength=200000;
 button(box,'Read pasted chapter',()=>{if(input.value.trim())show10([input.value.trim()],'Your text')},true);input.focus()
 });
 async function loadChapter(f,remember=false,libraryCopy=false){
 if(!f||!slot.isConnected)return;
 loading10.textContent='Reading chapter…';let ver=++revision;releasePdf();pages=[];reading='';deck.replaceChildren();let doc;
 try{
 if(f.size>(libraryCopy?50331648:12582912))throw Error();
 let data=[],description=f.name;status.textContent='Reading…';
 if(/\.json$/i.test(f.name)){
  const entry=await window.readChapterJSON(f,book.g,library.ref);
  data=entry.pages;description=entry.title+' · '+entry.source
 }else if(/\.txt$/i.test(f.name))data=window.textSections(await f.text());
 else{
 doc=await pdfPaging.open(f,libraryCopy?500:100);
 data=Array(doc.numPages).fill('');
 }
 if(!doc&&!data.length)throw Error();if(!slot.isConnected)return;if(ver===revision){pdf9=doc;numbered=!!doc||/\.json$/i.test(f.name);doc=null}
 if(ver===revision){pages=data;renderPages();status.textContent=reading=data.length+(numbered?' pages · ':' sections · ')+description;loading10.textContent=reading;
 originalFirst();if(reader&&!pdf9)showPages();
 if(remember)await library?.save(f);
 if(remember&&deck.isConnected)deck.scrollIntoView({block:'start'})}
 }catch{if(ver===revision)loading10.textContent=status.textContent='Choose a PDF, TXT or matching chapter JSON up to 12 MB and 100 pages.'}finally{doc?.destroy()}
 };
 let form=$add(p,'form','','askline'),q=$add(form,'input');q.id='schoolQ';q.placeholder=tr('Ask about this chapter','इस अध्याय से पूछें','ಈ ಪಾಠದ ಬಗ್ಗೆ ಕೇಳಿ','இந்தப் பாடம் பற்றி கேளுங்கள்');q.setAttribute('aria-label',q.placeholder);q.required=true;q.maxLength=600;
 let submit=$add(form,'button',tr('Ask','पूछें','ಕೇಳಿ','கேள்'),'primary');submit.type='submit';
 if(subject==='Hindi'){q.placeholder='इस पाठ के बारे में पूछें';submit.textContent='पूछें'}
 const result=$add(p,'div','','reply');result.id='schoolReply';result.role='status';
 q.oninput=()=>{result.seq=(result.seq||0)+1;result.replaceChildren();pause()};form.onsubmit=e=>{e.preventDefault();respond('schoolQ','schoolReply')};
 if(book.ids){const action=$add(p,'div','','links');
 const tags=subject==='Hindi'?['सार बताइए','लेखक कौन हैं?','मुख्य प्रश्न']:['Explain this chapter','Give an example','Quiz question'];
 if(subject==='Hindi'&&!book.authors)tags.splice(1,1);
 for(let prompt of tags)button(action,prompt,()=>{q.value=prompt;respond('schoolQ','schoolReply')});
 const pane=p.querySelector('.read5');if(pane)pane.after(form,action,result)
 }
 if(row+1<book.rows.length)button(p,'Next entry →',()=>move(grade,subject,book,row+1));
}
function passages(q){
 const terms=tokens(q.normalize('NFKC'));if(!terms.length)return [];
 const hits=[];
 pages.forEach((s,i)=>{
 if(pdf9&&i!==pdfPaging.state(pdf9).activePageIndex)return;
 const a=s.replace(/\s+/g,' ').split(/(?<=[.!?।])\s+/u).flatMap(v=>v.match(/.{1,500}/gu)||[]);
 for(let j=0;j<a.length;j++){
 let set=new Set(words(a[j])),score=terms.filter(w=>set.has(w)).length;
 if(score>=Math.max(Math.min(terms.length,2),Math.ceil(terms.length*.55)))hits.push({score,i:i+1,text:a.slice(j,j+2).join(' ').slice(0,650)})
 }
 });return hits.sort((a,b)=>b.score-a.score).slice(0,2)
}
window.schoolSearch=(el,q)=>{
 if(!book||row<0||!pages.length||el.id!=='schoolReply')return false;
 let hits=passages(q);if(!hits.length){el.textContent='I could not find enough evidence on the loaded pages. Try keywords from the page or select a passage.';return true}
 output(el,tr('From your chapter','आपके अध्याय से','ನಿಮ್ಮ ಪಾಠದಿಂದ','உங்கள் பாடத்திலிருந்து'),hits.map(h=>(numbered?'p. ':'§ ')+h.i+' · '+h.text),label()+' • Original document language');
 if(backend)window.schoolStatus12?.then(s=>{if(s?.local&&el.isConnected)button(el,'Simplify with Ollama',async()=>{
 const token=el.seq;const ok=await window.schoolLocal(q,el,token,hits.map(h=>(numbered?'p. ':'§ ')+h.i+' '+h.text).join(' '));if(ok&&token===el.seq)$add(el,'small',(numbered?'Source pages · ':'Source sections · ')+hits.map(h=>h.i).join(', '));if(!ok)toast(el.failure||'The original passage is still visible.')
 })});
 return true
};
window.schoolLocal=async(q,el,seq,excerpt='')=>{
 if(!backend)return false;
 el.pending?.abort();
 const controller=el.pending=new AbortController(), language=lang;
 if(el.id==='response'&&window.cancelDemo)window.cancelDemo.hidden=false;
 const timeout=setTimeout(()=>controller.abort(),65000);
 const stale=()=>el.seq!==seq||lang!==language||el.pending!==controller;
 const cloud=!!$('vertex7')?.checked&&el.id==='response'&&(await window.schoolStatus12)?.primary!=='gemini';
 const hdr={'Content-Type':'application/json'};
 if(cloud)hdr['X-Luma-Provider']='vertex';
 try{
 const available=await window.schoolStatus12;
 const gemini=!cloud&&available?.primary==='gemini';
 if(!cloud){
  if(stale())return true;
  if(available?.error){el.failure=available.error;return false}
  if(['restricted','missing-key'].includes(available?.primary)){el.failure=window.providerConfig(available.primary);return false}
  if(!gemini&&available?.local===false)return false;
  if(excerpt&&!available?.local){el.failure='Document kept private. Use a prepared lesson or ask using a topic only.';return false}
 }
 const r=await fetch('/api/school-help',{method:'POST',headers:hdr,body:JSON.stringify({question:q.slice(0,600),profile:schoolMode(),context:el.id==='schoolReply'?label().slice(0,300):'',language,excerpt}),signal:controller.signal});
 const d=await r.json().catch(()=>null);if(stale())return true;
 if(!r.ok){
  const message=d?.error?.message||d?.message||d?.detail;
  el.failure=(gemini||cloud)&&typeof message==='string'
   ?'Gemini '+r.status+' · '+message:window.providerError(r.status,message);
  if(!cloud)return false;
  el.textContent='Google Cloud unavailable · '+el.failure+' Untick Adult lab for offline lessons.';return true
 }
 if(d.provider!==(cloud?'vertex':gemini?'gemini':'local')||!Array.isArray(d.steps)||!d.steps.length||d.steps.some(x=>typeof x!=='string'||!x.trim()))throw Error();
 el.dataset.cue=d.cue||'';if(d.labels?.length===3)el.dataset.visual='flow7'+JSON.stringify(d.labels);else if(d.cue==='plant')el.dataset.visual='plant12';
 delete el.failure;
 output(el,(d.cached?'Cached · ':'')+(cloud?'Google Cloud · Adult lab':gemini?'Gemini':excerpt?'Simplified passage · Ollama':'Ollama'),d.steps,excerpt?'Based on the supplied text · Verify against the original':(d.cached?'Cached answer':'Generated answer')+' · Check with your teacher');return true
 }catch{
 if(stale())return true;
 el.failure=controller.signal.aborted?window.providerError(504):'Server unreachable or invalid response. Check the connection and retry.';
 if(cloud)el.textContent='Google Cloud unavailable · '+el.failure;
 return cloud
 }finally{clearTimeout(timeout);if(el.pending===controller){el.pending=null;if(el.id==='response'&&window.cancelDemo)window.cancelDemo.hidden=true}}
};
window.schoolEnd=(el,q)=>{
 el.textContent=tr('I couldn’t verify this in my lessons. Try a chapter PDF or ask your teacher.','पाठ में उत्तर नहीं मिला। अध्याय की PDF जोड़ें या शिक्षक से पूछें।','ಪಾಠದಲ್ಲಿ ಉತ್ತರ ಸಿಗಲಿಲ್ಲ. PDF ಸೇರಿಸಿ ಅಥವಾ ಶಿಕ್ಷಕರನ್ನು ಕೇಳಿ.','பாடத்தில் பதில் கிடைக்கவில்லை. PDF சேர்க்கவும் அல்லது ஆசிரியரிடம் கேளுங்கள்.');
 const l=$add(el,'div','','links');button(l,'School library',()=>nav('catalog'));link(l,'Official textbooks',portal);
 const terms=tokens(q);
 let ranks=books.flatMap(b=>b.rows.map(([t],i)=>({b,i,t,score:tokens(t).filter(w=>terms.includes(w)).length}))).filter(x=>x.score).sort((a,b)=>b.score-a.score||Number(b.b.g===grade)-Number(a.b.g===grade));
 for(let {b,i,t} of ranks.slice(0,3))button(l,'Class '+b.g+' · '+t,()=>{nav('catalog');move(b.g,b.s,b,i)})
};
window.askDepth=(el,q)=>window.askNotes(el,q,book,row);
window.goNote=i=>{let b=books.find(b=>b.ids?.includes(i));if(b){nav('catalog');move(b.g,b.s,b,b.ids.indexOf(i))}};
for(let g=1;g<=12;g++)button($('home5').lastElementChild,'Class '+g,()=>{choosePath(2);move(g)});
window.chapter8=(el,q)=>window.explain8?.(el,q,book,row);
window.schoolContext=label;
window.read7=(code,n)=>{const item=catalog.find(x=>x.code===code);let b=books.find(x=>x.c===code&&!x.strand);if(item&&(!b||n>b.rows.length))b=edition(item);if(b&&n>0&&n<=b.rows.length){nav('catalog');move(b.g,b.s,b,n-1)}};

window.schoolDraw=draw;
window.pickConcept=()=>{
 const shell=$('picker5');shell.replaceChildren();let bar=$add(shell,'div','','apart');$add(bar,'h2','Jump to a concept');button(bar,'Close',()=>shell.close());
 const grid=$add(shell,'div','','jump5');
 const cols=['Class','Subject','Chapter or concept'].map(t=>{let section=$add(grid,'section');$add(section,'h3',t);return $add(section,'div')});
 function setGrade(g){
 cols.forEach(c=>c.replaceChildren());
 for(let v=1;v<=12;v++)button(cols[0],'Class '+v,()=>setGrade(v),v===g);
 const list=books.filter(x=>x.g===g),subjects=[...new Set(list.map(x=>x.s))].sort(window.subjectOrder);
 function setSubject(sub){
 cols[1].replaceChildren();cols[2].replaceChildren();
 for(const s of subjects)button(cols[1],s,()=>setSubject(s),sub===s);
 for(const r of courses.filter(r=>r.grade===g&&(sub==='Science'&&r.subject!=='Maths'||sub==='Mathematics'&&r.subject==='Maths'))){
 button(cols[2],'▶ '+schoolTitle(r.id),()=>{shell.close();schoolLesson(r.id)})
 }
 for(let b of list.filter(x=>x.s===sub)){
 $add(cols[2],'strong',b.t);b.rows.forEach(([t],j)=>button(cols[2],t,()=>{shell.close();nav('catalog');move(g,sub,b,j)}))
 }
 }
 setSubject(g===grade&&subjects.includes(subject)?subject:subjects[0])
 }
 setGrade(grade||5);shell.showModal()
};

})();
