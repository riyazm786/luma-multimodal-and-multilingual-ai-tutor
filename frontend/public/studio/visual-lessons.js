// A chapter can exist before a scan, study guide or catalog course is available.
window.visualLessons=(()=>{
const clean=s=>String(s||'').replace(/^(?:chapter|unit|lesson|project)\s*[-.:]?\s*\d+\s*[·:—.-]*\s*/i,'').replace(/\s+/g,' ').trim();
const terms=s=>{
 const skip=/^(the|and|our|are|with|what|how|why|can|from|about|when|which|where|this|that|there|into|their|your|have|will|for|through|using|explain|chapter|class|page|lesson|unit|part|read|look|first|then|now|these|them|they|you|its|was|has|one|two|three|other|each|more|does|than|some|also|very|out)$/i;
 const seen=new Set();
 return (s.match(/[\p{L}\p{M}]{3,}/gu)||[]).filter(w=>{
  const key=w.toLowerCase();
  if(seen.has(key)||skip.test(key))return false;
  seen.add(key);return true
 })
};
function play({chapter={},title,text='',query='',blocks,block,pageIndex=0,totalPages=1,canvas,curated=false}){
 const name=clean(query)||clean(title)||clean(chapter.chapter_title)||'Lesson';
 const source=clean(query||text)||name;
 const focus=(clean(block?.text)||source).slice(0,2400);
 const plan=planMovie(name,[focus],'page');
 if(!plan.frames.length)plan.frames.push({kind:'story',text:name,source:focus,heading:name,labels:[]});
 for(const frame of plan.frames)frame.source_image_ref={page:pageIndex+1,totalPages};
 const active={...chapter,chapter_title:(chapter.chapter_title||name).slice(0,400),chapter_index:chapter.chapter_index??0};
 // A question changes the topic without changing the owning chapter's cache identity.
 if(query)active.chapter_title=clean(query).slice(0,400);
 window.playEasyCard({...plan,heading:name,chapter:active,blocks,docHash:blocks?.docHash,
  activeBlockId:block?.id??0,pageIndex,pageText:source,universal:true,curated,focus,
  pageCanvas:canvas,isCurrent:chapter.isCurrent})
}
function queryButton(host,query,text){
 const b=document.createElement('button');b.className='outline';b.type='button';b.textContent='Play visual lesson';
 b.onclick=()=>play({title:query,text:text||query,chapter:{chapter_title:query,chapter_id:'question:'+query.slice(0,160)}});
 host.append(b)
}
// Use the actual source sentence for a term when available. Do not invent a definition.
function fallbackLines(plan,topic){
 const name=plan.heading,words=terms(plan.focus+' '+name);
 const lines=shortNarration([plan.focus],12).filter(s=>s!==name&&s.split(' ').length>2).slice(0,4);
 const first=words[0]||name,second=words.find(w=>w.toLowerCase()!==first.toLowerCase());
 const kind=routeConcept(plan.focus,name);
 if(kind!=='story'&&lines.length<3){
  const pack=easyPack(kind);
  for(const s of pack.slice(4,7))if(s&&!lines.includes(s))lines.push(s)
 }
 if(!lines.length)lines.push(tr('Explore ','समझें ','ಅನ್ವೇಷಿಸಿ ','ஆராய்வோம் ')+name+'.');
 const prompts=[
  tr('Find this idea in the title: ','शीर्षक में खोजें: ','ಶೀರ್ಷಿಕೆಯಲ್ಲಿ ಹುಡುಕಿ: ','தலைப்பில் தேடு: ')+first+'.',
  second?tr('How does ','कैसे जुड़ते हैं ','ಹೇಗೆ ಸಂಬಂಧಿಸಿವೆ ','எப்படி தொடர்புடையவை ')+first+tr(' connect to ',' और ',' ಮತ್ತು ',' மற்றும் ')+second+'?':tr('Can you give an example?','एक उदाहरण बताओ।','ಒಂದು ಉದಾಹರಣೆ ನೀಡಿ.','ஓர் உதாரணம் சொல்.'),
  tr('Explain ','समझाओ ','ವಿವರಿಸಿ ','விளக்கு ')+first+tr(' in your own words.',' अपने शब्दों में।',' ನಿಮ್ಮ ಮಾತಿನಲ್ಲಿ.',' உன் சொற்களில்.')
 ];
 return lines.concat(prompts.slice(lines.length-1)).slice(0,4)
}
function annotate(beat,board,plan,topic){
 if(Array.isArray(beat.hotspots)&&beat.hotspots.some(p=>p?.label&&p.explanation&&p.sign_term&&p.id&&Number.isFinite(p.x_pct)&&Number.isFinite(p.y_pct)&&p.x_pct>=0&&p.x_pct<=100&&p.y_pct>=0&&p.y_pct<=100))return beat;
 const source=plan.focus||plan.pageText||board.title;
 const phrases=shortNarration([source],16);
 const candidates=[...terms(source),...terms(board.title),...terms(beat.caption)];
 const items=[];
 function add(label,explanation,x_pct,y_pct){
  if(!label||items.some(v=>v.label.toLowerCase()===label.toLowerCase()))return;
  items.push({id:'term-'+items.length,label,x_pct,y_pct,explanation,sign_term:label})
 }
 const diagram={
  'electric circuit':[['Cell','The cell supplies energy to the circuit.',50,73],['Wire','The wire connects the parts of the circuit.',22,42],['Bulb','The bulb lights when current flows through it.',50,27]],
  'water cycle':[['Sun','The Sun warms water and helps it evaporate.',18,29],['Cloud','Tiny drops of water form a cloud.',65,24],['Rain','Water falls from clouds as rain.',57,56]],
  'plant parts':[['Stem','The stem carries water to the leaves.',50,49],['Soil','Roots take water from the soil.',32,83],['Leaf','Leaves use sunlight to make food.',37,54]],
  litmus:[['Acid','An acid turns blue litmus red.',25,55],['Neutral','A neutral solution leaves both litmus colours unchanged.',50,55],['Base','A base turns red litmus blue.',76,55]],
  fractions:[['Part','Each block shows one equal part.',21,26],['Whole','All eight blocks together make one whole.',65,63]]
 }[topic];
 if(diagram&&plan.localArt)for(const args of diagram)add(...args);
 const positions=topic==='timeline'?[[16,60],[59,60],[80,60]]:[[25,53],[70,48],[48,77]];
 for(const term of candidates){
  if(items.length===3)break;
  const line=phrases.find(s=>s.toLowerCase().includes(term.toLowerCase())&&s.split(' ').length>3&&s!==plan.heading);
  add(term,line||'Find “'+term+'” in the chapter and see how it connects to '+board.title+'.',...positions[items.length])
 }
 if(items.length<2)add('Main idea',beat.caption,70,48);
 if(items.length<2)add('Look closer','What changes as you move to the next step?',25,53);
 return {...beat,hotspots:items}
}
return {play,queryButton,annotate,terms,fallbackLines}
})();
