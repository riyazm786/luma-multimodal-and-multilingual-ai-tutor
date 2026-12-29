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
// Match the selected text first. Page context is a fallback for short prompts.
function magnesium(text){
 const parts=tr(
  'Magnesium burns in oxygen and forms white magnesium oxide.|Silver ribbon|White flame|White powder|Magnesium|A light, silvery metal.|Magnesium oxide|The white powder formed after burning.|What remains after magnesium burns?|White powder|A rusty nail|Look at the powder in the dish.|Oxygen joins magnesium to make magnesium oxide.|Which gas joins magnesium?|Oxygen|Hydrogen|The left side shows what we start with.',
  'मैग्नीशियम ऑक्सीजन में जलकर सफेद मैग्नीशियम ऑक्साइड बनाता है।|चमकीली पट्टी|सफेद लौ|सफेद चूर्ण|मैग्नीशियम|एक हल्की चमकीली धातु।|मैग्नीशियम ऑक्साइड|जलने के बाद बना सफेद चूर्ण।|मैग्नीशियम जलने के बाद क्या बचता है?|सफेद चूर्ण|जंग लगी कील|कटोरी में चूर्ण देखें।|ऑक्सीजन और मैग्नीशियम मिलकर मैग्नीशियम ऑक्साइड बनाते हैं।|कौन सी गैस मैग्नीशियम से मिलती है?|ऑक्सीजन|हाइड्रोजन|बाईं ओर शुरुआती पदार्थ देखें।',
  'ಮೆಗ್ನೀಸಿಯಂ ಆಮ್ಲಜನಕದಲ್ಲಿ ಉರಿದು ಬಿಳಿ ಮೆಗ್ನೀಸಿಯಂ ಆಕ್ಸೈಡ್ ಆಗುತ್ತದೆ.|ಬೆಳ್ಳಿಯ ಬಣ್ಣದ ಪಟ್ಟಿ|ಬಿಳಿ ಜ್ವಾಲೆ|ಬಿಳಿ ಪುಡಿ|ಮೆಗ್ನೀಸಿಯಂ|ಹಗುರವಾದ ಹೊಳೆಯುವ ಲೋಹ.|ಮೆಗ್ನೀಸಿಯಂ ಆಕ್ಸೈಡ್|ಉರಿದ ನಂತರ ಉಳಿಯುವ ಬಿಳಿ ಪುಡಿ.|ಮೆಗ್ನೀಸಿಯಂ ಉರಿದ ಬಳಿಕ ಏನು ಉಳಿಯುತ್ತದೆ?|ಬಿಳಿ ಪುಡಿ|ತುಕ್ಕು ಹಿಡಿದ ಮೊಳೆ|ಬಟ್ಟಲಿನ ಪುಡಿ ನೋಡಿ.|ಆಮ್ಲಜನಕ ಮತ್ತು ಮೆಗ್ನೀಸಿಯಂ ಸೇರಿ ಮೆಗ್ನೀಸಿಯಂ ಆಕ್ಸೈಡ್ ಆಗುತ್ತದೆ.|ಯಾವ ಅನಿಲ ಮೆಗ್ನೀಸಿಯಂ ಜೊತೆ ಸೇರುತ್ತದೆ?|ಆಮ್ಲಜನಕ|ಜಲಜನಕ|ಎಡಭಾಗದ ವಸ್ತುಗಳನ್ನು ನೋಡಿ.',
  'மெக்னீசியம் ஆக்சிஜனில் எரிந்து வெள்ளை மெக்னீசியம் ஆக்சைடாக மாறும்.|வெள்ளி நிற நாடா|வெள்ளைச் சுடர்|வெள்ளைப் பொடி|மெக்னீசியம்|எடை குறைந்த உலோகம்.|மெக்னீசியம் ஆக்சைடு|எரிந்த பின் கிடைக்கும் வெள்ளைப் பொடி.|மெக்னீசியம் எரிந்த பின் எது மிஞ்சும்?|வெள்ளைப் பொடி|துருப்பிடித்த ஆணி|கிண்ணத்தில் உள்ள பொடியைப் பார்.|ஆக்சிஜனும் மெக்னீசியமும் சேர்ந்து மெக்னீசியம் ஆக்சைடு உருவாகிறது.|எந்த வாயு மெக்னீசியத்துடன் சேரும்?|ஆக்சிஜன்|ஹைட்ரஜன்|இடப்புறம் உள்ள பொருள்களைப் பார்.'
 ).split('|');
 const equation=/→|reactants?|word.equation|converted to/i.test(text);
 const i=equation?13:8;
 return {big_idea:parts[equation?12:0],visual:parts.slice(1,4),examples:equation?[parts[4],parts[14],parts[6]]:parts.slice(1,4),
  keywords:[{term:parts[4],definition:parts[5]},{term:parts[6],definition:parts[7]}],
  quiz:{question:parts[i],options:parts.slice(i+1,i+3),correct_index:0,hint:parts[i+3]},
  fact:'2Mg + O₂ → 2MgO',diagram:'magnesium',topic:equation?'Magnesium and oxygen as reactants forming magnesium oxide':'Magnesium ribbon burning with white light and forming white magnesium oxide powder'}
}
const clues=[
 [/change in state/i,'change of state','🧊 💧','Ice melts into water.|Ice|Melting|Water|A solid becomes a liquid.|Does melting ice become liquid?','बर्फ पिघलकर पानी बनती है।|बर्फ|पिघलना|पानी|ठोस द्रव बनता है।|क्या बर्फ पिघलकर द्रव बनती है?','ಮಂಜುಗಡ್ಡೆ ಕರಗಿ ನೀರಾಗುತ್ತದೆ.|ಮಂಜುಗಡ್ಡೆ|ಕರಗುವುದು|ನೀರು|ಘನ ದ್ರವವಾಗುತ್ತದೆ.|ಕರಗಿದ ಮಂಜುಗಡ್ಡೆ ದ್ರವವೇ?','பனி உருகி நீராகிறது.|பனி|உருகுதல்|நீர்|திண்மம் திரவமாகிறது.|பனி உருகினால் திரவமாகுமா?'],
 [/change in colou?r/i,'colour change','🍎 🟤','A cut apple can turn brown in air.|Apple|Air|Brown apple|The colour changes.|Can an apple turn brown?','कटा सेब हवा में भूरा पड़ सकता है।|सेब|हवा|भूरा सेब|रंग बदलता है।|क्या सेब भूरा हो सकता है?','ಕತ್ತರಿಸಿದ ಸೇಬು ಗಾಳಿಯಲ್ಲಿ ಕಂದು ಬಣ್ಣಕ್ಕೆ ತಿರುಗಬಹುದು.|ಸೇಬು|ಗಾಳಿ|ಕಂದು ಸೇಬು|ಬಣ್ಣ ಬದಲಾಗುತ್ತದೆ.|ಸೇಬು ಕಂದು ಬಣ್ಣಕ್ಕೆ ತಿರುಗಬಹುದೇ?','வெட்டிய ஆப்பிள் காற்றில் பழுப்பாகலாம்.|ஆப்பிள்|காற்று|பழுப்பு ஆப்பிள்|நிறம் மாறுகிறது.|ஆப்பிள் பழுப்பாகுமா?'],
 [/evolution of a gas|gas bubbles/i,'gas formation','🫧 🎈','Bubbles can show that a gas is forming.|Liquid|Bubbles|Gas|Bubbles hold gas.|Can bubbles hold gas?','बुलबुले गैस बनने का संकेत हो सकते हैं।|द्रव|बुलबुले|गैस|बुलबुलों में गैस होती है।|क्या बुलबुलों में गैस होती है?','ಗುಳ್ಳೆಗಳು ಅನಿಲ ಹುಟ್ಟುವ ಸೂಚನೆಯಾಗಿರಬಹುದು.|ದ್ರವ|ಗುಳ್ಳೆಗಳು|ಅನಿಲ|ಗುಳ್ಳೆಗಳಲ್ಲಿ ಅನಿಲ ಇದೆ.|ಗುಳ್ಳೆಗಳಲ್ಲಿ ಅನಿಲ ಇದೆಯೇ?','குமிழ்கள் வாயு உருவாவதைக் காட்டலாம்.|திரவம்|குமிழ்கள்|வாயு|குமிழ்களில் வாயு உள்ளது.|குமிழ்களில் வாயு உள்ளதா?'],
 [/change in temperature/i,'temperature change','🌡️ ☀️','Some reactions give off heat.|Cool|Heat|Warm|Temperature can rise.|Can a reaction release heat?','कुछ क्रियाओं में गर्मी निकलती है।|ठंडा|गर्मी|गर्म|तापमान बढ़ सकता है।|क्या क्रिया से गर्मी निकल सकती है?','ಕೆಲವು ಕ್ರಿಯೆಗಳಲ್ಲಿ ಶಾಖ ಬಿಡುಗಡೆಯಾಗುತ್ತದೆ.|ತಂಪು|ಶಾಖ|ಬೆಚ್ಚಗೆ|ತಾಪಮಾನ ಏರಬಹುದು.|ಕ್ರಿಯೆಯಲ್ಲಿ ಶಾಖ ಬರಬಹುದೇ?','சில வினைகள் வெப்பத்தை வெளியிடும்.|குளிர்|வெப்பம்|சூடு|வெப்பநிலை உயரலாம்.|வினையில் வெப்பம் வெளிவருமா?']
];
function equationCard(fact){
 const [left,right]=fact.split(/→|->|=/).map(x=>x.trim());
 if(!left||!right)return;
 const [start,change,end,idea,question,hint]=tr(
  'Reactants|Change|Products|An equation shows what we start with and what forms.|Which side shows the products?|Look after the arrow.',
  'अभिकारक|बदलाव|उत्पाद|समीकरण शुरुआती पदार्थ और नए पदार्थ दिखाता है।|उत्पाद किस ओर हैं?|तीर के बाद देखें।',
  'ಕ್ರಿಯಾಕಾರಿಗಳು|ಬದಲಾವಣೆ|ಉತ್ಪನ್ನಗಳು|ಸಮೀಕರಣವು ಮೊದಲಿನ ಮತ್ತು ಹೊಸ ವಸ್ತುಗಳನ್ನು ತೋರಿಸುತ್ತದೆ.|ಉತ್ಪನ್ನಗಳು ಯಾವ ಕಡೆ ಇವೆ?|ಬಾಣದ ನಂತರ ನೋಡಿ.',
  'வினைபடு பொருள்கள்|மாற்றம்|விளைபொருள்கள்|சமன்பாடு தொடக்கப் பொருள்களையும் புதிய பொருள்களையும் காட்டுகிறது.|விளைபொருள்கள் எந்தப் பக்கம் உள்ளன?|அம்புக்குறிக்குப் பின் பார்.'
 ).split('|');
 return {topic:'Reading reactants and products on opposite sides of a chemical equation',diagram:'steps',
  big_idea:idea,examples:[left,right],visual:[start,change,end],fact,keywords:[{term:start,definition:left},{term:end,definition:right}],
  quiz:{question,options:[left,right],correct_index:1,hint}}
}
function focused(kind,text,context,initial){
 if(!initial&&/milk/i.test(text)&&/iron|rust/i.test(text)){
  const card=reaction();
  card.big_idea=tr('Sour milk and rusty iron are signs of chemical changes.','दूध का खट्टा होना और जंग लगना रासायनिक बदलाव हैं।','ಹಾಲು ಹುಳಿಯಾಗುವುದು ಮತ್ತು ತುಕ್ಕು ಹಿಡಿಯುವುದು ರಾಸಾಯನಿಕ ಬದಲಾವಣೆಗಳು.','பால் புளிப்பதும் இரும்பு துருப்பிடிப்பதும் வேதி மாற்றங்கள்.');
  card.topic='Milk souring and iron rusting as everyday chemical changes';
  card.quiz={question:tr('What happens to milk?','दूध में क्या बदलाव आता है?','ಹಾಲಿಗೆ ಏನಾಗುತ್ತದೆ?','பாலுக்கு என்ன ஆகிறது?'),options:card.examples.slice(0,2),correct_index:0,hint:card.examples[0]};
  return card
 }

 const clue=clues.find(([pattern])=>pattern.test(text));
 if(clue){
  const [big_idea,a,b,c,definition,question]=clue[3+lang].split('|');
  const before=tr('Before','पहले','ಮೊದಲು','முன்பு'),after=tr('After','बाद में','ನಂತರ','பின்பு');
  return {topic:clue[1],icons:clue[2],diagram:'steps',big_idea,examples:[a,c],visual:[a,b,c],fact:definition,keywords:[{term:before,definition:a},{term:after,definition:c}],
   quiz:{question,options:tr('Yes|No','हाँ|नहीं','ಹೌದು|ಇಲ್ಲ','ஆம்|இல்லை').split('|'),correct_index:0,hint:definition}}
 }
 const mg=/magnesium|MgO|मैग्नीशियम|ಮೆಗ್ನೀಸಿಯಂ|மெக்னீசியம்/i;
 if(initial&&/writing a chemical equation|representing chemical equations/i.test(context)&&/→/.test(context)){
  const formula=context.match(/(?:[A-Z][a-z]?\s*\d*\s*\+\s*)[A-Z][a-z]?\s*\d*\s*→\s*[A-Z][A-Za-z0-9]*/)?.[0];
  if(formula)return equationCard(formula.replace(/Mg\s*\+\s*O\s*2\s*→\s*MgO/,'2Mg + O₂ → 2MgO'))
 }
 if(mg.test(text)&&!/caution/i.test(text))return magnesium(text);
 if(initial&&/milk|rust|iron tawa/i.test(context)&&kind==='reaction')return reaction();
 const card=local(kind,text);

 const equation=text.match(/[^.!?()\n]{1,44}(?:→|->|=)[^.!?()\n]{1,42}/)?.[0].trim();
 if(equation&&/→|->/.test(equation)){
  const result=equationCard(equation);
  if(result)return result
 }
 const lines=teachingBeats([text],true).filter(s=>fits(s,lang)&&!/[?→=]|^activity\b/i.test(s));
 const plain=lines.flatMap(s=>s.split(/[,;:]|\s+(?:and then|because|which|that)\s+/i))
  .map(s=>s.trim()).filter(s=>s.split(/\s+/).length>=3&&s.split(/\s+/).length<=12);
 if(kind==='reaction'){
  // Do not reuse the rust illustration for a different reaction.
  const pack=easyPack(kind).slice(1);
  card.visual=pack.slice(0,3);
  card.examples=pack.slice(3,6);card.diagram='steps';
  card.quiz={question:words()[14]+' '+card.keywords[1].definition,options:[card.keywords[0].term,card.keywords[1].term],correct_index:1,hint:card.keywords[1].definition}
 }
 if(equation)card.fact=equation;
 const main=plain.find(line=>!/^(?:consider|you must|as we|in all|let us|take |caution|from the above|figure |the following)/i.test(line));
 if(main){
  card.big_idea=main.replace(/[.।]?$/,lang===1?'।':'.');
  const terms=[...new Set(main.match(/[\p{L}\p{M}]{4,}/gu)||[])].filter(w=>!/^(this|that|from|with|have|will|they|their|into|when|your|what|which|there|some|would|these|been|more|than|also|were|only|does|other|such|each)$/i.test(w));
  if(terms.length>=2){
   const [answer,other]=terms;
   card.quiz={question:main.replace(answer,'___'),options:[answer,other],correct_index:0,hint:card.big_idea};
   if(kind==='story'&&terms.length>=3)card.visual=terms.slice(0,3)
  }
  const otherFacts=plain.filter(line=>line!==main);
  if(otherFacts.length>=2)card.examples=otherFacts.slice(0,4)
 }else if(fits(text,lang)){
  // Long or incomplete passages become a word check, never a cut-off sentence.
  const terms=[...new Set(text.match(/[\p{L}\p{M}]{5,}/gu)||[])].filter(w=>!/^(?:above|below|following|consider|which|there|their|these|those|would|could|might|about|other|after|before|activity|figure|chapter|using|where|should|being|while|think|happens|something|during|through|different|observation|observations|situations|daily|initial|changes|around|nature|determine|whether|variety|taking|place|notice|given|learn|understand|change|first|second|shorter|description|observed|anything|repeat|discuss|answer|questions)$/i.test(w));
  if(terms.length>=2){
   const [a,b,c]=terms;
   const stem=tr('Look for the link between','इनका संबंध खोजें','ಇವುಗಳ ಸಂಬಂಧ ಹುಡುಕಿ','தொடர்பைக் கண்டுபிடி');
   card.big_idea=stem+' '+a+' '+tr('and','और','ಮತ್ತು','மற்றும்')+' '+b+'.';
   const pair=tr('Which word appears with','किसके साथ यह शब्द आया है','ಯಾವ ಪದದ ಜೊತೆ ಬರುತ್ತದೆ','எந்தச் சொல்லுடன் வருகிறது');
   card.quiz={question:pair+' “'+a+'”?',options:[b,tr('None','कोई नहीं','ಯಾವುದೂ ಇಲ್ಲ','எதுவும் இல்லை')],correct_index:0,hint:card.big_idea};
   if(c)card.visual=[a,b,c]
  }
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
  if(kind==='reaction'||kind==='magnesium'){
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox','0 0 80 50');svg.setAttribute('aria-hidden','true');
   svg.innerHTML=kind==='magnesium'?[
    '<path d="M9 33Q28 4 44 19T72 11L71 25Q57 45 40 32T10 46Z" fill="#c6d2df" stroke="#4e6581" stroke-width="2"/>',
    '<circle cx="40" cy="25" r="24" fill="#ffcb55"/><path d="M40 3Q40 15 51 23C70 48 17 56 25 26L32 16L34 28Z" fill="white"/>',
    '<path d="M10 31L31 19L44 12L68 31Z" fill="white" stroke="#899aae"/><path d="M5 30H75Q40 62 5 30" fill="#2876b7"/>'
   ][i]:i===1?'<path fill="#2876b7" d="M23 6Q0 41 23 41Q46 41 23 6"/><path d="M44 19h23q9 0 6-7M40 27h27m-22 8h15q9 0 7 7" fill="none" stroke="#2876b7" stroke-width="4" stroke-linecap="round"/>':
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
function render(el,page,card,kind,quote,num,total,provider,activeBlockId){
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
  const frames=[card.big_idea,...card.examples].map((text,i)=>({
   kind,diagram:card.diagram||kind,step:Math.min(2,i),text,source:text,heading:pack[0],labels:card.visual,examples:card.examples,
   provider,motion:'read',source_image_ref:{page:num,totalPages:total}
  }));
  const {question,options,correct_index,hint}=card.quiz;
  window.playEasyCard({docHash:page.assessment.docHash,pageIndex:num-1,activeBlockId,heading:pack[0],frames,quiz:[question,options[correct_index],options[1-correct_index]],hint})
 });
 button(controls,labels[6],()=>listenChapter(spoken));
 const signs=answerSigns10(controls,labels[0],spoken);signs.textContent=labels[8];
 add(host,'h3',labels[1]);
 const chips=add(host,'div','','easyExamples');
 if(card.examples.length===4)chips.classList.add('four');
 card.examples.forEach((text,i)=>{
  const chip=add(chips,'div');
  add(chip,'span',(card.icons||(card.diagram==='magnesium'?'〰️ 🔥 ⚪':card.diagram||provider==='Gemini'?'✦':icons[kind])).split(' ')[i]||'✦').ariaHidden='true';
  add(chip,'span',text)
 });
 add(host,'h3',labels[2]);diagram(host,card.visual,card.diagram||kind);
 if(card.fact)add(host,'p',card.fact,'easyFact');
 figure(host,page,labels[11]);
 add(host,'h3',labels[3]);
 for(const {term,definition} of card.keywords){
  const line=add(host,'p');add(line,'strong',term+' ');line.append(definition)
 }
 pageAssessment.mount(host,page.assessment,num,total,prepare(page.blocks).rows,card.assessment)
}
const generated=new WeakMap();
async function show(el,page,num,total){
 const {rows,quote}=prepare(page.blocks);
 const focus=rows.find(r=>r.ids.includes(page.selected?.id))||rows.find(r=>!r.heading);
 const context=rows.map(r=>r.text).join(' ');
 const reaction=/chemical reactions?|chemical equations?|rusting|magnesium ribbon|रासायनिक अभिक्रिया|ರಾಸಾಯನಿಕ ಕ್ರಿಯೆ|வேதிவினை/i;
 const pageIndex=num-1,activeBlockId=page.selected?.id??focus?.block.id??0;
 const text=focus?.ids.includes(activeBlockId)?clean(page.selected?.text||focus.text):focus?.text||'';
 const direct=routeConcept(text);
 let kind=direct==='story'?routeConcept(context):direct;
 if(reaction.test(text)||reaction.test(context)&&/^(story|number|digestion|reaction)$/.test(kind))kind='reaction';
 if(!Object.hasOwn(icons,kind))kind='story';
 if(/magnesium|MgO|→/i.test(text))kind='reaction';
 const language=lang,seq=el.seq;
 const initial=activeBlockId===page.blocks.find(b=>!['teacher_note','heading'].includes(b.type))?.id;
 const fallback=focused(kind,text,context,initial);
 const cache=generated.get(page.blocks)||new Map();
 generated.set(page.blocks,cache);
 const difficultyLevel=pageAssessment.difficulty(page.assessment.docHash);
 const key=[pageIndex,activeBlockId,language,schoolMode(),difficultyLevel].join(':');
 const draw=(card,provider)=>{
  render(el,page,card,kind,quote,num,total,provider,activeBlockId);
  Object.assign(el.firstElementChild.dataset,{pageIndex,activeBlockId})
 };
 if(cache.has(key))return draw(cache.get(key),'Gemini');
 draw(fallback,'Fallback');
 const first=el.firstElementChild;
 let engaged=false;
 first.addEventListener('click',()=>{engaged=true},{once:true,capture:true});
 const valid=()=>el.seq===seq&&lang===language&&first.isConnected&&schoolMode()===1;
 if((await window.schoolStatus12)?.primary!=='gemini'||!valid()||engaged)return;

 const controller=el.pending=new AbortController(),timer=setTimeout(()=>controller.abort(),16000);
 try{
  const response=await fetch('/api/school-help',{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,
   body:JSON.stringify({profile:1,language,lesson:true,easy_card:true,difficultyLevel,assessmentTopic:pageAssessment.topic(rows),pageIndex,activeBlockId,question:'Explain '+(fallback.topic||easyPack(kind,0)[0])+' using familiar everyday examples.'})});
  if(!response.ok)return;
  const {provider,card}=await response.json();
  if(!valid()||engaged||provider!=='gemini'||!card)return;
  const {big_idea,examples,visual,keywords,quiz}=card;
  if(![2,3,4].includes(examples.length)||visual.length!==3||![2,3].includes(keywords.length)||
   quiz.options.length!==2||![0,1].includes(quiz.correct_index)||big_idea.trim().split(/\s+/).length>12)return;
  const text=[big_idea,...examples,...visual,...keywords.flatMap(w=>[w.term,w.definition]),quiz.question,quiz.hint,...quiz.options];
  if(text.every(s=>typeof s==='string'&&s.trim()&&s.length<=220&&fits(s,language))){
   card.fact=fallback.fact;
   card.diagram=fallback.diagram||kind;
   if(card.diagram==='magnesium'||kind==='reaction'&&!fallback.diagram)card.visual=fallback.visual;
   cache.set(key,card);draw(card,'Gemini')
  }
 }catch{/* The local lesson remains usable on timeout or invalid JSON. */}
 finally{clearTimeout(timer)}
}
return {show,prepare}
})();
