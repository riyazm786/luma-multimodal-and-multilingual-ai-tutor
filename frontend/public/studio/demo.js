(()=>{
const make=(parent,tag,text,cls='')=>{
 const n=document.createElement(tag);n.textContent=text;n.className=cls;parent.append(n);return n
};
const action=(p,s,fn)=>{const b=make(p,'button',s,'outline');b.type='button';b.onclick=fn;return b};
const data=[
 [/^(?:how (?:does a |do )?computers? work|what is a computer|computers?)$/i,'How a computer works','Input|Processor|Output',
 'A keyboard sends input to a computer.','The processor follows instructions and uses memory to hold data.','When you type 3 + 4, the calculator displays 7.','A photo editor takes a picture, changes its colours and shows the result.'],
 [/^(?:how do |why do |how can )?(?:airplanes?|aeroplanes?|planes?) (?:fly|stay up)$/i,'How planes fly','Airflow|Wing|Lift',
 'Engines push the plane forward.','Air flowing around a tilted wing turns downward. The pressure difference across the wing produces lift.','In steady level flight, lift balances the weight of the plane.','A paper glider also turns air downward as it moves forward.'],
 [/^(?:(?:how|when) (?:was |did )?(?:the )?earth (?:form|formed)|earth formation|formation of (?:the )?earth)$/i,'How Earth formed','Dust|Rocky bodies|Earth',
 'About 4.5 billion years ago, dust and rock orbited the young Sun.','Small grains stuck together. Gravity drew larger pieces into growing rocky bodies.','Collisions heated the young Earth. Dense metal sank to form its core.','Think of a snowball growing as it rolls. Earth grew by collecting material in orbit.'],
 [/^(?:what (?:is a |are ))?black holes?$/i,'Black holes','Mass|Gravity|Event horizon',
 'A black hole is a region where gravity prevents even light from escaping.','Its boundary is called the event horizon.','Some black holes form when massive stars collapse.','Astronomers can track nearby stars to infer the mass of an invisible companion.'],
 [/^(?:how (?:does a |do ))?solar panels?(?: generate electricity| produce electricity| work)?$/i,'Solar electricity','Sunlight|Solar cell|Current',
 'Sunlight transfers energy to electrons in a solar cell.','An electric field separates charges inside the cell.','A closed circuit lets current flow through a device.','A solar calculator uses this current to power its display.'],
 [/^(?:why do |how do )?soap bubbles?(?: show| have| make)? (?:rainbow )?colou?rs?$/i,'Colours on a soap bubble','Reflection|Interference|Colour',
 'Light reflects from both sides of a thin soap film.','The reflected waves overlap. Some colours become stronger while others cancel.','The film varies in thickness, so you see different colours across it.','An oil film on water can show similar coloured bands.'],
 [/^(?:electricity(?: and ohm[’']?s law)?|ohm[’']?s law)$/i,'Electricity and Ohm’s law','Voltage|Resistance|Current',
 'Electric current is the flow of charge. Voltage drives that flow.','For a resistor at constant temperature, voltage equals current times resistance. V = I × R.','With 6 volts across 3 ohms, I = 6 ÷ 3 = 2 amperes.','Double the resistance to 6 ohms at the same voltage and the current halves to 1 ampere.'],
 [/^(?:what is )?gravity$/i,'Gravity','Earth|Pull|Fall',
 'Gravity is the attraction between objects with mass.','Earth pulls objects towards its centre.','A ball thrown up slows down and falls back.','Gravity also keeps the Moon in orbit around Earth.']
];
const translated=[
 ['Gravity','गुरुत्वाकर्षण|द्रव्यमान वाली वस्तुएँ एक दूसरे को खींचती हैं।|पृथ्वी गेंद को अपनी ओर खींचती है।|ऊपर फेंकी गेंद नीचे लौटती है।','ಗುರುತ್ವಾಕರ್ಷಣೆ|ದ್ರವ್ಯರಾಶಿ ಇರುವ ವಸ್ತುಗಳು ಪರಸ್ಪರ ಸೆಳೆಯುತ್ತವೆ.|ಭೂಮಿ ಚೆಂಡನ್ನು ತನ್ನ ಕಡೆಗೆ ಸೆಳೆಯುತ್ತದೆ.|ಮೇಲಕ್ಕೆ ಎಸೆದ ಚೆಂಡು ಕೆಳಗೆ ಬರುತ್ತದೆ.','ஈர்ப்பு விசை|நிறையுள்ள பொருள்கள் ஒன்றையொன்று ஈர்க்கின்றன.|பூமி பந்தைத் தன் மையத்தை நோக்கி இழுக்கிறது.|மேலே எறிந்த பந்து மீண்டும் கீழே விழுகிறது.'],
 ['How Earth formed','','ಭೂಮಿ ಹೇಗೆ ರೂಪುಗೊಂಡಿತು?|ಸೂರ್ಯನ ಸುತ್ತ ಧೂಳು ಮತ್ತು ಕಲ್ಲುಗಳು ಸುತ್ತುತ್ತಿದ್ದವು.|ಗುರುತ್ವಾಕರ್ಷಣೆಯಿಂದ ಅವು ಸೇರಿ ದೊಡ್ಡ ಕಾಯಗಳಾದವು.|ಸುಮಾರು ೪೫೦ ಕೋಟಿ ವರ್ಷಗಳ ಹಿಂದೆ ಭೂಮಿ ರೂಪುಗೊಂಡಿತು.',''],
 ['Colours on a soap bubble','','ಸಾಬೂನು ಗುಳ್ಳೆಯ ಬಣ್ಣಗಳು|ತೆಳುವಾದ ಪದರದ ಎರಡೂ ಬದಿಗಳಿಂದ ಬೆಳಕು ಪ್ರತಿಫಲಿಸುತ್ತದೆ.|ಬೆಳಕಿನ ಅಲೆಗಳು ಸೇರಿ ಕೆಲವು ಬಣ್ಣಗಳು ಹೆಚ್ಚು ಪ್ರಕಾಶಿಸುತ್ತವೆ.|ಪದರದ ದಪ್ಪ ಬದಲಾದಂತೆ ಬಣ್ಣಗಳು ಬದಲಾಗುತ್ತವೆ.','']
];
const visual=labels=>'flow7'+JSON.stringify(labels);
const trim=q=>q.toLowerCase().replace(/[?!.]+$/,'').replace(/^explain (?:the )?/,'').trim();
window.preparedDemo=(q,el)=>{
 const key=trim(q);
 if(/^(?:what is (?:the )?)?(?:water cycle|fractions?|solar system|magnets?)$/.test(key)){
  const i=/water/.test(key)?1:/fraction/.test(key)?2:/solar/.test(key)?3:4;
  const x=lessons[i].l[lang];el.dataset.visual=['','water12','fraction12','solar12','magnet12'][i];
  output(el,x[0],schoolMode()===1?(lang?easyText[lang-1][i].split('|'):simple[i]):x.slice(1,4),'Prepared lesson · Luma',i);return true
 }
 const row=data.find(r=>r[0].test(key));if(!row)return false;
 const [,title,labels,...lines]=row;
 const local=translated.find(t=>t[0]===title)?.[lang];
 if(lang&&!local)return false;
 const [heading,...steps]=lang?local.split('|'):[title,...lines];
 el.dataset.visual=lang?'words':title==='How Earth formed'?'earth12':visual(labels.split('|'));
 output(el,heading,steps,'Prepared lesson · Luma');return true
};
window.rememberLesson=(el,title,lines,source,topic)=>{
 el.lang=locale();
 const text=lines.join(' ');
 const mismatch=lang&&/[a-z]{3}/i.test(text)&&![null,/[\u0900-\u097f]/,/[\u0c80-\u0cff]/,/[\u0b80-\u0bff]/][lang].test(text);
 if(mismatch)el.lang='en';else if(/[\u0900-\u097f]/.test(text))el.lang='hi';
 const badge=/Generated answer|Cached answer|Qwen 0\.5B|On-device AI|Based on the supplied text/.test(source)?'Generated · verify before use':
 /PDF|Original passage|Wikipedia/i.test(source+title)?'Source text':/Calculated|Computed/i.test(source)?'Calculated on device':
 el.id==='schoolReply'||/Study guide|Related Luma lesson/.test(source)?'Curriculum knowledge base':'Prepared lesson';
 make(el,'small',badge+(mismatch?' · English only here.':''),'origin12');
 if(!el.lastQuestion)return;
 el.lesson={title,lines,source,topic,key:el.lastQuestion,visual:el.dataset.visual};
};
window.followLesson=(el,q)=>{
 const prev=el.lesson;if(!prev)return false;
 const cmd=trim(q).replace(/^(?:please |show me |give me |give |ask me |try )/,'');
 const {title,lines,source,topic,key,visual:cue}=prev;
 if(/^(?:an? )?(?:animation|pictures?|using pictures|with pictures)$/.test(cmd)){
  el.dataset.visual=cue||'';output(el,title,lines,source,topic);el.querySelector('.film6')?.click();return true
 }
 if(/^(?:this )?in sign[- ]supported format$|^signs?$/.test(cmd)){
  window.follow10(el,title,[lines.join(' ')],source);return true
 }
 if(/^(?:a )?quiz$/.test(cmd)){
  if(topic===0||/photosynthesis/i.test(key)){plant11();return true}
  if(topic>0){nav('learn');pick(topic);$('quiz').scrollIntoView({block:'center'});return true}
  const phrase=lines.find(l=>l.split(/\s+/).length>3)||lines[0];
  const parts=phrase.split(/\s+/),target=parts.reduce((a,b)=>a.length>b.length?a:b);
  make(el,'strong',phrase.replace(target,'_____'));
  const input=make(el,'input','');input.ariaLabel='Missing word';
  const note=make(el,'p','Fill in the missing word.');note.role='status';
  action(el,'Check',()=>{note.textContent=trim(input.value)===trim(target)?'Correct! '+phrase:'Try again. The word starts with '+Array.from(target)[0]+'. '+(lines[1]||'')});
  action(el,'Show answer',()=>note.textContent=phrase);return true
 }
 if(/^(?:again|make it (?:simpler|easier)|another example|a different example|simplify)$/.test(cmd)){
  el.dataset.visual=cue||'';
  let steps=lines.flatMap(l=>l.split(/(?<=[.!?।])\s+/));
  if(/simpl|easier/.test(cmd)&&topic>=0&&topic<5){steps=lang?easyText[lang-1][topic].split('|'):simple[topic]}
  if(!lang&&/simpl|easier/.test(cmd)&&/deep learning/i.test(key))steps=['Show the computer many examples.','It finds simple shapes first.','It combines the shapes to recognise a hand.','Check its guess with a new picture.'];
  if(/example/.test(cmd)){
   const alt=/deep learning/i.test(key)?'A speech model learns sound patterns from recordings, then combines them to recognise words.':/photosynthesis/i.test(key)?'A mint plant on a sunny windowsill uses light, water and carbon dioxide to make sugar.':'';
   output(el,title,lang||!alt?[steps.at(-1)]:[alt],lang||!alt?'Review · '+source:'Prepared example');el.lesson=prev;return true
  }
  output(el,title,steps,source,topic);el.lesson=prev;
  const body=el.querySelector('pre');let i=0;
  const render=()=>{body.textContent=(i+1)+' / '+steps.length+'\n'+steps[i]};
  action(el,'Previous step',()=>{i=Math.max(0,i-1);render()});
  action(el,'Next step',()=>{i=Math.min(steps.length-1,i+1);render()});render();return true
 }
 return false
};
window.languageRequest=(q,el)=>{
 const m=q.match(/^(.*?)\s+in (English|Hindi|Kannada|Tamil)[?.!]*$/i);
 if(!m)return q;
 const idx=['english','hindi','kannada','tamil'].indexOf(m[2].toLowerCase());
 if(idx!==lang){$('language').value=idx;$('language').onchange()}
 return /^(?:explain|explain (?:this|it))$/i.test(m[1])&&el.lesson?el.lesson.key:m[1]
};
window.studyTools12=el=>{
 if(!el.lesson)return;
 const row=make(el,'details','');make(row,'summary','Practise or change the explanation');
 for(const cmd of ['Make it simpler','Give another example','Show me an animation','Ask me a quiz'])action(row,cmd,()=>{pause();el.replaceChildren();window.followLesson(el,cmd)});
};
window.providerConfig=type=>window.studioText('Gemini configuration error')+' · '+window.studioText(type==='restricted'?'Authenticated educator access required.':'Server key missing.');
window.providerError=(code,detail)=>{
 const message={401:'Credential rejected. Contact the administrator.',403:'Provider access denied.',404:'Model or service not found.',429:'Quota or request limit reached. Wait and retry.',504:'Provider timed out. Try a shorter question.'}[code];
 const raw=typeof detail==='string'?detail.trim():'';
 const summary=window.studioText(message||'Check server configuration.');
 return code+' · '+(raw||summary)+(lang&&raw&&raw!==summary?' · '+summary:'')
};
window.providerNotice=(el,q)=>{
 if(!el.failure)return;
 const block=make(el,'div','','origin12');block.role='status';block.textContent=el.failure;
 if(q&&q.length<=140&&!$('text').dataset.document){
  const link=make(block,'a',' · '+window.studioText('Search Wikipedia'));
  link.target='_blank';link.rel='noopener noreferrer';
  link.href='https://'+['en','hi','kn','ta'][lang]+'.wikipedia.org/wiki/Special:Search?search='+encodeURIComponent(q)
 }
 el.prepend(block)
};
const status=make($('askExamples'),'div',window.studioText('Prepared lessons and calculations are available on this device.'),'origin12');
status.role='status';
const apiBase=document.querySelector('meta[name="API_BASE_URL"]')?.content||'';
window.aiAvailable=backend||!!apiBase;
function offline(active){
 const notice=$('keyNotice');
 notice.textContent=active?'AI offline (using curriculum & SVG fallback)':'';
 notice.hidden=!active;status.hidden=active
}
const offlineResponses=new WeakSet();
window.aiOfflineResponse=r=>offlineResponses.has(r);
window.aiFetch=async(path,options)=>{
 let response;
 try{
  response=await fetch(apiBase+path,{...options,credentials:apiBase?'include':'same-origin',redirect:'error'})
 }catch(error){
  if(error.name!=='AbortError')offline(true);
  throw error
 }
 if(response.ok){
  if(path==='/api/school-help')offline(false);
 }else{
  const rejected=[401,429].includes(response.status)||([400,403].includes(response.status)&&
   /API_KEY_(INVALID|EXPIRED)|api key.*(?:invalid|not valid|expired)|quota|RESOURCE_EXHAUSTED/i.test(await response.clone().text()));
  if(rejected){offlineResponses.add(response);offline(true)}
 }
 return response
};
function showStatus(s){
 if(s?.key_missing||s?.primary==='missing-key'||s?.error||!window.aiAvailable)offline(true);
  if($('askExamples').querySelector('input:checked'))return;
  status.textContent=window.studioText('Prepared lessons and calculations are available on this device.');
  if(s?.primary==='gemini'&&$('vertex7')){$('vertex7').checked=false;$('vertex7').disabled=true;$('vertex7').parentElement.hidden=true}
  if(s?.error)status.textContent=s.error;
  if(s?.primary==='local'&&s.local)status.textContent=window.studioText('Server AI · Ollama enabled for new questions.');
  if(s?.primary==='gemini')status.textContent=window.studioText('Gemini · Adult educators only. Use fictional questions. Do not enter personal information.');
  if(s?.primary==='restricted')status.textContent=window.providerConfig(s.primary);
  if(s?.lab)status.textContent=s.primary==='gemini'?window.studioText('Unmatched typed questions go to Gemini. Use fictional questions only.'):'Google Cloud adult lab configured · Tick Adult lab to send a fictional question.'
}
if(window.aiAvailable){
 window.schoolStatus12=window.aiFetch('/api/school-status',{cache:'no-store',signal:AbortSignal.timeout(3000)})
 .then(r=>r.ok?r.json():{error:providerError(r.status,'Unable to check the AI server.')})
 .catch(e=>({error:e.name==='TimeoutError'?providerError(504):window.studioText('Unable to check the AI server.')}));
 window.schoolStatus12.then(showStatus)
}else offline(true)
const changeLanguage=$('language').onchange;
$('language').onchange=()=>{changeLanguage();Promise.resolve(window.schoolStatus12).then(showStatus)};
const cancel=action($('askExamples'),'Cancel request',()=>{
 const el=$('response');el.seq=(el.seq||0)+1;el.pending?.abort();el.textContent='Request cancelled.';cancel.hidden=true
});
cancel.hidden=true;window.cancelDemo=cancel;
for(const input of $('askExamples').querySelectorAll('input[type=checkbox]')){
 input.addEventListener('change',()=>{
  $('text').dispatchEvent(new Event('input'));
  if(!input.checked)Promise.resolve(window.schoolStatus12).then(showStatus);
  status.textContent=$('vertex7')?.checked?'Google Cloud adult lab · Fictional typed questions only':$('askExamples').querySelector('input:checked')?'Direct AI requested · Availability checked when you ask':'Prepared lessons available'
 })
}

const library=document.createElement('section');
$('wordList').before(library);
const field=make(library,'input','');
field.type='search';field.placeholder='Find a dictionary word, e.g. water';field.ariaLabel='Find an ISL dictionary word';
field.style.width='100%';
const matches=make(library,'div','','links');
const dictionary=Object.keys(window.islKeys10).sort();
function listSigns(){
 const term=field.value.trim().toLowerCase();
 matches.replaceChildren();
 const hits=term?dictionary.filter(k=>k.startsWith(term)).slice(0,12):['water','earth','sun','teacher','school','happy'].filter(k=>dictionary.includes(k));
 if(!hits.length){
  make(matches,'small','No matching recording. English letters can be fingerspelled.');
  if(/^[a-z ]{1,30}$/.test(term))action(matches,'Fingerspell',()=>spell(term));
 }
 for(const key of hits)action(matches,key,()=>{
  schoolPlayer(key);
  const p=$('media');
  window.follow10(p,key,[key],'ISLV Dictionary · Bridge Connectivity Solutions');
  action(p,'Practise with camera',()=>{$('player').close();nav('sign');if(!Array.from($('target').options).some(x=>x.value===key))$('target').add(new Option(key,key));$('target').value=key;$('camera').focus();toast('Use a saved personal shortcut or practise the letters. Check each prediction.')});
  action(p,'Add to question',()=>{$('player').close();nav('sign');window.writeLetter(key)})
 })
}
field.oninput=listSigns;listSigns();
const help=make($('demo7'),'details','');
make(help,'summary','How to use Luma');
make(help,'p','Choose a path and language. Ask a question or choose a class and chapter. Try the reading settings for larger text, stronger contrast or reduced motion. Use Sign library for recorded keywords. Use Sign & ask for app shortcuts and spelling.');
const zoom=action($('sheet').querySelector('.tools'),'Zoom in',()=>{
 const big=zoom.textContent==='Zoom in';$('paper').style.setProperty('max-width',big?'none':'100%','important');$('paper').style.width=big?'160%':'100%';zoom.textContent=big?'Fit page':'Zoom in'
});
$('sheet').style.overflow='auto';
})();

function concept12(key,i,u,{ctx,dot,txt,line,boxy,green,gold,ink,violet}){
 switch(key){
 case 'plant12':
  dot(162,144,44,gold);line(480,183,480,314,green,10);boxy(367,307,226,20,'#ae744a');
  for(const k of [-1,1]){
   ctx.beginPath();ctx.ellipse(480+k*65,185,83,31,k*-.52,0,Math.PI*2);ctx.fillStyle=green;ctx.fill()
  }
  line(206,146,363,166,gold);dot(206+157*u,146+20*u,9,gold);txt('H₂O ↑',361,282,28,'#8ad4ff');
  txt('CO₂ →',259,235,32,ink);txt('→ O₂',706,157,32,green);dot(478,294-u*81,8,'#86cdff');return true;
 case 'earth12':{
  const phase=Math.min(1,(i+u)/3);
  dot(480,205,12+phase*91,'#dd8c59');
  for(let j=0;j<74;j++){
   const a=j*2.4+u,r=(115+j*3)*(1-phase)+75*phase;
   dot(480+Math.cos(a)*r,205+Math.sin(a)*r*.32,3+j%6,j%2?gold:violet)
  }
  if(i>=2)dot(480,205,36,gold);return true
 }
 case 'fraction12':
  for(let k=0;k<4;k++){
   ctx.beginPath();ctx.moveTo(480,210);ctx.arc(480,210,117,k*Math.PI/2,(k+1)*Math.PI/2);ctx.closePath();
   ctx.fillStyle=k<Math.floor(2*u)?gold:'#344e72';ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.stroke()
  }
  txt('2 / 4 = 1 / 2',762,220,34,green);return true;
 case 'solar12':
  dot(480,210,43,gold);
  for(let j=0;j<8;j++){
   const r=81+j*42,a=j*2+u*2/(j+1);
   ctx.beginPath();ctx.ellipse(480,210,r,r*.32,0,0,Math.PI*2);ctx.strokeStyle='#7186a9';ctx.lineWidth=1;ctx.stroke();
   dot(480+r*Math.cos(a),210+r*.32*Math.sin(a),j===4?16:9,j===2?green:violet)
  }return true;
 case 'water12':
  dot(155,137,44,gold);boxy(94,306,775,35,'#46a9dd');
  for(let j=0;j<4;j++)dot(460+56*j,145-j%2*24,45,ink);
  for(let j=0;j<8;j++){
   const k=(u+j/8)%1;
   dot(270+j*15,300-k*155,6,green);line(580+j*22,181+k*108,580+j*22,196+k*108,'#72cafa')
  }
  txt('↑',225,255,62,green);txt('↓',801,255,62,ink);return true;
 case 'magnet12':
  for(let j=0;j<2;j++){
   const x=92+j*485+(j?-1:1)*u*72;
   for(let k=0;k<2;k++){boxy(x+145*k,151,145,112,k?'#087e72':'#a3394d');txt(k?'S':'N',x+145*k+72,221,42)}
  }return true;
 default:return false
 }
}
