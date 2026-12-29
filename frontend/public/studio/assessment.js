// Keep first-try scores separate from practice. Store no document text or answers.
window.pageAssessment=(()=>{
const levels=['standard','easy','gentle'],memory=new Map();
const fresh=()=>({difficultyLevel:'standard',consecutiveWeakPages:0,consecutiveStrongPages:0,
 recentWrongCount:0,recent:[],lastPage:null,pages:{}});
function load(key){
 if(!memory.has(key)){
  let data;
  try{data=JSON.parse(localStorage.getItem(key))}catch{}
  memory.set(key,levels.includes(data?.difficultyLevel)&&data.pages&&Array.isArray(data.recent)?data:fresh())
 }
 return memory.get(key)
}
function level(state,next){
 state.difficultyLevel=next;
 state.consecutiveWeakPages=state.consecutiveStrongPages=state.recentWrongCount=0;
 state.recent=[];state.lastPage=null
}
function record(state,num,page,index,right){
 const first=page.results[index]==null;
 if(first)page.results[index]=right;
 if(right)page.done[index]=true;
 state.recent.push(!right);
 if(state.recent.length>10)state.recent.shift();
 state.recentWrongCount=state.recent.filter(Boolean).length;
 const complete=page.results.filter(x=>x!=null).length===page.count;
 if(!page.rated&&(!right||complete)){
  page.rated=true;
  const adjacent=state.lastPage===num-1;
  state.lastPage=num;
  state.consecutiveWeakPages=right?0:1+(adjacent?state.consecutiveWeakPages:0);
  state.consecutiveStrongPages=!right?0:1+(adjacent?state.consecutiveStrongPages:0)
 }
 const i=levels.indexOf(state.difficultyLevel);
 if(state.recentWrongCount>=6||state.consecutiveWeakPages>=3)level(state,levels[Math.min(2,i+1)]);
 else if(state.consecutiveStrongPages>=2)level(state,levels[Math.max(0,i-1)])
}
const copy=()=>tr(
 'Page quiz|Level|Standard|Easy|Gentle|Extra hints on|Reset level|Listen to question|Next question|Well done!|Try again. You can do it.|Chapter Assessment|First try|Review|No missed questions yet.|Page|Question|Yes|No|Look at the picture and the words.|Tap the matching ending.|Not enough readable words for a quiz.|Listen to feedback|Page complete|Check the page again.',
 'पृष्ठ अभ्यास|स्तर|सामान्य|आसान|बहुत आसान|अतिरिक्त संकेत चालू|स्तर रीसेट करें|सवाल सुनें|अगला सवाल|शाबाश!|फिर कोशिश करें। आप कर सकते हैं।|अध्याय मूल्यांकन|पहली कोशिश|दोहराएँ|अभी कोई गलती नहीं।|पृष्ठ|सवाल|हाँ|नहीं|चित्र और शब्द देखें।|सही जोड़ी चुनें।|अभ्यास के लिए पर्याप्त शब्द नहीं हैं।|जवाब सुनें|पृष्ठ पूरा हुआ|पृष्ठ फिर देखें।',
 'ಪುಟದ ಅಭ್ಯಾಸ|ಹಂತ|ಸಾಮಾನ್ಯ|ಸುಲಭ|ಅತಿ ಸುಲಭ|ಹೆಚ್ಚುವರಿ ಸುಳಿವುಗಳು|ಹಂತ ಮರುಹೊಂದಿಸಿ|ಪ್ರಶ್ನೆ ಕೇಳಿ|ಮುಂದಿನ ಪ್ರಶ್ನೆ|ಶಾಬಾಶ್!|ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. ನಿಮ್ಮಿಂದ ಸಾಧ್ಯ.|ಅಧ್ಯಾಯ ಮೌಲ್ಯಮಾಪನ|ಮೊದಲ ಪ್ರಯತ್ನ|ಮತ್ತೆ ನೋಡಿ|ಇನ್ನೂ ತಪ್ಪುಗಳಿಲ್ಲ.|ಪುಟ|ಪ್ರಶ್ನೆ|ಹೌದು|ಇಲ್ಲ|ಚಿತ್ರ ಮತ್ತು ಪದಗಳನ್ನು ನೋಡಿ.|ಸರಿಯಾದ ಜೋಡಿ ಆರಿಸಿ.|ಅಭ್ಯಾಸಕ್ಕೆ ಸಾಕಷ್ಟು ಪದಗಳಿಲ್ಲ.|ಉತ್ತರ ಕೇಳಿ|ಪುಟ ಮುಗಿದಿದೆ|ಪುಟ ಮತ್ತೆ ನೋಡಿ.',
 'பக்கப் பயிற்சி|நிலை|இயல்பு|எளிது|மிக எளிது|கூடுதல் குறிப்புகள்|நிலையை மீட்டமை|கேள்வியைக் கேள்|அடுத்த கேள்வி|அருமை!|மீண்டும் முயலுங்கள். உங்களால் முடியும்.|அத்தியாய மதிப்பீடு|முதல் முயற்சி|மீள்பார்வை|இன்னும் தவறுகள் இல்லை.|பக்கம்|கேள்வி|ஆம்|இல்லை|படத்தையும் சொற்களையும் பார்.|சரியான இணையைத் தொடு.|பயிற்சிக்குப் போதிய சொற்கள் இல்லை.|பதிலைக் கேள்|பக்கம் முடிந்தது|பக்கத்தை மீண்டும் பார்.'
).split('|');
const prompts=()=>[
 tr('Which word completes this line from the page?|Do these words appear together on this page?|Tap the word that follows this one on the page.',
 'पंक्ति किस शब्द से पूरी होगी?|क्या ये शब्द पृष्ठ पर साथ हैं?|पृष्ठ पर इसके बाद का शब्द चुनें।',
 'ಸಾಲನ್ನು ಯಾವ ಪದ ಪೂರ್ಣಗೊಳಿಸುತ್ತದೆ?|ಈ ಪದಗಳು ಪುಟದಲ್ಲಿ ಒಟ್ಟಿಗೆ ಇವೆಯೇ?|ಪುಟದಲ್ಲಿ ಇದರ ನಂತರದ ಪದ ಆರಿಸಿ.',
 'வரியை நிறைவு செய்யும் சொல் எது?|இச்சொற்கள் பக்கத்தில் ஒன்றாக உள்ளனவா?|பக்கத்தில் அடுத்து வரும் சொல்லைத் தொடு.'),
 tr('Choose the missing word.|Are these words together?|Match the next word.',
 'छूटा शब्द चुनें।|क्या ये शब्द साथ हैं?|अगला शब्द मिलाएँ।',
 'ಬಿಟ್ಟ ಪದ ಆರಿಸಿ.|ಈ ಪದಗಳು ಒಟ್ಟಿಗಿವೆಯೇ?|ಮುಂದಿನ ಪದ ಜೋಡಿಸಿ.',
 'விடுபட்ட சொல்லைத் தேர்ந்தெடு.|இவை இணைந்துள்ளனவா?|அடுத்த சொல்லை இணை.'),
 tr('Fill the gap.|Together?|Find the pair.',
 'खाली जगह भरें।|साथ हैं?|जोड़ी खोजें।','ಪದ ತುಂಬಿ.|ಒಟ್ಟಿಗಿವೆಯೇ?|ಜೋಡಿ ಹುಡುಕಿ.','நிரப்பு.|ஒன்றாகவா?|இணையைக் கண்டுபிடி.')
].map(s=>s.split('|'));
const kinds=['mcq','yes_no','match','mcq','yes_no'];
const tokenize=s=>s.match(/[\p{L}\p{M}\d]+/gu)||[];
const skip=/^(other|some|your|does|think|happens|must|than|these|through|next|about|a|an|the|from|this|that|was|and|into|of|with|in|on|as|is|are|or|by|to|have|has|for|it|we|you|can|will|which|its|when|what|how|figure|activity|chapter|following|they|their|would|such|our|then|also|any|were|consider|there|each|been|had|may|at)$/i;
// Prefer salient pairs, but require each pair to occur in the student's page.
const cues=['magnesium ribbon','white powder','magnesium oxide','white flame','chemical reactions','chemical change','room temperature','daily life','iron pan','food gets','chemical equation','balanced chemical','number of atoms','electric circuit','water vapour','green leaves','food chain','equal parts','horizontal line','vertical line'];
// These cues are public vocabulary, not excerpts. Only ask when the source phrase is present.
const topics=[
 ['white powder','What colour is the powder?|Powder colour?','चूर्ण किस रंग का है?|चूर्ण का रंग?','ಪುಡಿಯ ಬಣ್ಣ ಯಾವುದು?|ಪುಡಿಯ ಬಣ್ಣ?','பொடியின் நிறம் என்ன?|பொடியின் நிறம்?'],
 ['magnesium ribbon','What is the ribbon made of?|Ribbon material?','पट्टी किसकी बनी है?|पट्टी किसकी है?','ಪಟ್ಟಿ ಯಾವುದರಿಂದ ಮಾಡಿದೆ?|ಪಟ್ಟಿಯ ವಸ್ತು?','நாடா எதனால் ஆனது?|நாடாவின் பொருள்?'],
 ['chemical equation','What kind of equation does this page describe?|Which equation?','कैसा समीकरण बताया है?|कौन सा समीकरण?','ಯಾವ ರೀತಿಯ ಸಮೀಕರಣ ಇಲ್ಲಿದೆ?|ಯಾವ ಸಮೀಕರಣ?','எந்த வகைச் சமன்பாடு இங்கு உள்ளது?|எந்தச் சமன்பாடு?'],
 ['electric circuit','What kind of circuit is on this page?|Which circuit?','कैसा परिपथ है?|कौन सा परिपथ?','ಇದು ಯಾವ ರೀತಿಯ ಮಂಡಲ?|ಯಾವ ಮಂಡಲ?','எந்த வகைச் சுற்று இது?|எந்தச் சுற்று?']
];
const glossary={
 white:'सफेद|ಬಿಳಿ|வெள்ளை',powder:'चूर्ण|ಪುಡಿ|பொடி',magnesium:'मैग्नीशियम|ಮೆಗ್ನೀಸಿಯಂ|மெக்னீசியம்',
 ribbon:'पट्टी|ಪಟ್ಟಿ|நாடா',flame:'लौ|ಜ್ವಾಲೆ|சுடர்',oxide:'ऑक्साइड|ಆಕ್ಸೈಡ್|ஆக்சைடு',
 chemical:'रासायनिक|ರಾಸಾಯನಿಕ|வேதி',equation:'समीकरण|ಸಮೀಕರಣ|சமன்பாடு',reactions:'अभिक्रियाएँ|ಕ್ರಿಯೆಗಳು|வினைகள்',
 electric:'विद्युत|ವಿದ್ಯುತ್|மின்',circuit:'परिपथ|ಮಂಡಲ|சுற்று',milk:'दूध|ಹಾಲು|பால்',
 iron:'लोहा|ಕಬ್ಬಿಣ|இரும்பு',air:'हवा|ಗಾಳಿ|காற்று',water:'पानी|ನೀರು|நீர்',oxygen:'ऑक्सीजन|ಆಮ್ಲಜನಕ|ஆக்சிஜன்',
 colour:'रंग|ಬಣ್ಣ|நிறம்',gas:'गैस|ಅನಿಲ|வாயு',temperature:'तापमान|ತಾಪಮಾನ|வெப்பநிலை',change:'बदलाव|ಬದಲಾವಣೆ|மாற்றம்'
};
const translate=w=>lang&&Object.hasOwn(glossary,w.toLowerCase())?glossary[w.toLowerCase()].split('|')[lang-1]:w;
function evidence(rows){
 const lines=rows.filter(r=>!r.heading).flatMap(r=>r.text.split(/[.!?।;:\n]+/)).map(tokenize).filter(a=>a.length);
 const all=lines.flat(),vocab=[...new Set(all.filter(w=>!skip.test(w)&&w.length>1))];
 const pairs=[],seen=new Set();
 for(const line of lines)for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],pair=(a+' '+b).toLowerCase();
  if(seen.has(pair)||skip.test(b)||b.length<2)continue;
  seen.add(pair);
  const rank=cues.indexOf(pair);
  pairs.push({line,i,a,b,rank:rank>=0?rank:skip.test(a)?100:50})
 }
 pairs.sort((a,b)=>a.rank-b.rank);
 const topic=topics.find(([phrase])=>seen.has(phrase));
 return {topic,pairs,vocab,size:all.length,source:lines.map(line=>line.join(' ').toLowerCase()).join('\n')}
}
function build(data,num,index,levelIndex,remote){
 const {pairs,vocab,source}=data,kind=kinds[index],t=copy();
 if(index===0&&data.topic){
  const [target,noun]=data.topic[0].split(' ');
  const others=[...new Set(vocab.map(w=>w.toLowerCase()).filter(w=>w!==target&&w!==noun&&!source.includes(w+' '+noun)))];
  if(others.length>=3){
   if(lang)others.sort((a,b)=>Number(Object.hasOwn(glossary,b))-Number(Object.hasOwn(glossary,a)));
   const options=others.slice(0,3-levelIndex).map(translate);
   options.splice(num%(options.length+1),0,translate(target));
   return {kind,stem:remote?.[0]?.prompt||data.topic[1+lang].split('|')[levelIndex?1:0],
    clue:'',target:translate(target),options,hint:'💡 '+(remote?.[0]?.hint||t[24])+' '+translate(target)+' '+translate(noun)}
  }
 }
 const p=pairs[index%pairs.length],{line,i,a,b}=p;
 const stem=remote?.[index]?.prompt||prompts()[levelIndex][index%3];
 const span=3-levelIndex;
 const phrase=line.slice(Math.max(0,i-span),i+span+1);
 const gap=Math.min(span,i);
 const distractors=vocab.filter(w=>w.toLowerCase()!==b.toLowerCase()&&!source.includes((a+' '+w).toLowerCase()));
 if(!distractors.length)distractors.push(...vocab.filter(w=>w.toLowerCase()!==b.toLowerCase()));
 const offset=(num*3+index)%Math.max(1,distractors.length);
 let options=distractors.slice(offset).concat(distractors.slice(0,offset)).slice(0,3-levelIndex);
 let target=b,clue;
 if(kind==='yes_no'){
  const replace=options.length&&(num+index)%2===0&&!source.includes((a+" "+options[0]).toLowerCase());
  clue=a+' '+(replace?options[0]:b);options=[t[17],t[18]];target=options[replace?1:0]
 }else{
  if(kind==='match')clue=a+' → ?';
  else{phrase[gap]='___';clue=phrase.join(' ')}
  options.splice((num+index)% (options.length+1),0,b)
 }
 if(kind==='match'){
  const matches=[p];
  for(const candidate of pairs){
   if(matches.length>=4-levelIndex)break;
   if(matches.every(x=>x.a!==candidate.a&&x.b!==candidate.b&&
     !source.includes((x.a+' '+candidate.b).toLowerCase())&&!source.includes((candidate.a+' '+x.b).toLowerCase())))matches.push(candidate)
  }
  if(matches.length>1)return {kind,stem,clue:'',matches,options:matches.flatMap(x=>[x.a,x.b]),target:matches.map(x=>x.a+' '+x.b).join(' · '),hint:'🧩 '+(remote?.[index]?.hint||t[20])}
 }
 const icon=kind==='match'?'🧩':kind==='yes_no'?'🔍':'💡';
 const hint=icon+' '+(remote?.[index]?.hint||t[24])+' “'+a+' '+b+'”';
 return {kind,stem,clue,options,target,hint}
}

function mount(host,doc,num,total,rows,remote){
 const key='luma-assessment-v1:'+learnerKey+':'+doc.docHash;
 const state=load(key),data=evidence(rows),t=copy();
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
 const page=state.pages[num]??={results:[],done:[],index:0};
 const el=(parent,tag,text='',cls='')=>{
  const node=document.createElement(tag);node.textContent=text;node.className=cls;parent.append(node);return node
 };
 const btn=(parent,text,fn,cls='outline')=>{
  const b=el(parent,'button',text,cls);b.type='button';b.onclick=fn;return b
 };
 const check=el(host,'section','','easyCheck');
 const title=el(check,'div','','links');
 el(title,'h3',t[0]);
 const pill=el(title,'small','','sceneBadge');
 const settings=el(check,'div','','links');
 const select=el(settings,'select');select.ariaLabel=t[1];
 levels.forEach((v,i)=>select.add(new Option(t[2+i],v)));
 function setLevel(next){
  pause();level(state,next);
  if(!page.results.length)delete page.count;
  save();draw()
 }
 select.onchange=()=>setLevel(select.value);
 btn(settings,t[6],()=>setLevel('standard'));
 const body=el(check,'div'),recap=el(check,'div');
 function summary(){
  recap.replaceChildren();
  if(num!==total)return;
  const details=el(recap,'details');el(details,'summary',t[11]);
  const missed=[];let answered=0,correct=0;
  for(const [n,row] of Object.entries(state.pages)){
   row.results.forEach((ok,i)=>{
    if(ok==null)return;
    answered++;if(ok)correct++;else missed.push([+n,i])
   })
  }
  el(details,'strong',t[12]+' · '+correct+' / '+answered+(answered?' ('+Math.round(100*correct/answered)+'%)':''));
  if(!missed.length){el(details,'p',t[14]);return}
  const list=el(details,'div','','links');
  for(const [n,i] of missed)btn(list,t[13]+' · '+t[15]+' '+n+' · '+t[16]+' '+(i+1),()=>{
   const row=state.pages[n];row.index=i;row.review=true;save();
   if(n===num)draw();else doc.go(n)
  })
 }
 function draw(){
  body.replaceChildren();summary();
  const difficulty=levels.indexOf(state.difficultyLevel);
  pill.textContent=t[1]+': '+t[2+difficulty]+(difficulty?' · '+t[5]:'');
  select.value=state.difficultyLevel;
  if(!data.pairs.length||data.vocab.length<2){el(body,'p',t[21]);return}
  page.count??=Math.min(5-difficulty,data.size>=140?5:data.size>=50?4:3);
  const i=page.index;
  const q=build(data,num,i,difficulty,remote?.level===state.difficultyLevel?remote.items:null);
  body.dataset.kind=q.kind;
  el(body,'small',t[16]+' '+(i+1)+' / '+page.count);
  el(body,'p',q.stem);
  if(q.clue)el(body,'strong',q.clue);
  const tools=el(body,'div','','links');
  btn(tools,t[7],()=>listenChapter([q.stem,q.clue.replace('___','…'),...q.options]));
  const choices=el(body,'div','','quizChoices'+(q.matches?'':' links'));
  const message=el(body,'p');message.role='status';
  const actions=el(body,'div','','links');
  const done=page.done[i]&&!page.review;
  const retry=page.results[i]===false&&!done;
  if(retry)message.textContent=t[10]+' '+q.hint;
  else if(difficulty)message.textContent=q.matches?q.hint:'💡 '+t[19];
  function answer(word){
   if(!body.isConnected||done)return;
   pause();
   const right=word===q.target;
   if(!page.review)record(state,num,page,i,right);
   if(right){page.review=false;page.done[i]=true}
   else if(page.review){message.textContent=t[10]+' '+q.hint;return}
   save();draw()
  }
  if(q.matches&&!done){
   const left=el(choices,'div','','links'),right=el(choices,'div','','links');
   let selected,remaining=q.matches.length;
   const buttons=q.matches.map(m=>btn(left,m.a,()=>{
    selected=m;
    buttons.forEach((b,j)=>{b.className=q.matches[j]===m?'primary':'outline';b.setAttribute('aria-pressed',q.matches[j]===m)});
    if(retry)message.textContent=q.hint+' '+m.a+' → '+m.b
   }));
   const shuffled=q.matches.slice(1).concat(q.matches[0]);
   for(const m of shuffled){
    const b=btn(right,m.b,()=>{
     if(!selected){message.textContent='🧩 '+t[20];return}
     if(selected!==m)return answer(null);
     buttons[q.matches.indexOf(m)].disabled=b.disabled=true;
     selected=null;message.textContent='✓ '+t[9];
     if(--remaining===0)answer(q.target)
    })
   }
  }else if(!q.matches)for(const word of q.options){
   const button=btn(choices,word,()=>answer(word),done&&word===q.target?'primary':'outline');
   button.disabled=!!done
  }
  if(done){
   message.textContent='✓ '+t[9]+' '+q.target;
   if(i+1<page.count)btn(actions,t[8],()=>{pause();page.index++;save();draw()},'primary');
   else el(actions,'strong',t[23])
  }
  if(message.textContent)btn(actions,t[22],()=>listenChapter([message.textContent]));
 }
 draw()
}
return {mount,topic:rows=>evidence(rows).topic?.[0],difficulty:hash=>load('luma-assessment-v1:'+learnerKey+':'+hash).difficultyLevel}
})();
