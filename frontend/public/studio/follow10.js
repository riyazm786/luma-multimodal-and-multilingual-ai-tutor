(()=>{
const create=(p,t,s='',cl='')=>{let e=document.createElement(t);e.className=cl;e.textContent=s;p.append(e);return e};
const btn=(p,s,fn,main=false)=>{const b=create(p,'button',s,main?'primary':'outline');b.type='button';b.onclick=fn;return b};
const terms={};
for(let row of ['earth पृथ्वी ಭೂಮಿ பூமி','sun सूर्य ಸೂರ್ಯ சூரியன்','moon चंद्रमा ಚಂದ್ರ ಚந்திரன்','star तारा ನಕ್ಷತ್ರ நட்சத்திரம்','water पानी ನೀರು தண்ணீர்','day दिन ಹಗಲು பகல்','night रात ರಾತ್ರಿ இரவு','light प्रकाश ಬೆಳಕು ஒளி','salt नमक ಉಪ್ಪು உப்பு','rain बारिश ಮಳೆ மழை','tree पेड़ ಮರ மரம்','sky आकाश ಆಕಾಶ வானம்','blood खून ರಕ್ತ இரத்தம்','air हवा ಗಾಳಿ காற்று','heart दिल ಹೃದಯ இதயம்','teacher शिक्षक ಶಿಕ್ಷಕ ஆசிரியர்','happy खुश ಸಂತೋಷ மகிழ்ச்சி','iron लोहा ಕಬ್ಬಿಣ இரும்பு','book किताब ಪುಸ್ತಕ புத்தகம்']){
 const [en,...rest]=row.split(' ');for(const w of rest)terms[w]=en
}
const clean=w=>w.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu,'');
const lookup=w=>{const key=terms[clean(w)]||clean(w);return Object.hasOwn(window.islKeys10,key)?key:''};
let active;
window.halt10=()=>{active?.();active=null};
document.addEventListener('play',e=>{if(e.target.matches('audio,video:not(.signClip10)'))window.halt10()},true);
document.addEventListener('click',e=>{if(active&&e.target.closest('button,a,summary')&&!e.target.closest('.follow10'))window.halt10()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)window.halt10()});
$('player').addEventListener('close',()=>window.halt10());
const queuePositions=new Map();
window.follow10=(host,title,pages,source='Luma study guide',start=0,queueKey='')=>{
 if(!pages.some(x=>x?.trim()))return;
 const root=create(host,'section','','follow10');
 root.setAttribute('aria-label','Sign and read');
 const heading=create(root,'div','','head10');create(heading,'strong','Sign & read');create(heading,'small',source);
 const screen=create(root,'div','','screen10'),frame=create(screen,'div','','frame10'),v=create(frame,'video','','signClip10'),pic=create(frame,'img'),letter=create(frame,'strong'),side=create(screen,'div','','side10');
 v.playsInline=true;v.muted=true;v.preload='auto';v.setAttribute('aria-label','Indian Sign Language dictionary clip');
 const kind=create(side,'small'),word=create(side,'b'),progress=create(side,'small'),status=create(side,'small');
 const controls=create(root,'div','','control10');
 let pg=start,i=0,run=false,serial=0,timer,src,spoken,rate=1,muted=false,tokens=[],done=false,signOnly=false;
 const toggle=btn(controls,'Play & follow',()=>{if(run)return halt();if(done){page(0);done=false}begin()},true);
 const back=btn(controls,'Previous',()=>step(-1)),next=btn(controls,'Next',()=>step(1));
 const sound=btn(controls,'Mute',()=>{muted=!muted;sound.textContent=muted?'Unmute':'Mute';if(run)play()});
 const speed=create(controls,'select');speed.ariaLabel='Sign speed';for(let r of [.6,.8,1,1.2,1.5])speed.add(new Option(r+'×',r,false,r===1));speed.onchange=()=>{rate=+speed.value;if(run)play()};
 const opts=create(root,'div','','head10'),mode=create(opts,'select');
 mode.ariaLabel='Word playback';mode.add(new Option('All words','all'));mode.add(new Option('ISL clips only','sign'));mode.onchange=()=>{halt();signOnly=mode.value==='sign';const idx=tokens.findIndex(t=>t.key);i=signOnly&&idx>=0?idx:0;view();if(signOnly&&idx<0)status.textContent='No matching clips on this page.'};
 const hideText=btn(opts,'Sign only',()=>{text.hidden=!text.hidden;hideText.textContent=text.hidden?'Text + signs':'Sign only'});
 function sentence(delta){if(!tokens.length)return;halt();done=false;const current=tokens[i].sentence;const target=Math.max(0,current+delta);const first=tokens.findIndex(t=>t.sentence===target);if(first>=0)i=first;view();begin()}
 btn(controls,'Previous sentence',()=>sentence(-1));btn(controls,'Repeat sentence',()=>sentence(0));btn(controls,'Next sentence',()=>sentence(1));
 const pagePick=create(opts,'select');pagePick.ariaLabel='Reading page';pages.forEach((_,j)=>pagePick.add(new Option('Page '+(j+1),j)));pagePick.hidden=pages.length===1;pagePick.onchange=()=>{halt();page(+pagePick.value)};
 const count=create(opts,'small');
 const text=create(root,'div','','passage10');text.tabIndex=0;text.setAttribute('aria-label','Select a word to start there');
 const help=create(root,'details');create(help,'summary','About the signs and word highlighting');
 create(help,'p','Tap a word to start there. Yellow follows the spoken word. The signer shows individual dictionary entries in reading order. English words without a clip use A–Z hand photos. Other unmatched items appear as text. Signs can have multiple meanings. This is vocabulary practice, not a full ISL interpretation.');
 const credit=create(help,'a','Bridge Connectivity Solutions · ISLV Dictionary');credit.href='https://huggingface.co/datasets/bridgeconn/sign-dictionary-isl';credit.target='_blank';credit.rel='noopener';
 create(help,'small',' · Selected clips resized and re-encoded. RealSign alphabet stills are CC0. ');
 const lic=create(help,'a','ISL clips · CC BY-SA 4.0');lic.href='https://creativecommons.org/licenses/by-sa/4.0/';lic.target='_blank';lic.rel='noopener';
 function clear(){
 serial++;clearTimeout(timer);v.onended=v.onerror=v.onloadeddata=null;v.pause();
 if(src){src.onended=null;try{src.stop()}catch{}src=null}
 if(spoken){speechSynthesis.cancel();spoken=null}
 }
 function halt(){clear();run=false;toggle.textContent=done?'Replay':'Play & follow';if(active===halt)active=null}
 function page(n){
 pg=n;pagePick.value=n;tokens=[];text.replaceChildren();i=0;done=false;
 let group=0;
 for(let piece of pages[pg].split(/(\s+)/)){
 if(!piece)continue;
 if(!clean(piece)){text.append(document.createTextNode(piece));continue}
 let el=create(text,'span',piece),k=tokens.length;
 tokens.push({el,raw:piece,key:lookup(piece),sentence:group});if(/[.!?।]$/.test(piece))group++;el.onclick=()=>{if(!window.getSelection()?.isCollapsed)return;i=k;done=false;begin()}
 }
 count.textContent=tokens.filter(x=>x.key).length+' of '+tokens.length+' words with ISL clips';
 text.scrollTop=0;
 if(!tokens.length){create(text,'p','This page has no selectable text. Read its image in the PDF viewer.');kind.textContent='Image page';word.textContent='';pic.hidden=v.hidden=letter.hidden=true;progress.textContent='';return}
 view()
 }
 function view(){
 const t=tokens[i];if(!t)return;
 for(const n of tokens)n.el.classList.toggle('sentence12',n.sentence===t.sentence);
 text.querySelector('.now10')?.classList.remove('now10');t.el.classList.add('now10');
 const dy=t.el.getBoundingClientRect().top-text.getBoundingClientRect().top;
 if(dy<5||dy>text.clientHeight-42)text.scrollTop+=dy-text.clientHeight/3;
 if(queueKey)queuePositions.set(queueKey,i);
 word.textContent=t.raw;progress.textContent=(i+1)+' / '+tokens.length;
 status.textContent='';v.hidden=true;pic.hidden=letter.hidden=true;
 if(t.key){
 kind.textContent='ISL word · '+t.key;v.hidden=false;const url='./isl10/'+t.key+'.mp4';
 if(v.getAttribute('src')!==url){v.src=url;v.load()}else if(v.readyState)v.currentTime=0
 }else still(t)
 }
 function still(t){
 v.hidden=true;const chars=clean(t.raw).toUpperCase();
 if(/^[A-Z]+$/.test(chars)){kind.textContent='Fingerspelling';showLetter(chars,0)}
 else{kind.textContent='Text only';letter.hidden=false;letter.textContent=t.raw;letter.className='only10'}
 }
 function showLetter(chars,j){
 const c=chars[j];pic.hidden=letter.hidden=false;pic.src='./letters/'+c+'.jpg';pic.alt='Fingerspelling '+c;letter.textContent=c;letter.className='';status.textContent='Letter '+(j+1)+' / '+chars.length
 }
 function step(d){
 const resume=run;clear();done=false;
 do{
 i+=d;
 if(i>=tokens.length||i<0){const j=pg+d;if(j<0||j>=pages.length){i=Math.max(0,Math.min(tokens.length-1,i));done=d>0;halt();status.textContent=done?'Finished':'';return}
 page(j);i=d>0?0:tokens.length-1}
 }while(!tokens[i]||(signOnly&&!tokens[i].key));
 if(resume)play();else view()
 }
 function begin(){
 window.halt10();pause();
 const rect=root.getBoundingClientRect();if(rect.top<66||rect.bottom>innerHeight)root.scrollIntoView({block:'start',behavior:'instant'});
 document.querySelectorAll('#school audio').forEach(x=>x.pause());active=halt;run=true;toggle.textContent='Pause';
 if(!tokens[i]||(signOnly&&!tokens[i].key)){step(1);return}play()
 }
 async function play(){
 clear();const id=serial,t=tokens[i];if(!run||!root.isConnected||!t){halt();return}view();
 const valid=()=>serial===id&&root.isConnected&&run;
 let audioEnd=muted,visualEnd=false;
 function advance(){if(valid()&&audioEnd&&visualEnd){clearTimeout(timer);timer=setTimeout(()=>step(1),140/rate)}}
 let soundData=null;
 if(!muted){try{lumaAudio();status.textContent='Preparing voice…';soundData=await lumaSpeech(t.raw)}catch{}}
 if(!valid())return;
 status.textContent='';
 if(t.key){
 v.playbackRate=rate;
 try{await v.play()}catch{if(!valid())return;still(t)}
 }
 if(!valid())return;
 if(!muted){
 if(soundData){
 const ctx=lumaAudio();src=ctx.createBufferSource();src.buffer=soundData;src.playbackRate.value=rate;src.connect(ctx.destination);src.onended=()=>{audioEnd=true;advance()};src.start();
 if(ctx.state!=='running'){audioEnd=true;status.textContent='Voice paused by device'}
 }else if(window.speechSynthesis){
 spoken=new SpeechSynthesisUtterance(t.raw);spoken.lang=lumaLang(t.raw);spoken.rate=rate;spoken.onend=spoken.onerror=()=>{audioEnd=true;advance()};speechSynthesis.speak(spoken)
 }else audioEnd=true
 }
 const finish=()=>{visualEnd=true;advance()};
 if(!v.hidden){v.onended=finish;v.onerror=finish;if(v.ended)finish()}
 else if(!pic.hidden){
 const chars=clean(t.raw).toUpperCase();let j=0;
 const draw=()=>{if(!valid())return;if(j===chars.length){finish();return}showLetter(chars,j++);timer=setTimeout(draw,475/rate)};draw()
 }else timer=setTimeout(finish,1050/rate)
 }
 const resume=queuePositions.get(queueKey);page(start);if(resume&&tokens.length){i=Math.min(tokens.length-1,resume);view()}
 return root
};
window.answerSigns10=(el,title,lines)=>{
 if(schoolMode()!==0)return;
 const item=btn(el,'Sign & read answer',()=>{schoolPlayer(title);const p=$('media');window.follow10(p,title,[lines.join('\n\n')],'Tutor answer')});item.classList.add('signAnswer');return item
};
})();

$('film10').onclick=()=>{
 if(id===0&&window.plant11)return plant11();const data=lessons[id].l[lang];const holder=document.createElement('div');window.filmButton(holder,data[0],data.slice(1,4),data[0]);holder.querySelector('button').click()
};

if(location.hash==='#earth'){
 choosePath(0);window.read7('gecu1',12);
 requestAnimationFrame(()=>document.querySelector('.chapterpanel')?.scrollIntoView({block:'start',behavior:'instant'}))
}
