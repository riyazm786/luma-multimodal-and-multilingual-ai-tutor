(()=>{
const idx=window.topicIndex;
function vector(q){
 let text=(q.toLowerCase().match(/[a-z0-9]+/g)||[]).join(' '),v=new Map;
 for(let j=0;j<=text.length-3;j++){
 const k=text.slice(j,j+3),weight=idx.idf[k];if(typeof weight==='number')v.set(k,(v.get(k)||0)+weight)
 }
 const norm=Math.hypot(...v.values());for(let [k,x] of v)v.set(k,x/norm);return v
}
const vectors=idx.examples.map(([i,s])=>[i,vector(s)]);
window.matchTopic=q=>{
 let score=-1,ix=-1;const v=vector(q);
 for(let [i,row] of vectors){let sum=0;for(let [k,x] of row)sum+=x*(v.get(k)||0);if(sum>score){score=sum;ix=i}}
 return score>=idx.threshold?ix:-1
};

const material=[
[/\b(trading|stock market|stock exchange|stock prices|buy shares|stock trading)\b|ट्रेडिंग|शेयर बाज़ार|ಷೇರು|ಟ್ರೇಡಿಂಗ್|பங்குச்|வர்த்தகம்/i,'trade',
'What is trading?|Trading means buying and selling something. In a stock market, people trade shares, small units of ownership in a company.|Imagine one pretend share costs ₹100. Selling at ₹110 gives a ₹10 gain before costs. Selling at ₹90 gives a ₹10 loss.|Start on paper. Choose an imaginary price, record a new price tomorrow and subtract the first. Try both a rise and a fall.|No profit is guaranteed. Practise without real money and review risks with a trusted adult.',
'ट्रेडिंग क्या है?|शेयर कंपनी में हिस्सेदारी का एक छोटा भाग है। शेयर खरीदना और बेचना ट्रेडिंग है।|मान लो शेयर ₹100 में खरीदा। ₹110 में बेचने पर खर्च से पहले ₹10 का लाभ और ₹90 में बेचने पर ₹10 की हानि होगी।|कागज़ पर काल्पनिक भाव लिखो। अगले भाव से पहला भाव घटाओ।|लाभ पक्का नहीं है। असली पैसे के बिना अभ्यास करो।',
'ಟ್ರೇಡಿಂಗ್ ಎಂದರೇನು?|ಷೇರು ಎಂದರೆ ಕಂಪನಿಯ ಮಾಲೀಕತ್ವದ ಒಂದು ಸಣ್ಣ ಭಾಗ. ಷೇರುಗಳನ್ನು ಕೊಳ್ಳುವುದು ಮತ್ತು ಮಾರುವುದು ಟ್ರೇಡಿಂಗ್.|₹100 ಕೊಟ್ಟು ಕೊಂಡ ಷೇರನ್ನು ₹110ಕ್ಕೆ ಮಾರಿದರೆ ವೆಚ್ಚಕ್ಕೂ ಮೊದಲು ₹10 ಲಾಭ. ₹90ಕ್ಕೆ ಮಾರಿದರೆ ₹10 ನಷ್ಟ.|ಕಾಗದದಲ್ಲಿ ಕಾಲ್ಪನಿಕ ಬೆಲೆ ಬರೆ. ಹೊಸ ಬೆಲೆಯಿಂದ ಹಳೆಯ ಬೆಲೆಯನ್ನು ಕಳೆ.|ಲಾಭ ಖಚಿತವಲ್ಲ. ನಿಜವಾದ ಹಣ ಬಳಸದೆ ಅಭ್ಯಾಸ ಮಾಡು.',
'வர்த்தகம் என்றால் என்ன?|பங்கு என்பது ஒரு நிறுவனத்தின் உரிமையில் சிறு பகுதி. பங்குகளை வாங்கி விற்பது பங்கு வர்த்தகம்.|₹100க்கு வாங்கிய பங்கை ₹110க்கு விற்றால் செலவுக்கு முன் ₹10 லாபம். ₹90க்கு விற்றால் ₹10 இழப்பு.|கற்பனை விலைகளைத் தாளில் எழுது. புதிய விலையிலிருந்து பழைய விலையைக் கழி.|லாபம் உறுதியில்லை. பணம் செலவிடாமல் பயிற்சி செய்.'],
[/\b(deep learning|neural networks?)\b|डीप लर्निंग|ಡೀಪ್ ಲರ್ನಿಂಗ್|ஆழ்கற்றல்/i,'net',
'Deep learning|A neural network learns patterns from examples. Deep learning uses several layers of processing.|Imagine teaching a model to recognise a hand sign. The first layers can find edges. Later ones can combine shapes into fingers and poses.|A prediction is compared with the correct label. Training adjusts the weights to reduce the error.|Test with signers who did not appear in training. Otherwise the model might just recognise a person.',
'डीप लर्निंग|कई परतों वाला नेटवर्क उदाहरणों से सीखता है।|पहले किनारे और फिर हाथ का आकार पहचानता है।|गलती के अनुसार प्रशिक्षण में वज़न बदलते हैं।|नए लोगों के संकेतों से जाँच करो।',
'ಡೀಪ್ ಲರ್ನಿಂಗ್|ಹಲವು ಪದರಗಳ ಜಾಲವು ಉದಾಹರಣೆಗಳಿಂದ ಕಲಿಯುತ್ತದೆ.|ಮೊದಲು ಅಂಚುಗಳು, ನಂತರ ಬೆರಳುಗಳ ಆಕಾರ ಕಾಣುತ್ತದೆ.|ತಪ್ಪು ಕಡಿಮೆ ಮಾಡಲು ತರಬೇತಿಯಲ್ಲಿ ತೂಕಗಳನ್ನು ಬದಲಿಸುತ್ತೇವೆ.|ಹೊಸ ವ್ಯಕ್ತಿಗಳ ಸಂಕೇತಗಳಿಂದ ಪರೀಕ್ಷಿಸು.',
'ஆழ்கற்றல்|பல அடுக்குகள் கொண்ட வலை எடுத்துக்காட்டுகளிலிருந்து கற்கிறது.|முதலில் விளிம்புகள், பிறகு விரல் வடிவங்கள் தெரியும்.|பிழையைக் குறைக்க எடைகள் மாறுகின்றன.|புதிய நபர்களின் சைகைகளைக் கொண்டு சோதிக்கவும்.'],
[/\b(integers?|negative numbers?)\b|पूर्णांक|ಪೂರ್ಣಾಂಕ|முழு எண்/i,'integer',
'Integers on a number line|Integers include zero, positive whole numbers and their negatives.|Start at 2. Subtract 5 by moving five steps to the left.|Pass 1, 0, −1 and −2. Land on −3. So 2 − 5 = −3.|Check by adding 5 to −3. You return to 2.',
'पूर्णांक|शून्य, धन और ऋण पूर्ण संख्याएँ पूर्णांक हैं।|2 से पाँच कदम बाएँ चलो।|2 − 5 = −3।|जाँच करो। −3 + 5 = 2।',
'ಪೂರ್ಣಾಂಕಗಳು|ಶೂನ್ಯ, ಧನ ಮತ್ತು ಋಣ ಪೂರ್ಣಾಂಕಗಳನ್ನು ನೋಡು.|2 ರಿಂದ ಎಡಕ್ಕೆ ಐದು ಹೆಜ್ಜೆ ಹೋಗು.|2 − 5 = −3.|ಪರೀಕ್ಷಿಸು. −3 + 5 = 2.',
'முழு எண்கள்|பூச்சியம், நேர்ம மற்றும் எதிர்ம முழு எண்களைப் பார்.|2 இலிருந்து இடப்பக்கம் ஐந்து அடிகள் செல்.|2 − 5 = −3.|சரிபார். −3 + 5 = 2.'],
[/\b(adjectives?|describing words?)\b|विशेषण|ವಿಶೇಷಣ|பெயரடை/i,'adj',
'How adjectives work|A noun names something. In “a kite”, the noun is kite.|Add a colour. In “a red kite”, red is an adjective describing kite.|Now change the size. In “a small red kite”, small and red both describe kite.|Try “a bright star”. Which word gives more detail? Bright.',
'विशेषण|Kite एक संज्ञा है।|Red kite में red रंग बताता है।|Small red kite में small और red दोनों विशेषण हैं।|Bright star में bright विशेषण है।',
'ವಿಶೇಷಣ|Kite ಒಂದು ನಾಮಪದ.|Red kite ಎಂದಾಗ red ಬಣ್ಣ ಹೇಳುತ್ತದೆ.|Small red kite ನಲ್ಲಿ small ಮತ್ತು red ವಿಶೇಷಣಗಳು.|Bright star ನಲ್ಲಿ bright ವಿಶೇಷಣ.',
'பெயரடை|Kite என்பது பெயர்ச்சொல்.|Red kite என்பதில் red நிறத்தைக் குறிக்கிறது.|Small red kite என்பதில் small, red இரண்டும் பெயரடைகள்.|Bright star என்பதில் bright பெயரடை.'],
[/\b(why (?:is the |is |the )?sky (?:is |looks? )?blue|blue sky|rayleigh scattering)\b/i,'sky','Why the sky looks blue|Sunlight contains many colours.|Air molecules scatter short wavelengths more strongly than long wavelengths.|Scattered blue light reaches your eyes from across the sky. Our eyes are less sensitive to violet.|At sunset sunlight travels through more air. Much of the blue scatters away before the direct light reaches us.'],
[/\b(artificial intelligence|what is ai|machine learning)\b/i,'net','Learning from examples|AI is software that can perform tasks such as recognising speech or predicting a word.|Machine learning is one way to build AI. Show a model many examples with correct labels.|The model adjusts numerical weights so that similar inputs lead to better predictions.|Use new examples to test it. A confident prediction can still be wrong.'],
[/\b(internet|websites? work|dns)\b/i,'net','How a web page arrives|The internet connects networks of computers.|Your browser uses DNS to look up a server address for a name.|It requests a page. Small packets carry the response across networks.|The browser combines the data and draws the page.'],
[/\b(similes?|metaphors?)\b/i,'words','Simile or metaphor?|A simile compares two things using words such as like or as.|“The lake was like a mirror” compares their smooth surfaces.|A metaphor makes a direct comparison. “The lake was a mirror.”|Try rewriting “The clouds were cotton” using like.'],
[/\b(simple present|present continuous|tenses?)\b/i,'words','When does it happen?|A verb can show the time of an action.|“I walk to school” describes a routine. This is the simple present.|“I am walking now” shows an action in progress. This is the present continuous.|Change “She reads daily” to describe this moment. She is reading now.'],
[/\b(percentages?|per cent)\b/i,'percent','Percentages|Percent means per hundred. A grid of 100 squares represents the whole.|Shade 25 squares. This is 25% or one quarter.|Find 25% of 80 by dividing 80 by 4. The answer is 20.|Check that four groups of 20 give 80.']
];
function add(p,t,s,c=''){const e=document.createElement(t);e.textContent=s;e.className=c;p.append(e);return e}
function btn(p,s,fn,c='outline'){let b=add(p,'button',s,c);b.type='button';b.onclick=fn;return b}
function link(p,s,url){let a=add(p,'a',s);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
const samples=['What is trading?','What is deep learning?','Class 7 maths · Integers','Class 7 English · Adjectives'];
function ask(q){nav('book');$('text').value=q;$('text').dispatchEvent(new Event('input'));if(q)respond('text','response');else $('text').focus()}
for(let id of ['homeAsk','hubAsk','askExamples']){
 let p=$(id);p.className='discover6';
 if(id!=='askExamples'){
 const h=add(p,'div','','apart');add(h,'h2','Beyond the textbook');btn(h,'Ask anything',()=>ask(''),'primary');
 }
 const row=add(p,'div','','links');samples.forEach(q=>btn(row,q,()=>ask(q)));
}
btn($('vocab'),'What is trading?',()=>{$('signed').value=samples[0];$('signed').dispatchEvent(new Event('input'));$('signed').focus()});
window.curiousAnswer=(q,el)=>{
 let row=material.find(r=>r[0].test(q));if(!row||/\d\s*[-+*/×÷=]\s*\d/.test(q))return false;
 let [title,...lines]=(row[lang+2]||row[2]).split('|');el.dataset.visual=row[1];
 output(el,title,lines,(row[lang+2]?'':'English · ')+(row[1]==='trade'?'Financial literacy · Imaginary prices':'Luma · Guided example'));
 if(row[1]==='trade')link(el,'SEBI Investor · Risks and basics','https://investor.sebi.gov.in/securities-howtoinvest.html');
 if(schoolMode()===0)btn(el,'Fingerspell key words',()=>spell(row[2].split('|')[0],title));
 if(!row[lang+2])el.lang='en';
 if(q.length>44||!row[lang+2])btn(el,'Explore the full question',()=>beyond(q,el,el.seq));
 return true
};
const opts={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]};
const pref=add($('askExamples'),'label','');
const direct=add(pref,'input','');direct.type='checkbox';direct.style.cssText='width:auto;margin-right:8px';pref.append('Ask on-device AI directly · skip lesson matching');
window.directAI=(q,el,seq)=>{if(!direct.checked||el.id!=='response')return false;beyond(q,el,seq);return true};
const status=add($('askExamples'),'small','Built-in lessons work offline. Optional AI depends on this device.');
async function available(){try{return await window.LanguageModel.availability(opts)}catch{return 'unavailable'}}
if(typeof backend!=='undefined'&&!backend){pref.hidden=true;status.hidden=true}
else available().then(s=>{
 if(s==='available')status.textContent='On-device AI ready for additional English questions. Check generated answers.';
 if(s==='downloadable')btn($('askExamples'),'Enable device AI · large download',async()=>{
 try{let model=await window.LanguageModel.create(opts);model.destroy();status.textContent='English on-device AI ready.'}catch{status.textContent='Could not enable device AI.'}
 })
});
window.deviceAnswer=async(q,el,seq)=>{
 if(lang||await available()!=='available')return false;
 if(el.seq!==seq)return true;
 let session;
 try{
 const style=['Use visual descriptions that make sense without sound.','Use plain words and one small action per sentence.','Give a reason and a worked example.'][schoolMode()]||'Use plain language.';
 session=await window.LanguageModel.create({...opts,initialPrompts:[{role:'system',content:'You are an educational tutor for all ages. Give up to four short sentences in English. '+style+' Keep responses suitable for children. Never give investment orders, personal medical advice or dangerous instructions. If uncertain say so. Avoid personal data.'}]});
 const result=await session.prompt(q.slice(0,800),{signal:AbortSignal.timeout(45000)});
 if(!result.trim())return false;
 if(el.seq===seq)output(el,q.slice(0,70),result.slice(0,1400).split(/(?<=[.!?])\s+|\n+/).filter(Boolean),'On-device AI · Verify with a reliable source');
 return true
 }catch{return false}finally{session?.destroy()}
};
async function beyond(q,el,seq){
 el.textContent='Checking on-device AI…';delete el.dataset.visual;
 if(await window.schoolLocal(q,el,seq)||el.seq!==seq)return;
 if(await window.deviceAnswer(q,el,seq)||el.seq!==seq)return;
 window.discoverMore(q,el,seq)
}
window.discoverMore=(q,el,seq)=>{
 el.replaceChildren();add(el,'strong',el.failure?'Could not generate an answer':'No matching prepared lesson');add(el,'p','Search a public reference in your selected language. Only the topic below is sent to Wikipedia. Leave out personal details.');
 if(el.failure)window.providerNotice?.(el,q);
 if(!$('text').dataset.document)visualLessons.queryButton(el,q);
 const suggestion=material[window.matchTopic(q)];
 if(suggestion&&q.length<160)btn(el,'Related lesson · '+suggestion[2].split('|')[0],()=>window.curiousAnswer(['trading','deep learning','integers','adjectives','blue sky','machine learning','internet','simile','tenses','percentages'][material.indexOf(suggestion)],el));
 const form=add(el,'form' ,'','links'),input=add(form,'input','');input.ariaLabel='Reference topic';input.maxLength=90;input.value=q.replace(/^(what (is|are)|who (is|was)|explain|tell me about|how does)\s+/i,'').replace(/[?.!]+$/,'').slice(0,90);
 const send=add(form,'button','Search Wikipedia','primary'),msg=add(el,'p','');const language=lang;
 form.onsubmit=async e=>{
 e.preventDefault();const term=input.value.trim(),base='https://'+['en','hi','kn','ta'][language]+'.wikipedia.org';if(!term)return;
 const query=new URLSearchParams({action:'query',generator:'search',gsrsearch:term,gsrlimit:'3',gsrnamespace:'0',prop:'extracts',exintro:'1',explaintext:'1',exchars:'800',format:'json',formatversion:'2',origin:'*'});
 send.disabled=true;msg.textContent='Searching…';
 try{const res=await fetch(base+'/w/api.php?'+query,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
 let pages=(await res.json()).query.pages.filter(p=>p.extract).sort((a,b)=>a.index-b.index);if(!pages.length)throw Error();
 if(el.seq!==seq||lang!==language)return;
 msg.replaceChildren();for(let p of pages)btn(msg,p.title,()=>{output(el,p.title,p.extract.split(/(?<=[.!?।])\s+/),'Wikipedia contributors · Introductory excerpt');link(el,'Original article',base+'/?curid='+Number(p.pageid));link(el,'CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/')})
 }catch{msg.textContent='No extract available. ';link(msg,'Open reference search',base+'/wiki/Special:Search?search='+encodeURIComponent(term))}finally{send.disabled=false}
 }
 btn(el,'Browse CBSE lessons',()=>nav('catalog'))
};
})();
