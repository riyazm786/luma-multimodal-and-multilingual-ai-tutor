// The scanner keeps the original page. Only a preset topic may leave this device.
window.easyCards=(()=>{
const clean=s=>s.replace(/^\s*n\s+|([.?!])\s+n\s+/g,'$1 ').replace(/\b([A-Z])\s+([a-z]{3,})\b/g,
 (all,a,b)=>/[AI]/.test(a)?all:a+b).replace(/\s+/g,' ').trim();
function prepare(blocks){
 const rows=[],quotes=[];
 for(const block of blocks){
  let text=clean(block.text);
  if(!text||block.type==='teacher_note')continue;
  if(!rows.length&&(/^[“"‘]/.test(text)||quotes.length&&!/[”"’]/.test(quotes.join(' '))&&block.type!=='heading')){
   quotes.push(text);continue
  }
  if(quotes.length&&!rows.length&&block.type!=='heading'&&text.length<50&&/^[-–—]|^[A-Z][a-z]+ (?:[A-Z]\. )?[A-Z][a-z]+$/.test(text)){
   quotes.push(text);continue
  }
  const last=rows.at(-1),heading=block.type==='heading'||/^chapter\s+\d+$/i.test(text);
  if(last&&(heading&&last.heading||last.heading&&/^(and|of|in)\s/i.test(text)||
   !heading&&!last.heading&&!block.marker&&!last.block.marker&&!/[.?!।]$/.test(last.text))){
   last.text+=' '+text;last.ids.push(block.id)
  }else rows.push({text,heading,block,ids:[block.id]})
 }
 return {rows,quote:quotes.join(' ')}
}
const words=()=>tr(
 'Big Idea|Everyday Examples|Visual aid|Key Words|Try One Question|Book quote|Listen|Play|Sign & read answer|Well done!|Try again.|Book figure|Page|of|Which word fits?',
 'मुख्य बात|रोज़ के उदाहरण|चित्र से समझें|खास शब्द|एक सवाल|किताब का उद्धरण|सुनें|चलाएँ|संकेतों के साथ पढ़ें|शाबाश!|फिर कोशिश करें।|किताब का चित्र|पृष्ठ|में से|कौन सा शब्द सही है?',
 'ಮುಖ್ಯ ವಿಚಾರ|ದಿನನಿತ್ಯದ ಉದಾಹರಣೆಗಳು|ಚಿತ್ರದ ಮೂಲಕ ಕಲಿಯಿರಿ|ಮುಖ್ಯ ಪದಗಳು|ಒಂದು ಪ್ರಶ್ನೆ|ಪುಸ್ತಕದ ಉಲ್ಲೇಖ|ಕೇಳಿ|ಆಡಿಸಿ|ಸಂಕೇತಗಳೊಂದಿಗೆ ಓದಿ|ಶಾಬಾಶ್!|ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.|ಪುಸ್ತಕದ ಚಿತ್ರ|ಪುಟ|ಒಟ್ಟು|ಯಾವ ಪದ ಸರಿಹೊಂದುತ್ತದೆ?',
 'முக்கிய கருத்து|அன்றாட எடுத்துக்காட்டுகள்|படம் மூலம் கற்போம்|முக்கிய சொற்கள்|ஒரு கேள்வி|நூல் மேற்கோள்|கேளுங்கள்|இயக்கு|சைகையுடன் படி|அருமை!|மீண்டும் முயலுங்கள்.|நூல் படம்|பக்கம்|மொத்தம்|எந்தச் சொல் பொருந்தும்?'
).split('|');
function reaction(){
 const a=tr(
 'A chemical reaction makes a new substance.|Milk turns sour|A nail rusts|Food cooks|We digest food|Iron|Air and water|Rust|Reactant|A substance we start with.|Product|A new substance made in a reaction.|Which change makes a new substance?|A nail rusts|A nail bends|Bending changes only the shape.',
 'रासायनिक क्रिया से नया पदार्थ बनता है।|दूध खट्टा होता है|कील पर जंग लगती है|खाना पकता है|खाना पचता है|लोहा|हवा और पानी|जंग|अभिकारक|शुरू में मौजूद पदार्थ।|उत्पाद|क्रिया से बना नया पदार्थ।|किस बदलाव से नया पदार्थ बनता है?|कील पर जंग लगना|कील मुड़ना|मुड़ने से केवल आकार बदलता है।',
 'ರಾಸಾಯನಿಕ ಕ್ರಿಯೆಯಿಂದ ಹೊಸ ವಸ್ತು ಉಂಟಾಗುತ್ತದೆ.|ಹಾಲು ಹುಳಿಯಾಗುತ್ತದೆ|ಮೊಳೆ ತುಕ್ಕು ಹಿಡಿಯುತ್ತದೆ|ಆಹಾರ ಬೇಯುತ್ತದೆ|ಆಹಾರ ಜೀರ್ಣವಾಗುತ್ತದೆ|ಕಬ್ಬಿಣ|ಗಾಳಿ ಮತ್ತು ನೀರು|ತುಕ್ಕು|ಕ್ರಿಯಾಕಾರಿ|ಮೊದಲಿದ್ದ ವಸ್ತು.|ಉತ್ಪನ್ನ|ಕ್ರಿಯೆಯಿಂದ ಉಂಟಾದ ಹೊಸ ವಸ್ತು.|ಯಾವ ಬದಲಾವಣೆಯಿಂದ ಹೊಸ ವಸ್ತು ಉಂಟಾಗುತ್ತದೆ?|ಮೊಳೆ ತುಕ್ಕು ಹಿಡಿಯುವುದು|ಮೊಳೆ ಬಾಗುವುದು|ಬಾಗಿದಾಗ ಆಕಾರ ಮಾತ್ರ ಬದಲಾಗುತ್ತದೆ.',
 'வேதிவினையால் புதிய பொருள் உருவாகிறது.|பால் புளிக்கிறது|ஆணி துருப்பிடிக்கிறது|உணவு வேகிறது|உணவு செரிக்கிறது|இரும்பு|காற்றும் நீரும்|துரு|வினைபடு பொருள்|தொடக்கத்தில் உள்ள பொருள்.|விளைபொருள்|வினையால் உருவான புதிய பொருள்.|எந்த மாற்றம் புதிய பொருளை உருவாக்கும்?|ஆணி துருப்பிடித்தல்|ஆணி வளைதல்|வளைந்தால் வடிவம் மட்டுமே மாறும்.'
 ).split('|');
 return {big_idea:a[0],examples:a.slice(1,5),visual:a.slice(5,8),
  keywords:[{term:a[8],definition:a[9]},{term:a[10],definition:a[11]}],
  quiz:{question:a[12],options:a.slice(13,15),correct_index:0,hint:a[15]}}
}
const icons={reaction:'🥛 🔩 🍳 🍎',plant:'🌱 🌰 🍃',growth:'🌰 🌱 🌿',water:'☀️ ☁️ 🌧️',chain:'🌾 🐇 🦊',circuit:'🔋 🎚️ 💡',
 digestion:'🦷 🥣 🍎',lines:'↔ ↕ ↗',acid:'🍋 💧 🧼',indicator:'🔴 💧 🔵',space:'☀️ 🌍 🌙',fraction:'🟠 ◐ ◔',story:'👀 📖 💬',
 ph:'🍋 💧 🧼',power:'📏 ◻️ 🎲',number:'① ➡️ ③',reveal:'📄 💦 ✉️',yoga:'🧍 🙆 🧘'};
// Examples follow the order of the diagram and its three illustrated steps.
const everyday={
 indicator:['Lemon juice|Pure water|Soap solution','नींबू का रस|शुद्ध पानी|साबुन का घोल','ನಿಂಬೆ ರಸ|ಶುದ್ಧ ನೀರು|ಸಾಬೂನು ದ್ರಾವಣ','எலுமிச்சைச் சாறு|தூய நீர்|சோப்புக் கரைசல்'],
 reveal:['Blank card|Water spray|Hidden writing','खाली कार्ड|पानी की फुहार|छिपी लिखावट','ಖಾಲಿ ಹಾಳೆ|ನೀರಿನ ಸಿಂಚನ|ಗುಪ್ತ ಬರಹ','வெற்று அட்டை|நீர்த்துளிகள்|மறைந்த எழுத்து'],
 growth:['Soaked bean|Bean root|First leaf','भीगा बीज|पहली जड़|पहली पत्ती','ನೆನೆಸಿದ ಕಾಳು|ಮೊದಲ ಬೇರು|ಮೊದಲ ಎಲೆ','ஊறிய பயறு|முதல் வேர்|முதல் இலை'],
 lines:['Shelf edge|Door frame|Slide','शेल्फ़ का किनारा|दरवाज़े की चौखट|फिसलपट्टी','ಕಪಾಟಿನ ಅಂಚು|ಬಾಗಿಲ ಚೌಕಟ್ಟು|ಜಾರುಬಂಡಿ','அலமாரி விளிம்பு|கதவு நிலை|சறுக்குமரம்'],
 water:['Drying clothes|Drops on a cold glass|Rain on the roof','सूखते कपड़े|ठंडे गिलास पर बूँदें|छत पर बारिश','ಒಣಗುವ ಬಟ್ಟೆ|ತಣ್ಣನೆಯ ಲೋಟದ ಮೇಲೆ ಹನಿಗಳು|ಛಾವಣಿಯ ಮೇಲೆ ಮಳೆ','உலரும் ஆடைகள்|குளிர்ந்த குவளையில் துளிகள்|கூரையில் மழை'],
 chain:['Garden grass|A grazing rabbit|A hunting fox','बगीचे की घास|घास खाता खरगोश|शिकार करती लोमड़ी','ತೋಟದ ಹುಲ್ಲು|ಹುಲ್ಲು ತಿನ್ನುವ ಮೊಲ|ಬೇಟೆಯಾಡುವ ನರಿ','தோட்டப் புல்|புல் மேயும் முயல்|வேட்டையாடும் நரி'],
 digestion:['Chewing an apple|Mixing food|Taking in nutrients','सेब चबाना|भोजन मिलना|पोषक तत्व सोखना','ಸೇಬು ಅಗಿಯುವುದು|ಆಹಾರ ಬೆರೆಯುವುದು|ಪೋಷಕಾಂಶ ಹೀರುವುದು','ஆப்பிள் மெல்லுதல்|உணவு கலத்தல்|சத்து உறிஞ்சுதல்'],
 plant:['Carrot|Peas|Spinach','गाजर|मटर|पालक','ಕ್ಯಾರೆಟ್|ಬಟಾಣಿ|ಪಾಲಕ್','கேரட்|பட்டாணி|கீரை'],
 acid:['Lemon juice|Pure water|Soapy water','नींबू का रस|शुद्ध पानी|साबुन का पानी','ನಿಂಬೆ ರಸ|ಶುದ್ಧ ನೀರು|ಸಾಬೂನು ನೀರು','எலுமிச்சைச் சாறு|தூய நீர்|சோப்பு நீர்'],
 circuit:['Torch battery|Torch switch|Torch bulb','टॉर्च की बैटरी|टॉर्च का बटन|टॉर्च का बल्ब','ಟಾರ್ಚ್ ಬ್ಯಾಟರಿ|ಟಾರ್ಚ್ ಸ್ವಿಚ್|ಟಾರ್ಚ್ ಬಲ್ಬ್','மின்கலன்|விளக்கு விசை|மின்விளக்கு'],
 fraction:['Whole roti|Two equal pieces|One half','पूरी रोटी|दो बराबर टुकड़े|आधी रोटी','ಇಡೀ ರೊಟ್ಟಿ|ಎರಡು ಸಮ ಭಾಗ|ಅರ್ಧ ರೊಟ್ಟಿ','முழு ரொட்டி|இரு சம பங்குகள்|அரை ரொட்டி'],
 power:['Tile edge|Floor tile|A die','टाइल का किनारा|फर्श की टाइल|पासा','ಹೆಂಚಿನ ಅಂಚು|ನೆಲದ ಟೈಲ್|ದಾಳ','ஓட்டின் விளிம்பு|தரை ஓடு|பகடை'],
 number:['Start at 2|Add 1|Reach 3','२ से शुरू|१ जोड़ें|३ पर पहुँचें','೨ ರಿಂದ ಆರಂಭ|೧ ಸೇರಿಸಿ|೩ ತಲುಪಿ','2 இல் தொடங்கு|1 கூட்டு|3 ஐ அடை'],
 yoga:['Stand tall|Lift arms|Rest arms','सीधे खड़े हों|हाथ उठाएँ|हाथ नीचे करें','ನೇರ ನಿಲ್ಲಿ|ಕೈ ಎತ್ತಿ|ಕೈ ಇಳಿಸಿ','நிமிர்ந்து நில்|கைகளை உயர்த்து|கைகளை இறக்கு'],
 story:['Notice a picture|Read a sentence|Tell a friend','चित्र देखें|एक वाक्य पढ़ें|दोस्त को बताएँ','ಚಿತ್ರ ನೋಡಿ|ಒಂದು ವಾಕ್ಯ ಓದಿ|ಗೆಳೆಯರಿಗೆ ಹೇಳಿ','படத்தைப் பார்|ஒரு வரி படி|நண்பரிடம் சொல்'],
 space:['Sunshine|Our planet|Moonlight','धूप|हमारा ग्रह|चाँदनी','ಬಿಸಿಲು|ನಮ್ಮ ಗ್ರಹ|ಬೆಳದಿಂಗಳು','சூரிய ஒளி|நம் கோள்|நிலவொளி']
};
everyday.ph=everyday.acid;
const fits=(s,l)=>[/[a-z]/i,/[अ-ह]/,/[ಕ-ಹ]/,/[அ-ஹ]/][l].test(s);
function local(kind,focus){
 if(kind==='reaction')return reaction();
 const [title,...parts]=easyPack(kind),visual=parts.slice(0,3),facts=parts.slice(3,6);
 const examples=everyday[kind][lang].split("|");
 const keywords=visual.map((term,i)=>({term,definition:facts[i]}));
 const question=words()[14]+' '+facts[1].replace(visual[1],'___');
 const idea=shortNarration([facts[0]],12)[0]||title;
 const card={big_idea:idea,examples,visual,keywords,quiz:{question,options:[visual[0],visual[1]],correct_index:1,hint:facts[1]}};
 if(kind==='story'&&focus&&fits(focus,lang)){
  // Use a short complete thought from an unfamiliar passage, never a cut-off line.
  const sentence=teachingBeats([focus]).find(s=>s.split(/\s+/).length<=12&&/[.!?।]$/.test(s));
  if(sentence)card.big_idea=sentence
 }
 return card
}
function add(parent,tag,text='',cls=''){
 const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n
}
function diagram(host,labels,kind){
 const bar=add(host,'div','','easyFlow');
 labels.forEach((label,i)=>{
  if(i)add(bar,'span','→','easyArrow').ariaHidden='true';
  const node=add(bar,'div');
  if(kind==='reaction'){
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox','0 0 80 50');svg.setAttribute('aria-hidden','true');
   svg.innerHTML=i===1?'<path fill="#2876b7" d="M23 6Q0 41 23 41Q46 41 23 6"/><path d="M44 19h23q9 0 6-7M40 27h27m-22 8h15q9 0 7 7" fill="none" stroke="#2876b7" stroke-width="4" stroke-linecap="round"/>':
    '<g transform="rotate(38 40 25)" fill="'+(i?'#b95224':'#637687')+'"><path d="M36 5h8v36l-4 8-4-8z"/><rect x="28" width="24" height="7" rx="3"/>'+(i?'<path stroke="#773b20" stroke-width="4" d="M35 12l10 4m-9 13 8-4m-9 10h10"/>':'')+'</g>';
   node.append(svg)
  }else add(node,'strong',String(i+1));
  add(node,'span',label)
 })
}
function figure(host,page,label){
 const {canvas,blocks}=page,cap=blocks.find(b=>b.type==='figure_caption');
 if(!canvas||!cap||!Number.isFinite(cap.top))return;
 const above=blocks.filter(b=>b.bottom<cap.top).at(-1);
 const y=Math.max(above?.bottom||0,cap.top-.33),h=cap.top-y;
 if(h<.055)return;
 const box=add(host,'details');add(box,'summary',label);
 const crop=add(box,'canvas');crop.width=canvas.width;crop.height=h*canvas.height;
 crop.getContext('2d').drawImage(canvas,0,y*canvas.height,crop.width,crop.height,0,0,crop.width,crop.height);
 crop.ariaLabel=label
}
function render(el,page,card,kind,quote,num,total,provider){
 el.replaceChildren();
 const labels=words(),host=add(el,'section','','easyLesson');
 host.lang=locale();host.dataset.provider=provider;
 const header=add(host,'div','','easyHeader');
 add(header,'small',labels[12]+' '+num+' '+labels[13]+' '+total);
 if(quote){
  const details=add(header,'details');add(details,'summary',labels[5]);add(details,'blockquote',quote)
 }
 add(host,'h3',labels[0]);add(host,'p',card.big_idea,'easyIdea');
 const controls=add(host,'div','','links');
 const spoken=[card.big_idea,...card.examples,...card.keywords.map(x=>x.term+'. '+x.definition)];
 const button=(parent,label,run)=>{
  const b=add(parent,'button',label,'outline');b.type='button';b.onclick=run;return b
 };
 button(controls,labels[7],()=>{
  const pack=easyPack(kind);
  const frames=pack.slice(4).map((text,i)=>({
   kind,step:Math.min(2,i),text,source:text,heading:pack[0],labels:pack.slice(1,4),examples:card.examples,
   provider:'Fallback',motion:'read',source_image_ref:{page:num,totalPages:total}
  }));
  const {question,options,correct_index,hint}=card.quiz;
  window.playEasyCard({heading:pack[0],frames,quiz:[question,options[correct_index],options[1-correct_index]],hint})
 });
 button(controls,labels[6],()=>listenChapter(spoken));
 const signs=answerSigns10(controls,labels[0],spoken);signs.textContent=labels[8];
 add(host,'h3',labels[1]);
 const chips=add(host,'div','','easyExamples');
 if(card.examples.length===4)chips.classList.add('four');
 card.examples.forEach((text,i)=>{
  const chip=add(chips,'div');
  add(chip,'span',provider==='Gemini'?'✦':icons[kind].split(' ')[i]||'✦').ariaHidden='true';
  add(chip,'span',text)
 });
 add(host,'h3',labels[2]);diagram(host,card.visual,provider==='Gemini'?'custom':kind);figure(host,page,labels[11]);
 add(host,'h3',labels[3]);
 for(const {term,definition} of card.keywords){
  const line=add(host,'p');add(line,'strong',term+' ');line.append(definition)
 }
 const check=add(host,'section','','easyCheck'),q=card.quiz;
 add(check,'h3',labels[4]);add(check,'p',q.question);
 const choices=add(check,'div','','links'),message=add(check,'div');message.role='status';
 q.options.forEach((option,i)=>button(choices,option,()=>{
  const right=i===q.correct_index;
  message.textContent=right?'✓ '+labels[9]:labels[10]+' '+q.hint;
  if(right)for(const b of choices.children)b.disabled=true
 }));
}
async function show(el,page,num,total){
 const {rows,quote}=prepare(page.blocks);
 const focus=rows.find(r=>r.ids.includes(page.selected?.id))||rows.find(r=>!r.heading);
 const context=rows.map(r=>r.text).join(' ');
 const reaction=/chemical reactions?|chemical equations?|rusting|magnesium ribbon|रासायनिक अभिक्रिया|ರಾಸಾಯನಿಕ ಕ್ರಿಯೆ|வேதிவினை/i;
 const direct=routeConcept(focus?.text||'');
 let kind=direct==='story'?routeConcept(context):direct;
 if(reaction.test(focus?.text||'')||reaction.test(context)&&/^(story|number|digestion|reaction)$/.test(kind))kind='reaction';
 if(!Object.hasOwn(icons,kind))kind='story';
 const language=lang,seq=el.seq;
 const draw=(card,provider)=>render(el,page,card,kind,quote,num,total,provider);
 draw(local(kind,focus?.text),'Fallback');
 const first=el.firstElementChild;
 let engaged=false;
 first.addEventListener('click',()=>{engaged=true},{once:true,capture:true});
 const valid=()=>el.seq===seq&&lang===language&&first.isConnected&&schoolMode()===1;
 if((await window.schoolStatus12)?.primary!=='gemini'||!valid()||engaged)return;

 const controller=el.pending=new AbortController(),timer=setTimeout(()=>controller.abort(),16000);
 try{
  const response=await fetch('/api/school-help',{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,
   body:JSON.stringify({profile:1,language,lesson:true,easy_card:true,question:'Explain '+easyPack(kind,0)[0]+' using familiar everyday examples.'})});
  if(!response.ok)return;
  const {provider,card}=await response.json();
  if(!valid()||engaged||provider!=='gemini'||!card)return;
  const {big_idea,examples,visual,keywords,quiz}=card;
  if(![3,4].includes(examples.length)||visual.length!==3||![2,3].includes(keywords.length)||
   quiz.options.length!==2||![0,1].includes(quiz.correct_index)||big_idea.trim().split(/\s+/).length>12)return;
  const text=[big_idea,...examples,...visual,...keywords.flatMap(w=>[w.term,w.definition]),quiz.question,quiz.hint,...quiz.options];
  if(text.every(s=>typeof s==='string'&&s.trim()&&s.length<=220&&fits(s,language)))draw(card,'Gemini')
 }catch{/* The local lesson remains usable on timeout or invalid JSON. */}
 finally{clearTimeout(timer)}
}
return {show,prepare}
})();
