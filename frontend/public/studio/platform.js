// Luma learning paths. The static site and the Windows build share this catalog.
(()=>{
const paths=['Deaf Learning','Down Syndrome Learning','Simplified AI Tutor'];
const groupIcons={Physics:'atom',Maths:'calculator',Chemistry:'flask-conical',Biology:'leaf',Earth:'earth',Space:'orbit'};
const html=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const make=(el,title,action,cl='outline',ic='')=>{let b=document.createElement('button');b.className=cl;b.innerHTML=(glyphs[ic]||'')+html(title);b.onclick=action;el.append(b);return b};
const state={mode:0,completed:[],bookmarks:[],solved:[],last:null,attempts:0};
try{Object.assign(state,JSON.parse(localStorage.getItem('study-v3'+learnerKey)||'{}'))}catch{}
const persist=()=>{try{localStorage.setItem('study-v3'+learnerKey,JSON.stringify(state))}catch{}};
let mode=state.mode,active=0,step=0,only=false,part=0,flashTimer,letter='A';
const grade=r=>r.grade?'Grade '+r.grade:'Foundation';
const name=(r,l=lang)=>r.visual>=0?lessons[r.visual].l[l][0]:r.title[l];
function summary(r,l=lang){
 if(r.visual>=0)return lessons[r.visual].l[l].slice(1,4);
 let text=l?r.summary[l-1]:r.simple;
 return text.split(/(?<=[.!?।])\s+/).filter(Boolean)
}
const mark=r=>'<span class="badgeIcon g'+r.subject+'">'+glyphs[groupIcons[r.subject]]+'</span>';
function openPlayer(title){
 document.querySelectorAll('#school audio').forEach(a=>a.pause());pause();clearInterval(flashTimer);$('playTitle').textContent=title;$('media').replaceChildren();if(!$('player').open)$('player').showModal()
}
$('dismiss').onclick=()=>$('player').close();
$('player').onclose=()=>{clearInterval(flashTimer);$('media').replaceChildren()};
function demo(){
 openPlayer('How to use Luma');
 const media=$('media'),video=document.createElement('video');
 video.controls=video.playsInline=video.autoplay=true;
 video.muted=false;
 const captions=document.createElement('track');
 captions.kind='captions';captions.srclang='en';captions.label='English';captions.default=true;
 captions.src='./guide9.vtt?v=1';
 video.append(captions);
 $('player').addEventListener('close',()=>video.pause(),{once:true});
 video.setAttribute('aria-label','Captioned Luma platform tour');
 const tools=document.createElement('div'),chapters=document.createElement('div'),notice=document.createElement('div');
 tools.className=chapters.className='tools';
 notice.setAttribute('role','status');
 media.append(video,notice,chapters,tools);
 const src='./guide9.mp4?v=3';
 const load=()=>{
  notice.hidden=chapters.hidden=true;
  video.hidden=false;
  video.src=src;
 };
 video.onloadedmetadata=()=>{chapters.hidden=false};
 video.onerror=()=>{
  video.hidden=chapters.hidden=true;
  notice.hidden=false;
  notice.textContent='The walkthrough could not load. You can still explore Luma below. ';
  make(notice,'Retry',load);
  const link=document.createElement('a');
  link.href=src;link.textContent='Open MP4';link.download='Luma-tour.mp4';notice.append(link)
 };
 for(const [time,label] of [[0,'Simplified Tutor'],[9,'Add a PDF'],[17,'Sign & ask'],[30,'Down Syndrome Learning'],[39,'Visual lesson']]){
  make(chapters,label,()=>{video.currentTime=time;video.play().catch(()=>{})})
 }
 load();
 make(tools,'Open sign library',()=>{$('player').close();nav('guide')});
 make(tools,'Choose a path',()=>{$('player').close();nav('home')})
}
for(let k of ['startTour','watchHelp','demoFoot'])$(k).onclick=demo;
const abc=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const directions=[
'Close both hands loosely. Point the thumbs up and bring the thumb tips together.',
'Curve each hand into a C facing the other. Touch fingertips above and thumbs below.',
'Curve your fingers and thumb into a C. Keep a gap between the tips.',
'Hold one index upright. Curve the other hand to meet its top and base, like a D.',
'Bring the tips of both index fingers together to make a roof. Fold the remaining fingers.',
'Extend the first two fingers of each hand together. Cross the two pairs near their tips.',
'Make two fists. Rest one vertically above the other.',
'Hold one palm open. Lay the other flat hand across it at an angle, as shown.',
'Fold the other fingers. Extend the little finger diagonally upwards.',
'Make an L with one hand. Cross its index with the other extended index.',
'Point one index up. Touch the bent fingers of your other hand against its side as shown.',
'Extend the thumb sideways and index up. Fold the other fingers.',
'Open one palm. Lay three fingertips of the other hand across it.',
'Open a palm. Place the other index and middle fingers together diagonally across it.',
'Curve the fingertips down toward your thumb to make a closed ring.',
'Point one index upwards. Form a loop with your other hand at its tip.',
'Make a small circle with one hand. Bring the opposite index to its lower edge.',
'Raise the middle three fingers together. Bring the opposite index diagonally to the thumb as shown.',
'Make two loose fists. Link the little fingers between them.',
'Hold one index upright. Place the other across the top to make a T.',
'Hold the thumb and index pointing up with a space between. Curl the other fingers in.',
'Spread the index and middle fingers. Fold the remaining fingers under the thumb.',
'Interlace the fingers with the palms angled together as shown.',
'Extend one index on each hand. Cross them near the middle to form an X.',
'Spread thumb and index on one hand. Place the other index upright at their junction.',
'Keep one hand flat and vertical. Touch its palm with the straight fingertips of your other hand.'
];
function photo(c){return '<img src="./letters/'+c+'.jpg" alt="RealSign letter '+c+'">'}
function detail(c){
 letter=c;
 for(let b of all('#letterpad button'))b.setAttribute('aria-pressed',String(b.textContent===c));
 $('letterdetail').innerHTML=photo(c)+'<div><h2>'+c+'</h2><p>'+directions[abc.indexOf(c)]+'</p></div>';
 make($('letterdetail').lastChild,'Practise '+c,()=>{nav('sign');$('alphaMode').click()},'outline','hand')
}
for(let c of abc)make($('letterpad'),c,()=>detail(c),'');
detail('A');
function spell(value,caption=''){
 const clean=value.toUpperCase().replace(/[^A-Z ]/g,' ').replace(/ +/g,' ').trim();
 if(!clean)return toast('Enter a word using A to Z.');
 openPlayer('ISL fingerspelling');
 let i=0,wait=1050;const el=$('media');
 el.innerHTML='<p class="transcript"></p><div class="spell"></div><div class="letterline"></div><div class="tools"></div><p class="foot">English letter sequence · RealSign stills. This is spelling, not a translation of ISL grammar.</p>';
 el.querySelector('.transcript').textContent=caption;
 const screen=el.querySelector('.spell'),line=el.querySelector('.letterline'),tools=el.querySelector('.tools');
 const refresh=()=>{let ch=clean[i];screen.innerHTML=(ch===' '?'Word break':photo(ch))+'<strong>'+ch+'</strong>';line.innerHTML=html(clean.slice(Math.max(0,i-12),i))+'<mark>'+ch+'</mark>'+html(clean.slice(i+1,i+14))+' <small>'+(i+1)+' / '+clean.length+'</small>'};
 const halt=()=>{clearInterval(flashTimer);flashTimer=null;toggle.textContent='Play'};
 function run(){if(flashTimer){halt();return}if(i===clean.length-1)i=0;refresh();toggle.textContent='Pause';flashTimer=setInterval(()=>{if(i>=clean.length-1)return halt();i++;refresh()},wait)}
 const toggle=make(tools,'Play',run,'primary');
 make(tools,'Previous',()=>{halt();i=Math.max(0,i-1);refresh()});
 make(tools,'Next',()=>{halt();i=Math.min(clean.length-1,i+1);refresh()});
 make(tools,'Start over',()=>{halt();i=0;run()});
 const speeds=document.createElement('select');speeds.setAttribute('aria-label','Speed per letter');speeds.innerHTML='<option value="1050">Normal</option><option value="1850">Slow</option><option value="550">Quick</option>';speeds.onchange=()=>{wait=+speeds.value;if(flashTimer){halt();run()}};tools.append(speeds);flashTimer=null;run()
}
$('showWord').onclick=()=>spell($('spellInput').value);
$('shortcutSheet').innerHTML=[['☝️','I','Raise just your index finger.'],['✋','Space','Show an open palm.'],['✌️','am','Lift index and middle fingers.'],['✊','happy','Make a fist with thumb tucked.'],['👍','good','Point only the thumb up.'],['👎','bad','Point only the thumb down.'],['5th','sleep','Raise only your little finger. Tuck the thumb in.'],['🤘','sad','Raise index and little fingers.'],['Ⅲ','Spell','Lift index, middle and ring fingers.']].map(([e,w,h])=>'<div><b>'+e+'</b><span><strong>'+w+'</strong><p>'+h+'</p></span></div>').join('');
function syncSigns(){
 $('signNav').hidden=mode!==0;
 if(mode!==0){
  window.halt10?.();
  $('signReply').replaceChildren();
  document.querySelectorAll('.signAnswer').forEach(b=>b.remove())
 }
}
syncSigns();
function enterPath(i){mode=state.mode=i;syncSigns();persist();$('find').value='';$('subjectPick').value='';$('gradePick').value='';only=false;nav('catalog')}
all('.path').forEach((b,i)=>b.onclick=()=>enterPath(i));
$('pathlink').onclick=()=>nav('catalog');
function languageUI(){
 const ui=[
 ['Learning paths','Study hub','Progress','Choose your','learning path','Ask about the world, watch an explanation or study a CBSE chapter in your language.','Deaf Learning','Down Syndrome Learning','Simplified AI Tutor','Build questions with signs, practise the alphabet and study with visual explanations.','Learn one idea at a time with simple words, picture stories and gentle narration.','Explore everyday questions, scan a page or work through maths with animated examples.','Start learning','Extra practice by subject','All courses','Watch demo'],
 ['सीखने के तरीके','पाठ सूची','प्रगति','अपना तरीका','चुनें','संकेत, छोटे चरण या अपनी भाषा में सीखें।','बधिर शिक्षा','डाउन सिंड्रोम शिक्षा','सरल एआई शिक्षक','संकेतों से सवाल पूछें और वर्णमाला सीखें।','सरल शब्दों, चित्रों और आवाज़ से सीखें।','किताब स्कैन करें और गणित समझें।','शुरू करें','विषय चुनें','सभी पाठ','डेमो देखें'],
 ['ಕಲಿಕೆಯ ಮಾರ್ಗ','ಪಾಠಗಳು','ಪ್ರಗತಿ','ಕಲಿಕೆಯ ಮಾರ್ಗ','ಆರಿಸಿ','ಸನ್ನೆ, ಹಂತಗಳು ಅಥವಾ ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಕಲಿಯಿರಿ.','ಕಿವುಡರ ಕಲಿಕೆ','ಡೌನ್ ಸಿಂಡ್ರೋಮ್ ಕಲಿಕೆ','ಸರಳ ಎಐ ಶಿಕ್ಷಕ','ಸನ್ನೆಯಿಂದ ಪ್ರಶ್ನೆ ಕೇಳಿ. ಅಕ್ಷರ ಕಲಿಯಿರಿ.','ಸರಳ ಪದಗಳು, ಚಿತ್ರ ಮತ್ತು ಧ್ವನಿಯೊಂದಿಗೆ ಕಲಿಯಿರಿ.','ಪುಸ್ತಕ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ. ಗಣಿತ ಕಲಿಯಿರಿ.','ಆರಂಭಿಸಿ','ವಿಷಯ ಆರಿಸಿ','ಎಲ್ಲಾ ಪಾಠಗಳು','ಡೆಮೊ ನೋಡಿ'],
 ['கற்றல் வழிகள்','பாடங்கள்','முன்னேற்றம்','கற்றல் வழியைத்','தேர்ந்தெடு','சைகை, எளிய படிகள் அல்லது உன் மொழியில் கற்றுக்கொள்.','செவித்திறன் குறைந்தோருக்கான கல்வி','டவுன் சிண்ட்ரோம் கற்றல்','எளிய AI ஆசிரியர்','சைகைகள் மூலம் கேள். எழுத்துகளைப் பழகு.','எளிய சொற்கள், படங்கள் மற்றும் குரல் வழியாகக் கல்.','புத்தகத்தை ஸ்கேன் செய். கணிதம் கல்.','தொடங்கு','பாடப்பிரிவு','அனைத்தும்','செயல்விளக்கம்']];
 const values=ui[lang];
 ['nav0','nav1','nav2','welcome','lastword','tagline','title0','title1','title2','desc0','desc1','desc2','cta0','more','allTopics','tourTitle'].forEach((k,i)=>$(k).textContent=values[i]);
 $('cta1').textContent=$('cta2').textContent=values[12];
 $('bookTitle').textContent=tr('Ask anything','कुछ भी पूछें','ಏನಾದರೂ ಕೇಳಿ','எதையும் கேளுங்கள்');$('learnTitle').textContent=tr('Animated lessons','चित्र पाठ','ಚಿತ್ರ ಪಾಠ','படப் பாடங்கள்');
 $('topics').replaceChildren();
 for(const k of ['Maths','Physics','Biology','Chemistry','Earth','Space']){
 const b=make($('topics'),'',()=>{window.clearGrade8?.();$('subjectPick').value=k;$('find').value='';$('gradePick').value='';only=false;nav('catalog');$('libraryTitle').scrollIntoView()},'');
 b.innerHTML=mark({subject:k})+'<span>'+k+'<small>'+courses.filter(r=>r.subject===k).length+(courses.filter(r=>r.subject===k).length===1?' lesson':' lessons')+'</small></span>'
 }
 $('pathlink').textContent=values[6+mode];
}
$('subjectPick').innerHTML='<option value="">All subjects</option>'+Object.keys(groupIcons).map(k=>'<option>'+k+'</option>').join('');
function showCatalog(){
 const head=$('modeTools');head.replaceChildren();make(head,'Class → Subject → Concept',()=>window.pickConcept(),'outline','library');
 $('kicker').textContent='31 lessons   /   54 questions   /   Foundation to Grade 10';
 $('modeTitle').textContent=$('title'+mode).textContent;$('modeIntro').textContent=$('desc'+mode).textContent;
 $('catalog').className='mode'+mode;
 if(mode===0){make(head,'Sign & ask',()=>nav('sign'),'primary','hand');make(head,'A–Z & guide',()=>nav('guide'),'outline','book-open')}
 if(mode===1){make(head,'Picture stories',()=>{nav('learn');$('easy').checked=true;pick(0)},'primary','circle-play');make(head,'Reading settings',()=>$('access').click(),'outline','headphones')}
 if(mode===2){make(head,'Ask anything',()=>nav('book'),'primary','sparkles');make(head,'Visual lessons',()=>nav('learn'),'outline','circle-play')}
 make(head,'Photosynthesis lab',()=>window.plant11(mode),'outline','circle-play');
 if(mode!==2)make(head,'Ask anything',()=>nav('book'),'outline','notebook-pen');
 if(state.last!=null){$('resumeArea').replaceChildren();make($('resumeArea'),'Continue learning · '+name(courses[state.last]),()=>openLesson(state.last),'outline','book-marked')}
 list()
}
function list(){
 const term=$('find').value.trim().toLowerCase(),sub=$('subjectPick').value,g=$('gradePick').value;
 const available=courses.filter(r=>(!sub||r.subject===sub)&&(!g||+g===(r.grade===0?0:r.grade<6?1:r.grade<9?2:3))&&(!only||state.bookmarks.includes(r.id))&&[r.concept,r.subject,...r.keywords,name(r),name(r,0)].join(' ').toLowerCase().includes(term)).sort((a,b)=>a.grade-b.grade);
 $('inventory').textContent=available.length+' / 31 lessons';$('savedOnly').setAttribute('aria-pressed',String(only));
 $('courseList').replaceChildren();
 if(!available.length){$('courseList').textContent='No matching lessons. ';make($('courseList'),'Reset filters',()=>enterPath(mode))}
 for(const r of available){
 let b=make($('courseList'),'',()=>openLesson(r.id),'course');
 b.innerHTML=mark(r)+'<span><small>'+r.subject+' · '+grade(r)+'</small><b>'+html(name(r))+'</b><small>'+(state.completed.includes(r.id)?'✓ Completed':r.quiz.length+' practice item'+(r.quiz.length>1?'s':''))+(r.visual>=0?' · Animation':'')+'</small></span>'
 }
}
$('find').oninput=$('gradePick').onchange=$('subjectPick').onchange=list;
$('savedOnly').onclick=()=>{only=!only;list()};
function openLesson(i){active=i;state.last=i;persist();step=0;part=0;nav('unit')}
function points(arr){return '<ul>'+arr.map(p=>'<li>'+html(p)+'</li>').join('')+'</ul>'}
function showUnit(){
 window.stopScenes?.();pause();const r=courses[active],title=name(r),side=$('unitTools'),body=$('unitBody'),head=$('unitHeader');
 head.innerHTML='<div>'+mark(r)+'<div><small>'+grade(r)+' · '+r.subject+'</small><h1>'+html(title)+'</h1></div></div>';
 const saved=state.bookmarks.includes(active);
 make(head,saved?'Saved':'Save lesson',()=>{state.bookmarks=saved?state.bookmarks.filter(i=>i!==active):[...state.bookmarks,active];persist();showUnit()},'outline','bookmark');
 body.innerHTML='<div class="tabs"></div><article class="box"></article>';
 const pane=body.lastChild;
 const tabs=[tr('Lesson','पाठ','ಪಾಠ','பாடம்'),tr('Examples','उदाहरण','ಉದಾಹರಣೆ','எடுத்துக்காட்டு'),tr('Practice','अभ्यास','ಅಭ್ಯಾಸ','பயிற்சி')];
 tabs.forEach((label,i)=>{let b=make(body.firstChild,label,()=>{part=i;showUnit()},'');b.setAttribute('aria-pressed',String(part===i))});
 side.innerHTML='<h2>Study tools</h2>';make(side,'Jump to a concept',()=>window.pickConcept(),'outline','library');
 let lines=summary(r);if(r.visual===0)make(side,'Photosynthesis lab',()=>plant11(mode),'primary','leaf');
 make(side,'Play visual lesson',()=>{if(part){part=0;showUnit()}$('unitBody').querySelector('.oldplayer')?.scrollIntoView({block:'center'})},'primary','circle-play');
 head.querySelector('small').textContent+=' · Curated · '+lessonScenes[active][0];
 if(mode===0){
  make(side,'Sign & read',()=>{schoolPlayer(title);follow10($('media'),title,lines,'Study notes')},'primary','video');
  make(side,'Fingerspell topic',()=>spell(name(r,0),title),'outline','hand');
  make(side,'Sign & ask',()=>nav('sign'),'outline','notebook-pen');
  make(side,'A–Z sign guide',()=>nav('guide'),'outline','book-open');
 }
 if(r.visual>=0)make(side,'Multilingual animation',()=>{$('easy').checked=mode===1;nav('learn');pick(r.visual);play()},'primary','circle-play');
 make(side,tr('Listen','सुनें','ಕೇಳಿ','கேள்'),()=>{if(voice)return pause();narrate(mode===1?lines[step]:lines.join(' '))},'outline','volume-2');
 make(side,'Ask about this topic',()=>{nav('book');$('text').value='Explain '+name(r,0);$('text').dispatchEvent(new Event('input'));$('text').focus()},'outline','sparkles');
 if(mode===1)make(side,'Reading settings',()=>$('access').click(),'outline','headphones');
 make(side,'Study hub',()=>nav('catalog'),'outline','library');
 if(!part){
  if(mode===1){
   step=Math.min(step,lines.length-1);
   pane.innerHTML='<div class="focusStep"><small>'+tr('Step','चरण','ಹಂತ','படி')+' '+(step+1)+' / '+lines.length+'</small>'+(r.visual>=0?diagram(r.visual,Math.min(2,step),lang):mark(r))+'<p aria-live="polite">'+html(lines[step])+'</p></div><div class="apart"></div>';
   let b=make(pane.lastChild,tr('Back','पीछे','ಹಿಂದೆ','பின்'),()=>{step--;showUnit()});b.disabled=!step;
   make(pane.lastChild,tr('Replay','फिर सुनें','ಮತ್ತೆ','மீண்டும்'),()=>{pause();narrate(lines[step])},'outline','volume-2');
   make(pane.lastChild,step===lines.length-1?tabs[2]:tr('Next','आगे','ಮುಂದೆ','அடுத்து'),()=>{if(step<lines.length-1)step++;else part=2;showUnit()},'primary')
  }else{
   pane.innerHTML='<h2>'+tr('Main idea','मुख्य विचार','ಮುಖ್ಯ ವಿಚಾರ','முக்கிய கருத்து')+'</h2><p class="lead">'+html(lines.join(' '))+'</p>';
   if(mode===0){
    const first=name(r,0).toUpperCase().replace(/[^A-Z]/g,'').slice(0,6);
    pane.insertAdjacentHTML('beforeend','<div class="letterstrip">'+[...first].map(c=>'<span>'+photo(c)+c+'</span>').join('')+'</div>');
    make(pane,'Spell full topic',()=>spell(name(r,0),title),'outline','hand');
    make(pane,'Spell English answer',()=>spell(summary(r,0).join(' '),lines.join(' ')),'outline','play')
   }
  }
  pane.insertAdjacentHTML('beforeend','<details '+(mode===2&&!lang?'open':'')+'><summary>Detailed notes · English</summary><p>'+html(r.full)+'</p>'+points(r.points)+'</details>');
  if(active===6)window.circuit(pane);
  let host=document.createElement('div');host.className='oldplayer';pane.append(host);window.stopScenes();window.showScenes(host,lessonScenes[active][1],r.title[0]);
  make(pane,tabs[1],()=>{part=1;showUnit()},'outline','book-open')
 }else if(part===1){
  pane.innerHTML='<h2>Worked examples · English</h2>'+points(r.examples)+(r.mis.length?'<h3>Common mistakes</h3>'+points(r.mis):'');
  make(pane,tabs[2],()=>{part=2;showUnit()},'primary')
 }else{
  pane.innerHTML='<h2>Practice · English</h2><p>Answer each question. You can try again after a hint.</p>';
  r.quiz.forEach(([q,choices,correct,hint],i)=>{
   const area=document.createElement('div');area.className='exam';pane.append(area);const key=active+'-'+i;
   area.innerHTML='<h3>'+html(q)+'</h3><div></div><p role="status"></p>';
   const choicesEl=area.children[1],feedback=area.lastChild;
   function finish(){for(let b of choicesEl.children)b.disabled=true;choicesEl.children[correct].classList.add('chosen');feedback.textContent=tr('Correct','सही','ಸರಿ','சரி')+' · '+choices[correct]}
   choices.forEach((opt,j)=>make(choicesEl,opt,()=>{state.attempts++;
     if(j===correct){if(!state.solved.includes(key))state.solved.push(key);finish();if(r.quiz.every((_,k)=>state.solved.includes(active+'-'+k))&&!state.completed.includes(active)){state.completed.push(active);feedback.textContent+=' · Lesson complete'}}
     else feedback.textContent='Try again. '+(hint||r.points[0]);persist()
   }));
   if(state.solved.includes(key))finish()
  });
  make(pane,'Return to courses',()=>nav('catalog'),'primary')
 }
}
function studyStats(){
 const el=$('studyStats');el.innerHTML='<article class="box"><h2>Course progress</h2><div class="metrics"><div><strong>'+state.completed.length+' / 31</strong> Lessons complete</div><div><strong>'+state.solved.length+' / 54</strong> Questions solved</div><div><strong>'+state.bookmarks.length+'</strong> Saved</div></div><p>Saved on this browser. Animated quick checks are tracked separately.</p></article>';
 if(state.last!==null)make(el.firstChild,'Resume '+name(courses[state.last]),()=>openLesson(state.last));
 make(el.firstChild,'View saved lessons',()=>{enterPath(mode);only=true;list()})
}
window.studyStatsView=studyStats;
$('clear').onclick=()=>{if(!confirm('Reset all course progress, bookmarks and quick checks in this browser?'))return;Object.assign(state,{last:null,bookmarks:[],completed:[],solved:[],attempts:0});$('resumeArea').replaceChildren();window.clearNotes?.();stats={};save();persist();progress();studyStats();menu();quiz()};
window.onPage=tab=>{
 $('trail').hidden=tab==='home';$('pathlink').textContent=$('title'+mode).textContent;
 $('crumbName').textContent=({catalog:'',guide:'/ Sign library',unit:'/ Lesson',sign:'/ Sign & ask',book:'/ Ask anything',learn:'/ Animations',hand:'/ Hand lab',progress:'/ Progress'})[tab]||'';
 if(tab==='catalog')showCatalog();if(tab==='unit')showUnit();
};
const previous=$('language').onchange;
$('language').onchange=()=>{previous();languageUI();window.onPage(page);studyStats()};
$('replyLang').onchange=()=>{$('language').value=$('replyLang').value;$('language').onchange()};
languageUI();window.onPage(page);
function previewWord(el,word){
 const letters=word.toUpperCase().match(/[A-Z]+/)?.[0];
 if(letters)el.insertAdjacentHTML('beforeend','<div class="letterstrip" aria-label="Fingerspelling">'+[...letters].map(c=>'<span>'+photo(c)+c+'</span>').join('')+'</div>');
}
Object.assign(window,{spell,schoolMode:()=>mode,schoolTitle:i=>name(courses[i]),schoolLesson:openLesson,schoolPlayer:openPlayer});
window.choosePath=enterPath;window.catalogResponse=(el,q,match)=>{
 let norm=x=>x.toLowerCase().replace(/[^\p{L}\p{M}0-9 ]/gu,' ').replace(/ +/g,' ').trim();
 const query=norm(q);
 const rank=courses.map(r=>{
  const terms=[r.concept,...r.title,...r.keywords,...[0,1,2,3].map(l=>name(r,l))].map(norm).filter(k=>k.length>2&&!['math','science','solve','school','learn'].includes(k));
  return [r,Math.max(0,...terms.map(k=>query===k?100:(' '+query+' ').includes(' '+k+' ')?k.length+2:0),match===r.concept?4:0)]
 }).sort((a,b)=>b[1]-a[1]);
 const [r,score]=rank[0];if(!score||score<100&&query.split(' ').length>5&&score<12)return false;
 output(el,name(r),mode===1&&r.visual>=0?(lang?easyText[lang-1][r.visual].split('|'):simple[r.visual]):summary(r),'Related Luma lesson · '+grade(r),r.visual);
 make(el,'Play visual lesson',()=>scenePlay(r.id));make(el,'Study full lesson',()=>openLesson(r.id));
 if(mode===0){
  previewWord(el,name(r,0));
  if(el!==$('signReply')||lang)make(el,'Fingerspell answer',()=>spell(summary(r,0).join(' '),summary(r).join(' ')));
  make(el,'Spell key term',()=>spell(name(r,0),name(r)));

 }
 return true
};
window.spellAnswer=(el,answer)=>{
 if(el!==$('signReply')||/^(i am |i feel )?(happy|sad|sleep|goodbye|please|sorry|thank you)[.!?]*$/i.test($('signed').value.trim()))return;
 let english=/[a-z]/i.test(answer)?answer:'';
 if(/^i am happy/i.test($('signed').value))previewWord(el,'happy');
 if(!english&&/^i am happy/i.test($('signed').value))english='What made you happy today';
 if(english)make(el,'Spell English text',()=>spell(english,answer),'outline','hand')
}
})();
