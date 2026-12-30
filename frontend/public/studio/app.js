const $=id=>document.getElementById(id), all=q=>Array.from(document.querySelectorAll(q));
const paths={lessons:'M12 6C9 4 5 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',hand:'M7 13V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-7a1.5 1.5 0 0 1 3 0v8-5a1.5 1.5 0 0 1 3 0v8c0 8-9 9-12 4l-4-6q-1-4 4 0',progress:'M4 20V11m8 9V4m8 16v-6',globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',access:'M3 6h5m4 0h9M3 17h10m5 0h3M8 3v6h4V3ZM14 14v6h4v-6Z',sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 4q8 8 0 16',mic:'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v4',stop:'M5 5h14v14H5Z'};
const icon=id=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[id]+'"/></svg>';
let id=0,n=0,lang=0,page='learn',voice=null,listen=null,timer,counting=false,backend=false,asking=0;
let learnerKey='';try{learnerKey=JSON.parse(localStorage.getItem('luma-slot'))||'';if(!/^-[2-6]$/.test(learnerKey))learnerKey=''}catch{}
let stats={};try{stats=JSON.parse(localStorage.getItem('luma-1'+learnerKey))||{}}catch{}
const save=()=>{try{localStorage.setItem('luma-1'+learnerKey,JSON.stringify(stats))}catch{toast('Progress is temporary in this browser.')}};
function toast(t){$('notice').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('notice').textContent='',3800)}
const tr=(...x)=>x[lang]??x[0], locale=()=>tr('en-IN','hi-IN','kn-IN','ta-IN');
const tile=i=>'<span class="tile" style="background:'+lessons[i].color+'"><svg viewBox="0 0 32 32" aria-hidden="true">'+icons[i]+'</svg></span>';
let playing=false, clock, slideTimer, narration=0;
function pause(){
 clearTimeout(clock);clearTimeout(slideTimer);playing=false;stop();$('learn').classList.remove('playing');playLabel()
}
function nav(tab){
 if((tab==='sign'||tab==='guide')&&window.schoolMode?.()!==0)return;
 window.endMovie?.();window.stopScenes?.();if(window.beforePage)window.beforePage(tab);
 if(counting)return toast('Finish the trial before leaving.');
 pause();listen?.abort();window.closeLens?.();
 if(tab!=='learn'||page!=='hand'){window.stopCam?.()}
 if(tab==='sign')$('signDock').append($('cam'));else if(tab==='learn'&&window.camOn)$('float').append($('cam'));else $('dock').append($('cam'));
 page=tab;window.onPage?.(tab);
 for(let el of all('main>section'))el.hidden=el.id!==tab;
 for(let el of all('nav button')){if(el.dataset.tab===tab)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')}
 if(tab==='progress'){progress();window.studyStatsView?.();window.familyReport?.();};
 if(tab==='learn')render();
 window.scrollTo(0,0);$('main').focus({preventScroll:true})
}
all('[data-tab]').forEach(el=>el.onclick=()=>nav(el.dataset.tab));
for(let k of ['globe','access','mic'])$(k).innerHTML=icon(k);
$('controls').innerHTML=icon('hand')+'Hand controls';$('controls').onclick=()=>nav('hand');$('resume').onclick=()=>nav('learn');
$('access').onclick=()=>$('settings').showModal();$('close').onclick=$('done').onclick=()=>$('settings').close();
for(const k of ['big','contrast','still','slow'])$(k).onchange=()=>document.documentElement.classList.toggle(k,$(k).checked);
function menu(){
 $('count').textContent=lessons.filter((_,i)=>stats[i]?.done).length+' / '+lessons.length;
 $('completion').style.width=(lessons.filter((_,i)=>stats[i]?.done).length*100/lessons.length)+'%';
 $('menu').innerHTML=lessons.map((x,i)=>'<button '+(i===id?'aria-current="true"':'')+'>'+tile(i)+'<span>'+x.l[lang][0]+'<small>'+(stats[i]?.done?'✓ Completed':i===2?'Mathematics':'Science')+'</small></span></button>').join('');
 all('#menu button').forEach((b,i)=>b.onclick=()=>pick(i));
}
function pick(i){pause();id=i;n=0;asking++;$('answer').textContent='';$('query').value='';$('send').disabled=false;render();quiz()}
function stop(){window.stopChapterSpeech?.();window.stopAudio?.();narration++;if(voice){voice=null;window.speechSynthesis?.cancel()}$('speak').innerHTML=icon('sound')+tr('Read aloud','सुनें','ಕೇಳಿ','கேள்')}
function render(){playLabel();
 stop();menu();const l=lessons[id].l[lang];
 $('visual').innerHTML=diagram(id,n,lang); $('subject').textContent=l[0];$('sentence').textContent=$('easy').checked?(lang?easyText[lang-1][id].split('|')[n]:simple[id][n]):l[n+1];
 for(let el of ['card','quiz','menu','answer'])$(el).lang=locale();
 $('meta').textContent=tr(id===2?'Mathematics':'Science',id===2?'गणित':'विज्ञान',id===2?'ಗಣಿತ':'ವಿಜ್ಞಾನ','அறிவியல்')+'   ·   '+tr('Step ','चरण ','ಹಂತ ','படி ')+(n+1)+' / 3';
 $('prev').disabled=n===0;$('prev').textContent=tr('Previous','पिछला','ಹಿಂದಿನ','முந்தையது');
 $('next').textContent=n===2?tr('Try quiz','प्रश्न','ಪ್ರಶ್ನೆ'):tr('Next step','अगला चरण','ಮುಂದೆ','அடுத்து');
 $('steps').innerHTML=[0,1,2].map(i=>'<button aria-label="Step '+(i+1)+'" '+(i===n?'aria-current="step"':'')+'></button>').join('');
 all('#steps button').forEach((b,i)=>b.onclick=()=>{pause();n=i;render();all('#steps button')[i].focus()});
 $('query').placeholder=tr(['Ask about sunlight, leaves or roots…','Ask about rain or evaporation…','Ask about halves or quarters…','Ask about Mercury or Earth…','Ask about magnetic poles…'][id],'अपने पाठ के बारे में पूछें…','ಪಾಠದ ಬಗ್ಗೆ ಕೇಳಿ…','பாடம் பற்றி கேள்…');
 $('askTitle').textContent=tr('Ask your tutor','सवाल पूछें','ಪ್ರಶ್ನೆ ಕೇಳಿ','கேள்வி கேள்');$('send').textContent=tr('Ask','पूछें','ಕೇಳಿ','கேள்')
}
function quiz(){
 const row=lessons[id],l=row.l[lang];
 $('quiz').innerHTML='<h2>'+tr('Quick check','अभ्यास','ಅಭ್ಯಾಸ','பயிற்சி')+'</h2><h3>'+l[4]+'</h3>'+l.slice(5).map(x=>'<button class="outline">'+x+'</button>').join('')+'<p role="status"></p>';
 const buttons=all('#quiz button');buttons.forEach((b,i)=>b.onclick=()=>{
 let ok=i===row.answer;const s=stats[id]??={tries:0,done:false};s.tries++;s.done||=ok;save();menu();
 buttons.forEach(el=>el.classList.remove('wrong'));b.classList.add(ok?'right':'wrong');
 $('quiz').lastChild.textContent=ok?tr('Correct! ','सही! ','ಸರಿ! ','சரி! ')+l[5+row.answer]:tr('Try again. Hint: ','फिर कोशिश करें। ','ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. ','மீண்டும் முயல். ')+l[[2,1,2,3,3][id]];
 if(ok)buttons.forEach(x=>x.disabled=true)
 })
}
function move(d){pause();if(n===2&&d>0){$('quiz').scrollIntoView({block:'center'});$('quiz').querySelector('button')?.focus({preventScroll:true});return}n=Math.max(0,n+d);render()}
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
function preferredVoice(femaleOnly=false){
 const choices=Array.from(window.speechSynthesis?.getVoices()||[]).filter(v=>v.lang.toLowerCase().split(/[-_]/)[0]===locale().slice(0,2));
 const selected=choices.find(v=>v.voiceURI===$('voices').value);
 const female=/female|zira|samantha|serena|susan|aria|jenny|sonia|neerja|heera|swara|kalpana|pallavi|kavya|nandini|maya|shruti|shobhana|sara|veena/i;
 return (selected&&(!femaleOnly||female.test(selected.name))?selected:null)||choices.find(v=>female.test(v.name)&&v.lang===locale())||choices.find(v=>female.test(v.name))||(femaleOnly?null:choices.find(v=>v.localService)||choices[0])
}
$('voices').onchange=()=>{try{localStorage.setItem('luma-voice-'+locale(),$('voices').value)}catch{}};
function voiceMenu(){
 const el=$('voices');let was='';try{was=localStorage.getItem('luma-voice-'+locale())||''}catch{}el.options.length=1;
 for(let v of window.speechSynthesis?.getVoices()||[])if(v.lang.startsWith(locale().slice(0,2)))el.add(new Option(v.name,v.voiceURI));
 el.value=was; if(el.selectedIndex<0)el.selectedIndex=0
}
window.speechSynthesis?.addEventListener('voiceschanged',voiceMenu);
function narrate(text,after){
 stop();const serial=narration;
 let ended=false;
 const finish=()=>{if(ended||serial!==narration)return;ended=true;stop();after?.()};
 const fail=()=>{toast(tr('Voice unavailable. Follow the captions.','आवाज़ उपलब्ध नहीं है।','ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ.','குரல் கிடைக்கவில்லை.'));if(after)clock=setTimeout(finish,Math.min(18000,Math.max(5000,text.length*95)));else finish()};
 if(window.localClip?.(text,finish,fail)){$('speak').innerHTML=icon('stop')+tr('Stop','रोकें','ನಿಲ್ಲಿಸಿ','நிறுத்து');return}
 if(!window.speechSynthesis)return fail();
 const u=new SpeechSynthesisUtterance(text);
 let v=preferredVoice();
 if(v)u.voice=v;else if(lang)return fail();
 voice=u;u.lang=locale();u.rate=$('slow').checked?.68:.84;u.pitch=1.03;
 u.onend=finish;u.onerror=()=>{if(serial===narration)fail()};
 $('speak').innerHTML=icon('stop')+tr('Stop','रोकें','ನಿಲ್ಲಿಸಿ','நிறுத்து');speechSynthesis.speak(u)
}
function speak(){if(playing||voice||clipAudio)return pause();narrate($('sentence').textContent)}
function playLabel(){$('watch').textContent=playing?tr('Pause','रोकें','ನಿಲ್ಲಿಸಿ','இடைநிறுத்து'):tr('Play story','कहानी सुनें','ಕಥೆ ನೋಡಿ','கதை பார்')}
function play(){
 if(playing)return pause();pause();playing=true;$('learn').classList.add('playing');
 function scene(){
   render();
   narrate($('sentence').textContent,()=>{clock=setTimeout(()=>{if(!playing)return;if(n<2){n++;scene()}else{pause();move(1)}},1250)})
 }
 scene()
}
$('watch').onclick=play;$('speak').onclick=speak;
$('easy').onchange=()=>{pause();render()};
$('mic').onclick=()=>{
 if(listen)return listen.abort();
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR)return toast('Speech recognition unavailable. Type your question.');
 if(!confirm('Browser speech recognition may send audio to its speech service. Continue?'))return;
 stop();let r=listen=new SR();r.lang=locale();r.onresult=e=>{$('query').value=e.results[0][0].transcript;$('query').focus()};r.onerror=()=>toast('No speech captured. Check mic access or type your question.');r.onend=()=>{listen=null;$('mic').innerHTML=icon('mic')};r.start();$('mic').innerHTML=icon('stop')
};
backend=location.pathname.startsWith('/studio/');
if(backend){
 let a=document.createElement('a');a.href='/';a.textContent='Classic tutor';a.className='outline';a.style.cssText='padding:10px 14px;font-weight:600';$('controls').before(a);
 fetch('/api/health').then(r=>r.json()).then(h=>{$('mode').textContent='FastAPI · '+h.llm_provider}).catch(()=>$('mode').textContent='Local lessons')
}
$('question').onsubmit=e=>{e.preventDefault();respond('query','answer')};
function progress(){
 $('stats').innerHTML='<h2>Quick checks</h2>'+lessons.map((l,i)=>'<div class="row">'+tile(i)+'<strong>'+l.l[lang][0]+'</strong><span>'+(stats[i]?.done?'Completed':stats[i]?.tries?'Review':'Unattempted')+' · '+(stats[i]?.tries||0)+' attempts</span></div>').join('')+'<p>Completing a quiz means you answered correctly at least once.</p>'
}
$('clear').onclick=()=>{if(confirm('Clear quiz results on this device?')){stats={};save();progress();menu();quiz()}};
$('replyLang').innerHTML=$('language').innerHTML;
$('language').onchange=()=>{pause();lang=+$('language').value;labelsUI();render();quiz();progress();voiceMenu();for(let dest of ['answer','response','signReply']){$(dest).pending?.abort();$(dest).replaceChildren();$(dest).seq=($(dest).seq||0)+1}try{localStorage.setItem('luma-language',lang)}catch{}};
$('replyLang').onchange=()=>{$('language').value=$('replyLang').value;$('language').onchange()};
window.addEventListener('keydown',e=>{if(page!=='learn'||$('settings').open||e.target.closest('input,select,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1);if(e.key.toLowerCase()==='r')speak()});
window.command=p=>{if(page!=='learn'||$('settings').open)return;if(p==='Open palm')move(1);if(p==='Fist')move(-1);if(p==='Two fingers')speak();if(p==='Index finger'){$('quiz').scrollIntoView({block:'center'})}toast(p+' detected')};
try{$('language').value=String(Math.max(0,Math.min(3,Number(localStorage.getItem('luma-language'))||0)))}catch{}
$('language').onchange();nav('home');


