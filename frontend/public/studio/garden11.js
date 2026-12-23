(()=>{
const add=(p,t,s='',cls='')=>{const e=document.createElement(t);e.className=cls;e.textContent=s;p.append(e);return e};
const button=(p,s,fn,on=false)=>{const b=add(p,'button',s,on?'primary':'outline');b.type='button';b.onclick=fn;return b};
const short=[
 ['Plants make food.','Leaves make the food.','Sunlight gives energy.','Roots take in water.','Carbon dioxide enters a leaf.','The leaf makes sugar.','Oxygen comes out.','Which gas goes in?'],
 ['पौधे भोजन बनाते हैं।','पत्तियाँ भोजन बनाती हैं।','धूप से ऊर्जा मिलती है।','जड़ें पानी लेती हैं।','कार्बन डाइऑक्साइड पत्ती में जाती है।','पत्ती शर्करा बनाती है।','ऑक्सीजन बाहर आती है।','कौन सी गैस अंदर जाती है?'],
 ['ಸಸ್ಯಗಳು ಆಹಾರ ತಯಾರಿಸುತ್ತವೆ.','ಎಲೆಗಳು ಆಹಾರ ತಯಾರಿಸುತ್ತವೆ.','ಸೂರ್ಯನ ಬೆಳಕು ಶಕ್ತಿ ನೀಡುತ್ತದೆ.','ಬೇರುಗಳು ನೀರನ್ನು ಹೀರಿಕೊಳ್ಳುತ್ತವೆ.','ಇಂಗಾಲದ ಡೈಆಕ್ಸೈಡ್ ಎಲೆಯನ್ನು ಪ್ರವೇಶಿಸುತ್ತದೆ.','ಎಲೆ ಸಕ್ಕರೆ ತಯಾರಿಸುತ್ತದೆ.','ಆಮ್ಲಜನಕ ಹೊರಬರುತ್ತದೆ.','ಯಾವ ಅನಿಲ ಒಳಗೆ ಹೋಗುತ್ತದೆ?'],
 ['தாவரங்கள் உணவைத் தயாரிக்கின்றன.','இலைகள் உணவைத் தயாரிக்கின்றன.','சூரிய ஒளி ஆற்றல் தருகிறது.','வேர்கள் நீரை உறிஞ்சுகின்றன.','கார்பன் டை ஆக்சைடு இலைக்குள் செல்கிறது.','இலை சர்க்கரையை உருவாக்குகிறது.','ஆக்சிஜன் வெளியே வருகிறது.','எந்த வாயு உள்ளே செல்கிறது?']
];
const lines=['Where does a tree get its food?','A leaf makes food through photosynthesis.','Chlorophyll captures energy from sunlight.','Water travels from the roots to the leaves.','Carbon dioxide enters through tiny openings in the leaf.','Light energy helps the plant make sugar from carbon dioxide and water.','Oxygen leaves the plant during photosynthesis.','Which gas did you see entering the leaf?'];
const words=['tree','leaf','sun','roots','water','sugar','green','food'];
window.plant11=(profile=schoolMode())=>{
 window.halt10?.();window.stopScenes?.();schoolPlayer('Photosynthesis · Learning Garden');
 const p=add($('media'),'section','','garden11');
 let path=profile,step=0,round=0,attempts=0,finished=false,segment=false;
 const paths=add(p,'div','','links'),choices=['Deaf Learning','Short steps','Simplified AI Tutor'];
 const tabs=choices.map((label,k)=>button(paths,label,()=>setPath(k)));
 const v=add(p,'video');v.playsInline=true;v.controls=true;v.preload='auto';v.src='./photosynthesis11.mp4';v.setAttribute('aria-label','Animated photosynthesis lesson with English captions and ISL keywords');
 const readout=add(p,'div','','gardenText'),pace=add(p,'div','','links');
 const prev=button(pace,'← Back',()=>seek(step-1)),play=button(pace,'Play step',()=>{if(!v.paused){v.pause();return}if(v.ended)seek(0);else if(path===1&&v.currentTime-step*8>7.5)seek(step);segment=path===1;v.play().catch(()=>{})},true),next=button(pace,'Next →',()=>seek(step+1));
 const mute=button(pace,'Sound off',()=>{v.muted=!v.muted});
 const speed=add(pace,'select');speed.ariaLabel='Lesson speed';[.5,.75,1,1.25].forEach(x=>speed.add(new Option(x+'×',x)));speed.onchange=()=>v.playbackRate=+speed.value;
 const check=button(pace,'Quick check',()=>{v.pause();quiz.scrollIntoView({block:'center'});quiz.querySelector('button')?.focus({preventScroll:true})});
 const support=add(p,'div','','links');button(support,'Replay keyword',()=>{v.pause();const x=add(support,'video');x.className='keyword11';x.src='./isl10/'+words[step]+'.mp4';x.playsInline=true;x.muted=true;x.controls=true;x.setAttribute('aria-label',words[step]+' in ISL');x.onended=()=>x.remove();x.play().catch(()=>{});for(const other of support.querySelectorAll('video'))if(other!==x)other.remove()});
 button(support,'Read this step',()=>{v.pause();narrate(description())});
 const info=add(p,'small','The film uses English captions and individual ISL signs. Choose another language on the main page for translated steps and questions.');
 function description(){return path===1||lang?short[lang][step]:lines[step]}
 function update(){readout.textContent=(step+1)+' / 8   ·   '+description();prev.disabled=!step;next.disabled=step===7;play.textContent=v.paused?(v.ended?'Replay':path===1?'Play step':'Play lesson'):'Pause';mute.textContent=v.muted?'Turn sound on':'Mute'}
 function seek(n){v.pause();pause();step=Math.min(7,Math.max(0,n));v.currentTime=step*8+.32;update()}
 function setPath(k){path=k;v.pause();v.muted=k===0;speed.value=k===1?'0.75':'1';v.playbackRate=+speed.value;segment=k===1;tabs.forEach((b,j)=>{b.className=j===k?'primary':'outline';b.setAttribute('aria-pressed',String(j===k))});update()}
 v.onplay=()=>{pause();segment=path===1;update()};v.onpause=update;v.onvolumechange=update;
 v.ontimeupdate=()=>{if(segment&&!v.paused&&!v.seeking&&v.currentTime>=8*(step+1)-.09&&v.currentTime<8*(step+1)+.7){v.pause();v.currentTime=step*8+7.76;return}
 const k=Math.min(7,Math.floor(v.currentTime/8));if(k!==step){step=k;update()}};
 v.onended=()=>{update();quiz.scrollIntoView({block:'nearest'})};
 const quiz=add(p,'section','','quiz11'),feedback=add(quiz,'div'),q=add(quiz,'h3'),answers=add(quiz,'div','','links'),record=add(quiz,'p');
 feedback.role='status';
 const saved=add(quiz,'small');
 function progress12(attempt=0,completed=false){try{const k='luma-garden-progress'+learnerKey,old=JSON.parse(localStorage.getItem(k)||'{}');const stats={attempts:(Number(old.attempts)||0)+attempt,completed:Boolean(old.completed||completed)};saved.textContent='On this device · '+stats.attempts+(stats.attempts===1?' attempt':' attempts')+(stats.completed?' · Lesson completed':'');if(attempt)localStorage.setItem(k,JSON.stringify(stats))}catch{saved.textContent='Progress available for this session only.'}}
 progress12();
 const [oxygen,co2,nitrogen]=[['Oxygen','Carbon dioxide','Nitrogen'],['ऑक्सीजन','कार्बन डाइऑक्साइड','नाइट्रोजन'],['ಆಮ್ಲಜನಕ','ಇಂಗಾಲದ ಡೈಆಕ್ಸೈಡ್','ಸಾರಜನಕ'],['ஆக்சிஜன்','கார்பன் டை ஆக்சைடு','நைட்ரஜன்']][lang];
 function diagram(){
  const row=add(feedback,'div','','gas11');
  add(row,'b',co2);add(row,'strong','→');add(row,'b',['Leaf','पत्ती','ಎಲೆ','இலை'][lang]);add(row,'strong','→');add(row,'b',oxygen)
 }
 function test(){
 answers.replaceChildren();
 const reverse=round%2===1;
 q.textContent=reverse?['Which gas leaves the leaf during photosynthesis?','प्रकाश संश्लेषण में कौन सी गैस बाहर आती है?','ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆಯಲ್ಲಿ ಯಾವ ಅನಿಲ ಹೊರಬರುತ್ತದೆ?','ஒளிச்சேர்க்கையில் எந்த வாயு வெளியேறுகிறது?'][lang]:short[lang][7];
 const right=reverse?oxygen:co2;
 for(const option of (reverse?[co2,oxygen]:round?[co2,oxygen]:[oxygen,co2,nitrogen]))button(answers,option,()=>{
  v.pause();pause();attempts++;feedback.replaceChildren();const ok=right===option;progress12(1,ok);
  record.textContent='Attempts '+attempts+'   ·   New explanations '+(round+Number(!ok))+'   ·   '+(ok?'Completed':'Try the next check');
  if(ok){
   finished=true;add(feedback,'strong',['Correct!','सही!','ಸರಿ!','சரி!'][lang]);diagram();add(feedback,'p',short[lang][4]+' '+short[lang][6]);
   answers.replaceChildren();q.textContent='';button(answers,'Practise again',()=>{round=0;attempts=0;finished=false;record.textContent='';feedback.replaceChildren();test()});return
  }
  round++;add(feedback,'strong',path===1?'Follow one arrow at a time.':'Try another explanation');
  if(lang===0)add(feedback,'p',option===nitrogen?'Nitrogen is abundant in air. Look for the gas that brings carbon into the leaf.':round%2?'Imagine two doors in a leaf. Carbon dioxide enters through the first. Oxygen leaves through the second.':'Think of a kitchen. Carbon dioxide is an ingredient the plant needs to make sugar. Oxygen is released.');
  diagram();add(feedback,'p',short[lang][4]+' '+short[lang][6]);
  button(feedback,round%2?'Replay oxygen leaving':'Replay carbon dioxide entering',()=>{seek(round%2?6:4);v.scrollIntoView({block:'center'});v.play().catch(()=>{})});
  test();feedback.scrollIntoView({block:'center'})
 })
 }
 test();setPath(path);
 const extra=add(p,'details');add(extra,'summary','Compare the learning paths');
 const grid=add(extra,'div','','compare11');
 for(const [h,t] of [['Deaf Learning','Muted by default. The signer shows one key word beside the process. Arrows and captions carry the explanation.'],['Short steps','Playback slows to 0.75× and pauses after each idea. Choose Next when ready.']]){
 const cell=add(grid,'div');add(cell,'strong',h);add(cell,'p',t)}
 add(extra,'p','Both paths check the direction of gas exchange. A missed answer changes the explanation and the next question. Total attempts and completion are saved on this device.');
 const a=add(p,'a','Download lesson · MP4');a.href='./photosynthesis11.mp4';a.download='Luma-Photosynthesis.mp4';
 const credits=add(p,'details');add(credits,'summary','Lesson credits');add(credits,'p','Luma script, animation and assessment with synthetic narration. Eight vocabulary clips from Bridge Connectivity Solutions, ISLV Dictionary, resized and repeated. The signer illustrates keywords, not the complete sentences.');
 const link=add(credits,'a','Dictionary source');link.href='https://huggingface.co/datasets/bridgeconn/sign-dictionary-isl';link.target='_blank';link.rel='noopener';add(credits,'span',' · ');const cc=add(credits,'a','CC BY-SA 4.0');cc.href='https://creativecommons.org/licenses/by-sa/4.0/';cc.target='_blank';cc.rel='noopener';
 $('player').addEventListener('close',()=>{v.pause();pause()},{once:true});
};
const list=$('videoList');
const feature=add(list,'div','','feature11');const copy=add(feature,'div');add(copy,'small','LUMA SCIENCE   /   01:04');add(copy,'h3','How does a leaf make food?');add(copy,'p','Watch eight signs, follow the arrows and try the question. If you miss it, the tutor explains it another way.');
button(copy,'Start photosynthesis',()=>plant11(0),true);
const preview=add(feature,'video');preview.src='./photosynthesis11.mp4#t=34.5';preview.muted=true;preview.playsInline=true;preview.preload='metadata';preview.setAttribute('aria-label','Photosynthesis preview');preview.onclick=()=>plant11(0);
const home=button($('demo7'),'Photosynthesis · Adaptive lesson',()=>plant11(),true);$('demo7').prepend(home);
if(location.hash==='#photosynthesis')window.plant11(0);
})();
