// Coordinates are fractions of the rendered page. Keep artwork in memory only.
(()=>{
function pdfRows(items,viewport){
 const parts=[];
 for(const item of items){
  if(!item.str?.trim())continue;
  const [x,y]=viewport.convertToViewportPoint(item.transform[4],item.transform[5]);
  const h=Math.max(1,item.height*viewport.scale);
  parts.push({x:x/viewport.width,y:y/viewport.height,h:h/viewport.height,text:item.str.trim()})
 }
 const rows=[];
 for(const part of parts.sort((a,b)=>a.y-b.y)){
  let row=rows.at(-1);
  if(!row||part.y-row.y>Math.max(row.h,part.h)*.42){
   row={y:part.y,h:part.h,parts:[]};rows.push(row)
  }
  row.parts.push(part)
 }
 return rows.map(r=>({y:r.y,h:r.h,text:r.parts.sort((a,b)=>a.x-b.x).map(p=>p.text).join(' ').replace(/\s+([.,?!;])/g,'$1')}))
}
function scanRows(data,canvas){
 const lines=data.lines||data.blocks?.flatMap(b=>b.paragraphs.flatMap(p=>p.lines));
 if(!lines?.length)return data.text.split('\n').map(text=>({text:text.trim()}));
 // Illustrations often produce low-confidence strings of isolated glyphs.
 return lines.filter(l=>/^[A-E][.)]/.test(l.text.trim())||
   (l.confidence>=45||l.confidence==null)&&(/[\p{L}]{2,}/u.test(l.text)||/^\s*[\d.+*/= -]+\s*$/.test(l.text)))
  .map(({text,bbox:b})=>({text:text.trim().replace(/^.*?Let us Do$/i,'Let us Do'),
   y:b.y1/canvas.height,h:(b.y1-b.y0)/canvas.height}))
}
function parse(rows,canvas,page,totalPages=1){
 const blocks=[],sizes=rows.map(r=>r.h).filter(Boolean).sort((a,b)=>a-b);
 const median=sizes[Math.floor(sizes.length/2)]||0;
 const ctx=canvas?.getContext('2d'),w=canvas?.width;
 function shaded({y,h}){
  if(!h||!ctx)return false;
  const pixels=ctx.getImageData(0,Math.max(0,Math.floor((y-h*.4)*canvas.height)),w,1).data;
  let hits=0;
  for(let i=15;i<85;i++){
   const j=4*Math.floor(i*w/100);
   if(pixels[j]+pixels[j+1]+pixels[j+2]<706&&pixels[j+3]>200)hits++
  }
  return hits>44
 }
 let prev,blank=true;
 for(const row of rows){
  const {y,h}=row;
  const text=row.text.replace(/^(.*?)(?:\s+\1)+$/,'$1').replace(/\s+/g,' ').trim().replace(/\b([A-E])\s+([.)])/g,'$1$2');
  if(!text){blank=true;continue}
  if(/^Curiosity \||^reprint\s+\d{4}/i.test(text)||(/^\d+$/.test(text)&&(y<.1||y>.92)))continue;
  const gap=blank||y-prev?.y>1.65*Math.max(prev?.h||0,h);
  const tint=shaded(row);
  for(const piece of text.split(/\s+(?=[•❖\uf076]|[A-E][.)](?:\s|$|[A-Z])|Teacher(?:['’]s)? [Nn]ote\b|Facilitate the children\b|Facilitator(?:['’]s)? [Nn]ote\b)/)){
   const item=piece.match(/^([A-E])[.)]\s*(.*)$/)||piece.match(/^([•❖\uf076])\s*(.*)$/);
   const last=blocks.at(-1);
   let type;
   if(/^(?:note (?:for|to) (?:the )?teacher|teacher(?:['’]s)? (?:note|tip|guide)|facilitator|facilitate the children|ask (?:the )?(?:children|learners|students)|encourage (?:the )?children)\b/i.test(piece))type='teacher_note';
   else if(item)type='activity_items';
   else if(/^(fig(?:ure)?\.?\s*\d|photo\s*\d|illustration\s*\d)/i.test(piece))type='figure_caption';
   else if(tint&&((last?.type==='teacher_note'&&!gap)||/^(?:Guide|Invite|Help|Tell|Remind) (?:the )?(?:class|students|children|learners)\b/i.test(piece)))type='teacher_note';
   else if(/^(let us (?:do|play|try|learn|discuss)|activity\b|project work|chapter \d|section \d|\d+\.\d+\s+\p{L})/iu.test(piece)||h>median*1.18&&piece.length<95)type='heading';
   else if((tint&&(gap||h<median*.9||/^[A-Z]/.test(piece))&&h<=median*1.05&&/\p{L}{3}/u.test(piece))||(last?.type==='teacher_note'&&!gap&&!prev.tint&&h<=prev.h*1.1))type='teacher_note';
   const tail=!item&&last&&((!type&&!gap&&last.type!=='heading'&&last.type!=='teacher_note')||
    (type==='teacher_note'&&last.type===type&&!gap)||(!last.text&&!type));
   if(tail){
    last.text=(last.text+' '+piece).trim();last.bottom=y
   }else blocks.push({type:type||'body_paragraph',marker:item?(item[1]==='\uf076'?'•':item[1]):'',text:item?item[2]:piece,page,top:y-h,bottom:y})
  }
  prev={y,h,tint};blank=false
 }
 const headings=blocks.filter(b=>b.type==='heading').map(b=>b.text).join(' ');
 const context=headings+' '+blocks.filter(b=>b.type!=='teacher_note').map(b=>b.text).join(' ').slice(0,1600);
 let section='';
 return blocks.filter(b=>b.text).map((b,id)=>{
  if(b.type==='heading'&&routeConcept(b.text)!=='story')section=b.text;
  const text=b.text.replace(/^Circle O (?=the )/,'Circle ○ ').replace(/^Tick [ü@] /,'Tick ✓ ').replace(/^Cross @ /,'Cross ✗ ').replace(/^Put a star [^a-z]{1,6} (?=along )/,'Put a star ★ ').replace(/\uf0fb/g,'✗').replace(/\uf0ab/g,'★');
  const source_image_ref={page,id,totalPages};
  if(Number.isFinite(b.top)&&Number.isFinite(b.bottom)){
   source_image_ref.top=Math.max(0,b.top);source_image_ref.bottom=Math.min(1,b.bottom)
  }
  return {...b,id,text,context:section||context,source_image_ref,narration_bullets:narration(text)}
 })
}
const names={heading:'Heading',activity_items:'Activity',teacher_note:'Teacher note',figure_caption:'Figure',body_paragraph:'Paragraph'};
const directions=['horizontal','vertical','slanting','curved'];
const labels=()=>tr('Horizontal|Vertical|Slanting|Curved','क्षैतिज|खड़ी|तिरछी|घुमावदार','ಅಡ್ಡ|ಲಂಬ|ಓರೆ|ಬಾಗಿದ','கிடைமட்டம்|செங்குத்து|சாய்வு|வளைவு').split('|');
function narration(text){return shortNarration([text])}
function scene(block){
 const {text}=block;
 const lines=directions.filter(d=>text.toLowerCase().includes(d));
 const pose=/\b(?:yoga|a+san[ae]s?|poses?)\b/i.test(text);
 const geometry=lines.length||/\b(?:thread|straight lines?|lines? and curves?)\b/i.test(text);
 const compare=/\b(?:compare|versus|vs\.?|difference between|both)\b/i.test(text);
 const preset=pose?'pose_blocks_3d':geometry?'line_geometry_3d':compare?'split_compare_3d':'concept';
 const concept=routeConcept(text,block.context);
 const topic=pose?'lines in yoga poses':geometry?'line shapes using thread':compare?'comparing two pictures':({indicator:'litmus indicators',reveal:'invisible ink and colour change',growth:'seed germination',water:'water cycle',chain:'food chain',digestion:'digestion',ph:'pH scale',reaction:'chemical reactions',fraction:'fractions',power:'squares and cubes',plant:'plant parts'})[concept];
 const action=/^circle\b/i.test(text)?'○':/^tick\b/i.test(text)?'✓':/^cross\b/i.test(text)?'✗':/star/i.test(text)?'★':'';
 return {block,source_image_ref:block.source_image_ref,scene_3d_preset:preset,
  narration_bullets:block.narration_bullets||narration(text),topic,action,lines:lines.length?lines:pose||geometry?directions:[]}
}
function labAction(text){
 if(/collect samples/i.test(text))return ['🧪',tr('Compare lemon juice, water and soap solution.','नींबू के रस, पानी और साबुन के घोल की तुलना करें।','ನಿಂಬೆ ರಸ, ನೀರು ಮತ್ತು ಸೋಪಿನ ದ್ರಾವಣ ಹೋಲಿಸಿ.','எலுமிச்சைச் சாறு, நீர், சோப்புக் கரைசலை ஒப்பிடுங்கள்.')];
 if(/cut it|take a strip/i.test(text))return ['✂️',tr('Look at the small pieces of blue litmus paper.','नीले लिटमस के छोटे टुकड़े देखें।','ನೀಲಿ ಲಿಟ್ಮಸ್ ಕಾಗದದ ತುಂಡುಗಳನ್ನು ನೋಡಿ.','நீல லிட்மஸ் தாளின் சிறு துண்டுகளைப் பாருங்கள்.')];
 if(/spread these|tile/i.test(text))return ['▤',tr('Notice the pieces laid out separately.','अलग रखे टुकड़ों को देखें।','ಪ್ರತ್ಯೇಕವಾಗಿ ಜೋಡಿಸಿದ ತುಂಡುಗಳನ್ನು ನೋಡಿ.','தனித்தனியாக வைத்த துண்டுகளைப் பாருங்கள்.')];
 if(/dropper|one drop/i.test(text))return ['💧',tr('Watch a drop touch each strip.','हर पट्टी पर एक बूँद गिरती देखें।','ಪ್ರತಿ ಪಟ್ಟಿಯ ಮೇಲೆ ಹನಿ ಬೀಳುವುದನ್ನು ನೋಡಿ.','ஒவ்வொரு தாளிலும் ஒரு துளி விழுவதைப் பாருங்கள்.')];
 if(/record your|table \d/i.test(text))return ['📝',tr('Record which strips changed colour.','किन पट्टियों का रंग बदला? लिखें।','ಯಾವ ಪಟ್ಟಿಗಳ ಬಣ್ಣ ಬದಲಾಯಿತು ಎಂದು ಬರೆಯಿರಿ.','நிறம் மாறிய தாள்களைக் குறிக்கவும்.')];
}
const framePositions=new WeakMap();
function plan(blocks,start,canvas,resume=false){
 const frames=[];
 const artTop=blocks.find(b=>/^[A-E]$/.test(b.marker))?.top;
 for(const block of blocks){
  if(block.type==='teacher_note'||block.type==='heading')continue;
  const s={...scene(block),artTop};
  if(!s.narration_bullets.length)continue;
  const prefix=/^[A-E]$/.test(block.marker)?block.marker+'. ':'';
  const limit=schoolMode()===1&&prefix?11:12;
  const activity=prefix+tr('Activity','गतिविधि','ಚಟುವಟಿಕೆ','செயல்பாடு');
  const heading=(block.marker?activity:tr('Page','पृष्ठ','ಪುಟ','பக்கம்'))+' · '+block.page;
  // Keep the page artwork, but teach the concept with the same diagrams as typed lessons.
  if(!s.lines.length){
   const ai=block.ai?.language===lang?block.ai:null;
   const concept=routeConcept(block.text,block.context);
   const sequence=['reveal','indicator','growth'].includes(concept);
   const visuals=planMovie(block.context||'',ai?ai.lines:sequence?[block.text.replace(/[.!?।]+/g,' ')]:[block.text],'page',ai).frames;
   if(!ai&&block.type==='figure_caption'&&visuals.length>1)visuals.splice(0,visuals.length-1);
   if(!ai&&concept==='indicator'&&visuals.length===3){
    const action=labAction(block.text);
    if(action){
     visuals.splice(1);visuals[0].labIcon=action[0];visuals[0].text=action[1]
    }else if(block.marker&&/repeat/i.test(block.text))visuals.splice(0,2);
    else if(/blue litmus/i.test(block.text))visuals.splice(1);
    else if(/red litmus/i.test(block.text))visuals.splice(0,2)
   }
   if(s.scene_3d_preset!=='split_compare_3d'||visuals.some(v=>v.kind!=='story')){
    for(const v of visuals){
     const lines=shortNarration([v.text],limit);
     for(const line of lines)frames.push({...s,...v,provider:ai?'Gemini':'Fallback',diagram:true,scene_3d_preset:v.kind,
      heading:prefix+v.heading,text:prefix+line,narration_bullets:lines})
    }
    continue
   }
   if(lang)s.narration_bullets=[tr('Compare both sides.','दोनों ओर की तुलना करें।','ಎರಡೂ ಬದಿಗಳನ್ನು ಹೋಲಿಸಿ.','இரு பக்கங்களையும் ஒப்பிடுங்கள்.')]
  }
  if(lang&&s.topic&&s.scene_3d_preset!=='split_compare_3d'){
   const list=s.lines.map(d=>labels()[directions.indexOf(d)]).join(', ');
   const cue={'○':['Circle','गोला लगाएँ','ವೃತ್ತ ಹಾಕಿ','வட்டமிடு'],'✓':['Tick','सही का निशान लगाएँ','ಸರಿ ಗುರುತು ಹಾಕಿ','சரி குறி இடு'],'✗':['Cross','क्रॉस लगाएँ','ಗುಣಾಕಾರ ಚಿಹ್ನೆ ಹಾಕಿ','குறுக்குக் குறி இடு'],'★':['Star','तारा लगाएँ','ನಕ್ಷತ್ರ ಹಾಕಿ','நட்சத்திரம் இடு']}[s.action];
   s.narration_bullets=[(cue?cue[lang]:tr('Find the lines','रेखाएँ खोजें','ಗೆರೆಗಳನ್ನು ಹುಡುಕಿ','கோடுகளைக் கண்டுபிடி'))+' — '+list+'.']
  }
  const local=shortNarration(s.narration_bullets,limit);
  const bullets=block.ai?.language===lang?local.concat(shortNarration(block.ai.lines,limit)):local;
  bullets.forEach((line,step)=>frames.push({...s,provider:step>=local.length?'Gemini':'Fallback',narration_bullets:bullets,kind:s.scene_3d_preset,heading,
   text:prefix+line,labels:labels(),step,source:block.text}))
 }
 const saved=resume?framePositions.get(blocks):undefined;
 return {frames,onFrame:i=>framePositions.set(blocks,i),heading:tr('Page','पृष्ठ','ಪುಟ','பக்கம்')+' '+start.page,canvas,start:saved<frames.length?saved:Math.max(0,frames.findIndex(f=>f.block===start))}
}
function draw(f,t,image,{ctx:c,line,dot,txt,boxy},angle,control){
 const {top,bottom}=f.source_image_ref||{},ink='#143657',blue='#2666cd',green='#087866';
 const u=Math.min(1,t*1.55),progress=1-(1-u)**3;
 // Focus on the printed illustration above an exercise or the active paragraph.
 const illustrated=/^[A-E]$/.test(f.block.marker)&&f.artTop>.38;
 const cropHeight=illustrated?f.artTop-.07:Math.min(1,.72*image.width/image.height);
 const cropY=illustrated ? .06:Math.max(0,Math.min(1-cropHeight,(top||0)-cropHeight*.32));
 const sh=cropHeight*image.height;
 const fit=Math.min(346/image.width,268/sh),w=image.width*fit,h=sh*fit,x=195-w/2;
 c.save();
 c.drawImage(image,0,cropY*image.height,image.width,sh,x,201-h/2,w,h);
 if(!illustrated&&Number.isFinite(top)){
  c.strokeStyle='#ef761c';c.lineWidth=3;
  c.strokeRect(x,201-h/2+(top-cropY)*image.height*fit,w,Math.max(8,(Math.min(bottom,cropY+cropHeight)-top)*image.height*fit))
 }
 if(f.diagram){
  c.beginPath();c.rect(380,60,580,288);c.clip();
  c.translate(380,82);c.scale(.60,.60);
  window.drawTeachingScene(f,t,angle,control,{ctx:c,line,dot,txt,boxy})
 }else if(f.kind==='split_compare_3d'){
  for(let i=0;i<2;i++){
   const active=i===Math.min(1,Math.floor(t*2));
   const scale=Math.min(244/(image.width/2),238/sh)*(active?1:.92);
   const dx=395+i*273;
   boxy(dx,76,254,255,active?'#ffc956':'#9ac9cb');
   c.drawImage(image,i*image.width/2,cropY*image.height,image.width/2,sh,dx+127-image.width*scale/4,203-sh*scale/2,image.width*scale/2,sh*scale)
  }
 }else{
  const phase=Math.min(f.lines.length-1,Math.floor(t*f.lines.length));
  const dir=f.lines[phase],index=directions.indexOf(dir);
  const cx=660,cy=180;
  c.shadowColor='#16396445';c.shadowBlur=6;c.shadowOffsetY=5;
  if(f.kind==='pose_blocks_3d'){
   const rise=dir==='vertical'?1:dir==='slanting'?.62:0;
   const reach=progress*rise;
   line(510,286,808,286,'#86c1b6',12);
   line(cx,146,cx,222,blue,36);dot(cx,110,25,'#c77e4e');
   for(const side of [-1,1]){
    const dx=side*(22+76*(1-reach)),dy=147-reach*75;
    if(dir==='curved'){
     c.beginPath();c.moveTo(cx,147);c.quadraticCurveTo(cx+side*138,263,cx+side*142,132);
     c.strokeStyle=green;c.lineWidth=16;c.stroke()
    }else line(cx,147,cx+dx,dy,green,16);
    dot(cx+(dir==='curved'?side*142:dx),dir==='curved'?132:dy,9,'#c77e4e');
    line(cx,215,cx+side*(dir==='vertical'?14:62),273,ink,18)
   }
  }
  const ends=[[513,147,807,147],[660,82,660,280],[660,147,746,75],[518,132,805,132]][index];
  const [a,b,d,e]=ends;
  const gradient=c.createLinearGradient(a,b,d,e);
  gradient.addColorStop(0,'#b63b20');gradient.addColorStop(.5,'#ffb83c');gradient.addColorStop(1,'#dc4331');
  c.lineCap='round';c.strokeStyle=gradient;c.lineWidth=10;
  const part=Math.min(1,(t*f.lines.length-phase)*1.6);
  c.beginPath();c.moveTo(a,b);
  for(let j=1;j<=60;j++){
   const r=part*j/60;c.lineTo(a+(d-a)*r,b+(e-b)*r+(index===3?112*Math.sin(Math.PI*r):0))
  }
  c.stroke();dot(a,b,8,ink);dot(d,e,8,ink);c.shadowColor='transparent';
  txt(f.action+'  '+f.labels[index],660,329,29,ink,472)
 }
 c.restore()
}
function show(host,blocks,canvas){
 host.replaceChildren();
 const make=(p,tag,text,cls='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;p.append(el);return el};
 const play=block=>window.playDocument(plan(blocks,block,canvas));
 const buttons=[];
 for(const block of blocks){
  const {type,marker,text}=block;
  const row=make(host,type==='teacher_note'?'aside':'div','','docRow para13');row.dataset.type=type;row.dataset.blockId=block.id;
  make(row,'strong',names[type]+(marker&&marker!=='•'?' '+marker+'.':''));
  make(row,type==='heading'?'h4':'span',text);
  if(type==='heading'||type==='teacher_note'||!block.narration_bullets.length)continue;
  const btn=make(row,'button',tr('Play','चलाएँ','ಆಡಿಸಿ','இயக்கு')+(marker&&marker!=='•'?' '+marker:''),'outline');
  btn.type='button';btn.onclick=()=>play(block);buttons.push(btn);
  const s=scene(block);
  if(s.topic)window.schoolStatus12?.then(status=>{
   if(!row.isConnected||status?.primary!=='gemini')return;
   const ai=make(row,'button','Gemini · '+s.topic,'outline');ai.type='button';
   ai.title='Generate from a preset topic only. Your page stays on this device.';
   ai.onclick=async()=>{
    const language=lang;ai.disabled=true;
    try{
     // Only allowlisted topic names leave the browser. Never send document text or pixels.
     const question='Explain '+s.topic+(s.lines.length?' using '+s.lines.join(', ')+' lines':'')+'. Give one visual example in short sentences.';
     const res=await fetch('/api/school-help',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({lesson:true,language,profile:schoolMode(),question}),signal:AbortSignal.timeout(18000)});
     if(!res.ok)throw Error(res.status);
     const data=await res.json(),lines=data.scenes?.map(v=>v.narration_female)||data.steps;
     if(!Array.isArray(lines)||!lines.length||!lines.every(v=>typeof v==='string'&&v.trim()&&v.length<=400))throw Error();
     if(data.provider&&data.provider!=='gemini')throw Error();
     block.ai={language,lines:lines.slice(0,3),scenes:data.scenes,generated:true};ai.textContent='Gemini · Ready'
    }catch{delete block.ai;ai.textContent='Local lesson · Retry Gemini'}
    finally{ai.disabled=false}
    if(row.isConnected&&language===lang&&!$('player').open)play(block)
   }
  })
 }
 return buttons
}
function studentText(blocks){
 return blocks.filter(b=>b.type!=='teacher_note').map(b=>(b.marker?b.marker+(b.marker==='•'?' ':'. '):'')+b.text).join('\n\n')
}
window.documentLesson={pdfRows,scanRows,parse,show,plan,draw,studentText};
})();
