(()=>{
const add=(p,tag,s='',cls='')=>{const n=document.createElement(tag);n.textContent=s;n.className=cls;p.append(n);return n};
const button=(p,text,fn,cls='outline')=>{const b=add(p,'button',text,cls);b.type='button';b.onclick=fn;return b};
const pack={
 carbon:[
 'Carbon|Carbon can form four bonds. Each bond shares electrons between atoms.|Methane has one carbon atom joined to four hydrogen atoms. Turn the model and count its bonds.|How many hydrogen atoms are in methane?|Four|Two|Carbon|Bond|Hydrogen',
 'कार्बन|कार्बन चार बंध बना सकता है। परमाणु इलेक्ट्रॉन साझा करते हैं।|मीथेन में एक कार्बन चार हाइड्रोजन परमाणुओं से जुड़ा होता है। मॉडल घुमाकर बंध गिनें।|मीथेन में कितने हाइड्रोजन परमाणु हैं?|चार|दो|कार्बन|बंध|हाइड्रोजन',
 'ಇಂಗಾಲ|ಇಂಗಾಲ ನಾಲ್ಕು ಬಂಧಗಳನ್ನು ರಚಿಸಬಹುದು. ಪರಮಾಣುಗಳು ಎಲೆಕ್ಟ್ರಾನ್‌ಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳುತ್ತವೆ.|ಮೀಥೇನ್‌ನಲ್ಲಿ ಒಂದು ಇಂಗಾಲದ ಪರಮಾಣು ನಾಲ್ಕು ಹೈಡ್ರೋಜನ್ ಪರಮಾಣುಗಳಿಗೆ ಸೇರಿದೆ. ಮಾದರಿಯನ್ನು ತಿರುಗಿಸಿ ಬಂಧಗಳನ್ನು ಎಣಿಸಿ.|ಮೀಥೇನ್‌ನಲ್ಲಿ ಎಷ್ಟು ಹೈಡ್ರೋಜನ್ ಪರಮಾಣುಗಳಿವೆ?|ನಾಲ್ಕು|ಎರಡು|ಇಂಗಾಲ|ಬಂಧ|ಹೈಡ್ರೋಜನ್',
 'கார்பன்|கார்பன் நான்கு பிணைப்புகளை உருவாக்கும். அணுக்கள் எலக்ட்ரான்களைப் பகிர்கின்றன.|மீத்தேனில் ஒரு கார்பன் அணு நான்கு ஹைட்ரஜன் அணுக்களுடன் இணைகிறது. மாதிரியைச் சுழற்றி எண்ணுங்கள்.|மீத்தேனில் எத்தனை ஹைட்ரஜன் அணுக்கள் உள்ளன?|நான்கு|இரண்டு|கார்பன்|பிணைப்பு|ஹைட்ரஜன்'],
 food:[
 'The mystery of food|We eat different parts of plants. A carrot is a root. We eat the seeds of peas.|Spinach gives us leaves. Look at your plate and find a plant part.|Which part of spinach do we eat?|Leaves|Seeds|Root|Seed|Leaf',
 'भोजन का रहस्य|हम पौधों के अलग-अलग भाग खाते हैं। गाजर एक जड़ है। हम मटर के बीज खाते हैं।|पालक की पत्तियाँ खाई जाती हैं। अपनी थाली में पौधे का एक भाग पहचानें।|हम पालक का कौन सा भाग खाते हैं?|पत्तियाँ|बीज|जड़|बीज|पत्ती',
 'ಆಹಾರದ ರಹಸ್ಯ|ನಾವು ಸಸ್ಯಗಳ ಬೇರೆ ಬೇರೆ ಭಾಗಗಳನ್ನು ತಿನ್ನುತ್ತೇವೆ. ಕ್ಯಾರೆಟ್ ಒಂದು ಬೇರು. ನಾವು ಬಟಾಣಿಯ ಬೀಜಗಳನ್ನು ತಿನ್ನುತ್ತೇವೆ.|ನಾವು ಪಾಲಕದ ಎಲೆಗಳನ್ನು ತಿನ್ನುತ್ತೇವೆ. ನಿಮ್ಮ ತಟ್ಟೆಯಲ್ಲಿ ಸಸ್ಯದ ಒಂದು ಭಾಗವನ್ನು ಗುರುತಿಸಿ.|ನಾವು ಪಾಲಕದ ಯಾವ ಭಾಗವನ್ನು ತಿನ್ನುತ್ತೇವೆ?|ಎಲೆಗಳು|ಬೀಜಗಳು|ಬೇರು|ಬೀಜ|ಎಲೆ',
 'உணவின் மர்மம்|நாம் தாவரங்களின் பல பகுதிகளை உண்கிறோம். கேரட் ஒரு வேர். பட்டாணி விதைகளை உண்கிறோம்.|பசலைக் கீரையின் இலைகளை உண்கிறோம். உங்கள் தட்டில் ஒரு தாவரப் பகுதியைக் கண்டறியுங்கள்.|பசலைக் கீரையின் எந்தப் பகுதியை உண்கிறோம்?|இலைகள்|விதைகள்|வேர்|விதை|இலை'],
 ph:[
 'The pH scale|The pH scale helps us compare liquids. A lower pH means a more acidic solution. Pure water is neutral at pH 7 at room temperature.|Compare pH 3 and pH 5. The solution at pH 3 is more acidic. A base like a baking soda solution has a pH above 7.|Which solution is more acidic?|pH 3|pH 5|Acidic|Neutral|Basic',
 'पीएच पैमाना|पीएच से हम द्रवों की तुलना करते हैं। कम पीएच का अर्थ है अधिक अम्लीय घोल। कमरे के तापमान पर शुद्ध पानी का पीएच सात होता है।|पीएच तीन और पाँच की तुलना करें। तीन वाला घोल अधिक अम्लीय है। बेकिंग सोडा के घोल का पीएच सात से अधिक है।|कौन सा घोल अधिक अम्लीय है?|पीएच ३|पीएच ५|अम्लीय|उदासीन|क्षारीय',
 'ಪಿಎಚ್ ಮಾಪಕ|ಪಿಎಚ್ ಬಳಸಿ ದ್ರವಗಳನ್ನು ಹೋಲಿಸಬಹುದು. ಕಡಿಮೆ ಪಿಎಚ್ ಎಂದರೆ ಹೆಚ್ಚು ಆಮ್ಲೀಯ ದ್ರಾವಣ. ಕೋಣೆಯ ತಾಪಮಾನದಲ್ಲಿ ಶುದ್ಧ ನೀರಿನ ಪಿಎಚ್ ಏಳು.|ಮೂರು ಮತ್ತು ಐದು ಹೋಲಿಸಿ. ಮೂರು ಪಿಎಚ್ ಇರುವ ದ್ರಾವಣ ಹೆಚ್ಚು ಆಮ್ಲೀಯ. ಅಡುಗೆ ಸೋಡಾ ದ್ರಾವಣದ ಪಿಎಚ್ ಏಳಕ್ಕಿಂತ ಹೆಚ್ಚು.|ಯಾವ ದ್ರಾವಣ ಹೆಚ್ಚು ಆಮ್ಲೀಯವಾಗಿದೆ?|ಪಿಎಚ್ ೩|ಪಿಎಚ್ ೫|ಆಮ್ಲೀಯ|ತಟಸ್ಥ|ಕ್ಷಾರೀಯ',
 'பிஎச் அளவுகோல்|பிஎச் மூலம் திரவங்களை ஒப்பிடலாம். குறைந்த பிஎச் அதிக அமிலத்தன்மையைக் குறிக்கிறது. அறை வெப்பநிலையில் தூய நீரின் பிஎச் ஏழு.|மூன்றையும் ஐந்தையும் ஒப்பிடுங்கள். பிஎச் மூன்று உள்ள கரைசல் அதிக அமிலத்தன்மை உடையது. சமையல் சோடா கரைசலின் பிஎச் ஏழை விட அதிகம்.|எந்தக் கரைசல் அதிக அமிலத்தன்மை உடையது?|பிஎச் ௩|பிஎச் ௫|அமிலம்|நடுநிலை|காரம்']
};
const scripts=[/[a-z]/i,/[\u0900-\u097f]/,/[\u0c80-\u0cff]/,/[\u0b80-\u0bff]/];
const fits=(x,l)=>typeof x==='string'&&x.trim()&&(scripts[l].test(x)||/^[\d\s+×÷%=.-]+$/.test(x));
const unavailable=()=>tr('No lesson in this language yet. Read the original or generate a lesson.','इस भाषा में पाठ उपलब्ध नहीं है। मूल पाठ पढ़ें या पाठ बनाएँ।','ಈ ಭಾಷೆಯಲ್ಲಿ ಪಾಠ ಲಭ್ಯವಿಲ್ಲ. ಮೂಲ ಪಠ್ಯ ಓದಿ ಅಥವಾ ಪಾಠ ರಚಿಸಿ.','இந்த மொழியில் பாடம் கிடைக்கவில்லை. மூலத்தைப் படிக்கவும் அல்லது பாடம் உருவாக்கவும்.');
const questions=()=>tr('Quick check','अपनी समझ जाँचें','ತ್ವರಿತ ಪರೀಕ್ಷೆ','சிறு வினா');
window.chapterQuiz=(host,lesson,review)=>{
 const [q,right,wrong]=lesson.quiz;
 const card=add(host,'section','','quiz13');add(card,'strong',questions());add(card,'p',q);
 const row=add(card,'div','','links'),feedback=add(card,'p');feedback.role='status';
 for(const answer of Math.random()<.5?[right,wrong]:[wrong,right]){
  button(row,answer,()=>{
   const ok=answer===right;lesson.mark(ok);
   feedback.textContent=ok?tr('Well done! ','शाबाश! ','ಚೆನ್ನಾಗಿದೆ! ','அருமை! ')+right:tr('Try again. ','फिर से प्रयास करें। ','ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. ','மீண்டும் முயலுங்கள். ')+lesson.hint;
   if(ok)for(const child of row.children)child.disabled=true;
   else review?.()
  });
 }
 return card
};
function prepare(note,model,mark){
 const [,subject,title,idea,example,q,right,wrong]=note;
 const kind=model?.object||(/^carbon( and its (compounds|bonds))?$/i.test(title)?'carbon':title.toLowerCase()==='the mystery of food'?'food':title==='The pH scale'?'ph':'map');
 const native=subject==='Hindi'?1:subject==='Kannada'?2:0;
 let values=[title,idea,example,q,right,wrong];
 let labels=tr('Idea|Example|Check','विचार|उदाहरण|जाँच','ವಿಚಾರ|ಉದಾಹರಣೆ|ಪರೀಕ್ಷೆ','கருத்து|உதாரணம்|சோதனை').split('|');
 if(model){values=model.values;labels=pack[kind]?pack[kind][lang].split('|').slice(6):model.labels}
 else if(pack[kind]){
  const local=pack[kind][lang].split('|');
  labels=local.slice(6);
  if(lang||schoolMode()===1||kind==='carbon')values=local.slice(0,6)
 }else if(native!==lang||!values.slice(1).every(v=>fits(v,lang)))return null;
 const lines=model?.steps||values.slice(1,3);
 return {title:values[0],values,kind,labels,lines,quiz:values.slice(3),hint:model?.hint||values[2],mark,generated:!!model,provider:model?.provider,scenes:model?.scenes,mode:schoolMode()}
}
window.chapterLesson=(host,b,j,n,mark)=>{
 const wrap=add(host,'div','','path13 path13-'+schoolMode());wrap.lang=locale();
 const content=add(host,'div');
 const selected=lang,profile=schoolMode(),topic=n?.[2]||b.rows[j][0];
 const show=model=>{
  content.replaceChildren();
  const lesson=prepare(n||[b.g,b.s,topic,'','','','',''],model,mark);
  if(!lesson){
   add(content,'p',unavailable());
   if(n){const original=add(content,'details');add(original,'summary',tr('Original study notes','मूल टिप्पणी','ಮೂಲ ಟಿಪ್ಪಣಿ','மூலக் குறிப்பு'));add(original,'p',n.slice(3,5).join(' '))}
   return
  }
  lesson.catalogTopic=topic;lesson.chapter={grade:b.g,subject:b.s,chapter_title:b.rows[j][0],chapter_index:j,chapter_id:[b.g,b.s,b.c||b.t,j].join(':')};
  window.depthPane(content,b,j,lesson)
 };
 add(wrap,'strong',profile===1?tr('One idea at a time','एक समय में एक विचार','ಒಂದೊಂದು ವಿಚಾರ','ஒரு நேரத்தில் ஒரு கருத்து'):tr('Explore · Predict · Check','खोजें · अनुमान लगाएँ · जाँचें','ಅನ್ವೇಷಿಸಿ · ಊಹಿಸಿ · ಪರಿಶೀಲಿಸಿ','ஆராயுங்கள் · கணியுங்கள் · சரிபாருங்கள்'));
 add(wrap,'p',profile===1?tr('Listen slowly. Choose Next when ready.','धीरे सुनें। तैयार होने पर आगे बढ़ें।','ನಿಧಾನವಾಗಿ ಕೇಳಿ. ಸಿದ್ಧವಾದಾಗ ಮುಂದೆ ಹೋಗಿ.','மெதுவாகக் கேளுங்கள். தயாரானதும் அடுத்து செல்லுங்கள்.'):tr('Turn the model. Predict the answer before checking.','मॉडल घुमाएँ। जाँच से पहले अनुमान लगाएँ।','ಮಾದರಿಯನ್ನು ತಿರುಗಿಸಿ. ಪರಿಶೀಲಿಸುವ ಮೊದಲು ಊಹಿಸಿ.','மாதிரியைச் சுழற்றுங்கள். சரிபார்க்கும் முன் கணியுங்கள்.'));
 show();
 const lab=!!$('vertex7')&&!$('vertex7').disabled;
 let gemini=false;
 if(!lab&&!window.aiAvailable)return;
 const generate=button(wrap,lab?'Gemini · Adult lab · Generate from title only':tr('Generate with local AI','स्थानीय एआई से बनाएँ','ಸ್ಥಳೀಯ ಎಐ ಬಳಸಿ','உள்ளூர் செயற்கை நுண்ணறிவு'),async()=>{
  generate.disabled=true;
  status.textContent=tr('Preparing…','तैयार हो रहा है…','ತಯಾರಾಗುತ್ತಿದೆ…','தயாராகிறது…');
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),62000);
  try{
   const hdr={'Content-Type':'application/json'};
   if(lab)hdr['X-Luma-Provider']='vertex';
   const question='Teach a fictional Class '+b.g+' learner about '+topic+'. Use three short scenes and three short topic labels. '+(profile===1?'Use one familiar object per step.':'Invite a prediction and give a worked example.');
   const r=await window.aiFetch('/api/school-help',{method:'POST',headers:hdr,signal:controller.signal,body:JSON.stringify({lesson:true,question,profile,language:selected})});
   if(window.aiOfflineResponse(r)){status.textContent='';return}
   if(!r.ok){const error=await r.json().catch(()=>null);status.textContent=window.studioText('Generation unavailable')+' · '+(error?.error?.message?r.status+' · '+error.error.message:window.providerError(r.status,error?.detail));return}
   const data=await r.json(),scenes=data.scenes;
   const steps=scenes?scenes.map(s=>s.narration_female):data.steps;
   const labels=data.labels,quiz=data.quiz_mcq||data.quiz;
   const object=scenes?.[0]?.['3d_object'];
   if(scenes&&(!['map','food','carbon','ph'].includes(object)||data.language!==['English','Hindi','Kannada','Tamil'][selected]))throw Error();
   if(data.provider!==(lab?'vertex':gemini?'gemini':'local')||!Array.isArray(steps)||steps.length<2||steps.length>4||!Array.isArray(labels)||labels.length!==3||![...steps,...labels].every(x=>fits(x,selected)&&x.length<=400))throw Error();
   const valid=quiz&&Array.isArray(quiz.options)&&quiz.options.length===2&&[0,1].includes(quiz.correct_index)&&[quiz.question,quiz.hint,...quiz.options].every(x=>fits(x,selected));
   const fallback=prepare(n||[b.g,b.s,topic,'','','','',''],null,mark);
   const check=valid?[quiz.question,quiz.options[quiz.correct_index],quiz.options[1-quiz.correct_index]]:fallback?.quiz;
   if(!check)throw Error();
   if(!host.isConnected||lang!==selected||profile!==schoolMode())return;
   pause();show({steps,labels,object,provider:data.provider,scenes,values:[data.title||fallback?.title||labels[0],steps.slice(0,-1).join(' '),steps.at(-1),...check],hint:valid?quiz.hint:fallback.hint});
   status.textContent=(data.cached?'Cached · ':'')+(lab||gemini?'Gemini':'Ollama')+' · '+tr('Generated lesson · Verify with a teacher','शिक्षक से जाँचें','ಶಿಕ್ಷಕರೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ','ஆசிரியரிடம் சரிபார்க்கவும்')+(valid?'':' · Prepared quiz');
  }catch{status.textContent=controller.signal.aborted?window.providerError(504):tr('Generation unavailable. Check model or quota. Existing material is unchanged.','पाठ नहीं बन सका। मूल सामग्री उपलब्ध है।','ಪಾಠ ರಚಿಸಲಾಗಿಲ್ಲ. ಮೂಲ ವಿಷಯ ಲಭ್ಯವಿದೆ.','பாடம் உருவாகவில்லை. பழைய பாடம் மாறவில்லை.')}
  finally{clearTimeout(timeout);generate.disabled=false}
 });
 const status=add(wrap,'small');status.role='status';
 if(!lab){generate.hidden=true;window.schoolStatus12?.then(s=>{gemini=s?.primary==='gemini';generate.hidden=!(s?.primary==='local'&&s.local)&&!gemini;if(gemini)generate.textContent='Gemini · Generate from title only';if(s?.primary==='restricted')status.textContent=providerConfig(s.primary)})}
};
let speechJob=0,source;
window.stopChapterSpeech=()=>{speechJob++;if(source){source.onended=null;source.stop();source=null}};
window.listenChapter=async lines=>{
 pause();
 if(preferredVoice(true))return narrate(lines.join(' '));
 const job=++speechJob,language=locale().slice(0,2)+'+f3';
 try{
  const ctx=lumaAudio();
  for(const line of lines.flatMap(s=>s.match(/[\s\S]{1,550}/gu)||[])){
   const audio=await lumaSpeech(line,language);
   if(job!==speechJob)return;
   source=ctx.createBufferSource();source.buffer=audio;source.playbackRate.value=schoolMode()===1?.75:1;source.connect(ctx.destination);
   await new Promise(resolve=>{source.onended=resolve;source.start()});
   if(job!==speechJob)return;
   source=null
  }
 }catch{if(job===speechJob)toast(tr('Voice unavailable. Read the captions.','आवाज़ उपलब्ध नहीं है।','ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ.','குரல் கிடைக்கவில்லை.'))}
};
window.chapterControls=(stage,lesson)=>{
 window.filmButton(stage,lesson.title,lesson.lines,'chapter13',lesson);
 button(stage,tr('Listen','सुनें','ಕೇಳಿ','கேள்'),()=>listenChapter(lesson.lines))
};
// Keep private materials on this browser. Only explicit saves enter IndexedDB.
const database=()=>new Promise((resolve,reject)=>{
 const request=indexedDB.open('luma-chapters',1);
 request.onupgradeneeded=()=>request.result.createObjectStore('books',{keyPath:'id'});
 request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)
});
async function store(mode,key){
 const db=await database();
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction('books',mode==='get'?'readonly':'readwrite');
  const request=tx.objectStore('books')[mode](key);
  tx.oncomplete=()=>resolve(request.result);tx.onabort=()=>reject(tx.error)
 })}finally{db.close()}
}
const code=(b,j)=>{
 if(b.board==='KTBS')return 'local-'+b.g+'-'+b.s+'-'+b.c+'-'+(j+1);
 const num=b.actual?.[j]||Number(b.rows[j][0].match(/^chapter[ -]*(\d+)/i)?.[1])||j+1;
 if(b.textbook)return b.c+String(j+1).padStart(2,'0');
 if(b.c&&!b.custom&&/^[a-z]{4}\d$/.test(b.c))return b.c+String(num).padStart(2,'0');
 // Local identifiers for audio-only and custom entries without an NCERT code.
 let hash=2166136261;
 for(const ch of JSON.stringify([b.g,b.s,b.t,b.rows[j][0],j]))hash=Math.imul(hash^ch.codePointAt(0),16777619);
 return 'local-'+b.g+'-'+(hash>>>0).toString(16)
};
window.readChapterJSON=async(file,grade,ref)=>{
 const entry=JSON.parse(await file.text());
 if(!ref||entry.grade!==grade||entry.code!==ref||!Array.isArray(entry.pages)||entry.pages.length>500||
    !entry.pages.every(s=>typeof s==='string')||!entry.pages.some(s=>s.trim())||
    ![entry.title,entry.source].every(s=>typeof s==='string'&&s.trim()&&s.length<=300))throw Error();
 return entry
};
// A local directory selection never leaves the reader's browser.
window.chapterFolder=(host,getCatalog,ref,onSelected)=>{
 const input=add(host,'input');input.type='file';input.hidden=true;input.webkitdirectory=true;
 if(!input.hasAttribute('webkitdirectory'))return;
 const pick=button(host,window.studioText('Add PDF folder'),()=>input.click());
 const note=add(host,'small',window.studioText('Matching PDFs stay in this browser and open automatically. Use a private device.'));
 note.role='status';
 input.onchange=async()=>{
  const files=Array.from(input.files),owner=learnerKey;
  pick.disabled=true;
  let saved=0,selected;
  try{
   await window.ncertCatalogReady;
   const books=new Map(getCatalog().map(x=>[x.code,x]));
   for(const file of files){
    if(!/\.pdf$/i.test(file.name)||!file.size||file.size>50331648)continue;
    const name=file.name.slice(0,-4).toLowerCase(),item=books.get(name.slice(0,-2)),n=Number(name.slice(-2));
    if(!item||!/[0-9]{2}$/.test(name)||n<1||n>item.chapters)continue;
    if(await file.slice(0,5).text()!=='%PDF-')continue;
    await store('put',{id:owner+'|'+name,book:item.title,grade:item.grade,subject:item.subject,title:'Chapter '+n,file});
    saved++;if(name===ref)selected=file
   }
   note.textContent=saved+' PDFs saved in this browser. '+(saved?'Choose a matching chapter.':'Use original filenames such as gecu103.pdf.');
   if(selected&&host.isConnected&&owner===learnerKey)await onSelected(selected);
  }catch{note.textContent=window.studioText('Check browser storage and retry.')}
  finally{input.value='';pick.disabled=false}
 }
};
const sessionFiles=new Map();
window.chapterLibrary=(bar,b,j,load,current,status,getCatalog)=>{
 const ref=code(b,j),local=ref.startsWith('local-'),shared=b.board&&/eev1$/.test(b.c);
 const id=learnerKey+'|'+(shared?b.s+'|':'')+(ref||JSON.stringify([b.g,b.s,b.t,b.rows[j][0],j]));
 const label=add(bar,'label',''),remember=add(label,'input');remember.type='checkbox';remember.style.width='auto';
 label.append(' '+window.studioText('Remember my next chapter file on this device'));
 const forget=button(bar,window.studioText('Forget saved copy'),async()=>{
  try{sessionFiles.delete(id);await store('delete',id);forget.hidden=true;status.textContent='Saved copy removed. Leave this chapter to close the current view.'}
  catch{status.textContent=window.studioText('Check browser storage and retry.')}
 });forget.hidden=true;
 if(!local){
  window.chapterFolder(bar,getCatalog,ref,file=>{forget.hidden=false;return load(file,false,true)});
  const picker=add(bar,'input');picker.hidden=true;picker.type='file';picker.multiple=true;picker.accept='.pdf,.txt,.json';
  const names=new Map();
  for(const book of schoolData.books)book.rows.forEach(([title],k)=>{
   const c=code(book,k);if(c)names.set(c,{book:book.t,grade:book.g,subject:book.s,title})
  });
  button(bar,window.studioText('Index my chapter files'),()=>picker.click());
  picker.onchange=async()=>{
   let count=0,selected;
   try{
    for(const file of picker.files){
     const name=file.name.toLowerCase().replace(/\.(pdf|txt|json)$/,'');
     if(!/\.(pdf|txt|json)$/i.test(file.name)||!names.has(name)||file.size>12582912||!file.size)continue;
     if(/\.pdf$/i.test(file.name)&&!(await file.slice(0,5).text()).startsWith('%PDF'))continue;
     if(/\.json$/i.test(file.name)&&!await window.readChapterJSON(file,names.get(name).grade,name).catch(()=>null))continue;
     await store('put',{...names.get(name),id:learnerKey+'|'+name,file});
     count++;if(name===ref)selected=file
    }
    if(selected&&bar.isConnected){forget.hidden=false;await load(selected)}
    status.textContent=count+' files indexed on this device. Use original chapter filenames such as '+ref+'.pdf.'
   }catch{status.textContent=window.studioText('Check browser storage and retry.')}
  }
 }
 const missing=()=>window.studioText('Full text unavailable here. Add your authorized PDF, TXT or JSON.')+(local?'':' · '+ref+'.pdf');
 const failed=()=>window.studioText('Cannot read this chapter. Add your own file.')+(local?'':' · '+ref+'.pdf');
 async function localPDF(valid){
  status.textContent=window.studioText('Loading full chapter')+' · '+ref+'…';
  const url=await window.ncertCatalogReady?'/api/ncert/chapter?code='+encodeURIComponent(ref)+'&local_only=true':'/api/ncert/pdf/'+ref;
  const res=await fetch(url,{signal:AbortSignal.timeout(40000)});
  if(!valid())return true;
  if(res.status===404||res.headers.get('content-type')?.includes('text/html')){
   status.textContent=missing();return false
  }
  if(!res.ok||Number(res.headers.get('content-length'))>50331648)throw Error();
  const blob=await res.blob(),json=blob.type.includes('application/json');
  if(!json&&!(await blob.slice(0,5).text()).startsWith('%PDF-'))throw Error();
  if(valid())await load(new File([blob],ref+(json?'.json':'.pdf')),false,true);
  return true
 }
 const retry=button(bar,window.studioText('Read local PDF'),async()=>{
  retry.disabled=true;
  try{await localPDF(()=>bar.isConnected)}
  catch{status.textContent=failed()}
  finally{retry.disabled=false}
 });
 retry.hidden=!backend||local;
 status.textContent=missing();
 store('get',id).then(entry=>entry||shared&&store('get',learnerKey+'|'+ref)).catch(()=>{remember.disabled=true}).then(async entry=>{
  if(!bar.isConnected)return;
  if(entry)forget.hidden=false;
  const file=sessionFiles.get(id)||entry?.file;
  if(file){if(current())load(file,false,true);return}
  if(local||!backend||!current())return;
  try{if(await localPDF(current))return}
  catch{if(current())status.textContent=failed()}
  if(!/^[hij][a-z]{3}\d{3}$/.test(ref)||!(await window.schoolStatus12)?.chapters||!current())return;
  try{
   const res=await fetch('/api/school-chapter/'+ref,{signal:AbortSignal.timeout(10000)});
   if(!current()||res.status===404)return;
   if(!res.ok)throw Error();
   const blob=await res.blob();if(current())await load(new File([blob],ref+'.json'))
  }catch{if(current())status.textContent=failed()}
 });
 return {ref,id,async save(file){
  sessionFiles.set(id,file);
  if(!remember.checked)return;
  try{await store('put',{id,grade:b.g,subject:b.s,book:b.t,title:b.rows[j][0],file});forget.hidden=false}
  catch{status.textContent=window.studioText('Check browser storage and retry.')}
 }}
};
window.textSections=text=>{
 const sections=[];let buffer='';
 for(const part of text.split(/(?<=\n)/)){
  if(buffer.length+part.length>4200&&buffer){sections.push(buffer);buffer=''}
  for(let k=0;k<part.length;k+=4200){
   buffer+=part.slice(k,k+4200);
   if(buffer.length>=4200){sections.push(buffer);buffer=''}
  }
 }
 if(buffer)sections.push(buffer);return sections
};
window.pageText13=items=>{
 let text='',last;
 for(const item of items){
  if(typeof item.str!=='string')continue;
  const y=item.transform[5];
  if(last!=null&&Math.abs(y-last)>1.55*Math.max(item.height,8))text+='\n\n';
  text+=item.str+(item.hasEOL?'\n':' ');last=y
 }
 return text.trim()
};
window.paragraphs13=(view,actions,text,blocks,onSelect)=>{
 if(blocks){
  blocks=blocks.filter(b=>b.type!=='teacher_note'&&b.type!=='heading');
  if(!blocks.length)return
 }
 const list=blocks?blocks.map(b=>b.text):text.split(/\n\s*\n/).filter(s=>s.trim());
 if(!blocks&&list.length<2)list.splice(0,list.length,...text.split(/(?<=[.!?।])\s+/).filter(Boolean));
 if(!blocks)view.replaceChildren();
 const rows=blocks?blocks.map(b=>view.children[b.id]):list.map(s=>add(view,'span',s,'para13'));
 let i=0;
 const prev=button(actions,'← ¶',()=>go(i-1)),count=add(actions,'small'),next=button(actions,'¶ →',()=>go(i+1));
 prev.ariaLabel='Previous paragraph';next.ariaLabel='Next paragraph';
 function go(k,scroll=true){
  pause();rows[i]?.classList.remove('active13');i=k;
  rows[i]?.classList.add('active13');prev.disabled=i===0;next.disabled=i>=rows.length-1;
  count.textContent=(i+1)+' / '+rows.length;
  if(blocks)onSelect?.(blocks[i]);
  if(scroll&&rows[i])view.scrollTop+=rows[i].getBoundingClientRect().top-view.getBoundingClientRect().top-12
 }
 rows.forEach((row,j)=>row.addEventListener('click',e=>{
  if(e.target.closest('button')||getSelection()?.isCollapsed)go(j,!e.target.closest('button'))
 },true));
 button(actions,tr('Listen','सुनें','ಕೇಳಿ','கேள்'),()=>{
  if(fits(list[i],lang))listenChapter(blocks?.[i].narration_bullets||[list[i]]);else toast(unavailable())
 });
 go(0,false)
};
})();
