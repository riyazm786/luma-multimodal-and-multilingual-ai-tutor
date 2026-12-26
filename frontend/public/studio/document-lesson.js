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
function parse(rows,canvas,page){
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
  const text=row.text.replace(/\s+/g,' ').trim().replace(/\b([A-E])\s+([.)])/g,'$1$2');
  if(!text){blank=true;continue}
  if(/^reprint\s+\d{4}/i.test(text)||(/^\d+$/.test(text)&&(y<.1||y>.92)))continue;
  const gap=blank||y-prev?.y>1.65*Math.max(prev?.h||0,h);
  const tint=shaded(row);
  for(const piece of text.split(/\s+(?=[A-E][.)](?:\s|$|[A-Z])|Teacher(?:['’]s)? [Nn]ote\b|Facilitate the children\b|Facilitator(?:['’]s)? [Nn]ote\b)/)){
   const item=piece.match(/^([A-E])[.)]\s*(.*)$/);
   const last=blocks.at(-1);
   let type;
   if(/^(?:note (?:for|to) (?:the )?teacher|teacher(?:['’]s)? (?:note|tip|guide)|facilitator|facilitate the children|ask (?:the )?(?:children|learners|students)|encourage (?:the )?children)\b/i.test(piece))type='teacher_note';
   else if(item)type='activity_items';
   else if(/^(fig(?:ure)?\.?\s*\d|photo\s*\d|illustration\s*\d)/i.test(piece))type='figure_caption';
   else if(tint&&((last?.type==='teacher_note'&&!gap)||/^(?:Guide|Invite|Help|Tell|Remind) (?:the )?(?:class|students|children|learners)\b/i.test(piece)))type='teacher_note';
   else if(/^(let us (?:do|play|try|learn|discuss)|activity\b|project work|chapter \d|section \d|\d+\.\d+\s+\p{L})/iu.test(piece)||h>median*1.18&&piece.length<95)type='heading';
   else if((tint&&h<=median*1.05&&/\p{L}{3}/u.test(piece))||(last?.type==='teacher_note'&&!gap&&!prev.tint&&h<=prev.h*1.1))type='teacher_note';
   const tail=!item&&last&&((!type&&!gap&&last.type!=='heading'&&last.type!=='teacher_note')||
    (type==='teacher_note'&&last.type===type&&!gap)||(!last.text&&!type));
   if(tail){
    last.text=(last.text+' '+piece).trim();last.bottom=y
   }else blocks.push({type:type||'body_paragraph',marker:item?.[1]||'',text:item?item[2]:piece,page,top:y-h,bottom:y})
  }
  prev={y,h,tint};blank=false
 }
 return blocks.filter(b=>b.text).map((b,id)=>{
  const text=b.text.replace(/^Circle O (?=the )/,'Circle ○ ').replace(/^Tick [ü@] /,'Tick ✓ ').replace(/^Cross @ /,'Cross ✗ ').replace(/^Put a star [^a-z]{1,6} (?=along )/,'Put a star ★ ').replace(/\uf0fb/g,'✗').replace(/\uf0ab/g,'★');
  const source_image_ref={page,id};
  if(Number.isFinite(b.top)&&Number.isFinite(b.bottom)){
   source_image_ref.top=Math.max(0,b.top);source_image_ref.bottom=Math.min(1,b.bottom)
  }
  return {...b,id,text,source_image_ref,narration_bullets:narration(text)}
 })
}
const names={heading:'Heading',activity_items:'Activity',teacher_note:'Teacher note',figure_caption:'Figure',body_paragraph:'Paragraph'};
const directions=['horizontal','vertical','slanting','curved'];
const labels=()=>tr('Horizontal|Vertical|Slanting|Curved','क्षैतिज|खड़ी|तिरछी|घुमावदार','ಅಡ್ಡ|ಲಂಬ|ಓರೆ|ಬಾಗಿದ','கிடைமட்டம்|செங்குத்து|சாய்வு|வளைவு').split('|');
function narration(text){
 const sentences=teachingBeats([text],true);
 return (sentences.length?sentences:[text]).flatMap(sentence=>{
  const words=sentence.split(/\s+/),parts=[];
  while(words.length>13)parts.push(words.splice(0,Math.min(12,Math.ceil(words.length/2))).join(' '));
  return parts.concat(words.join(' '))
 });
}
function scene(block){
 const {text}=block;
 const lines=directions.filter(d=>text.toLowerCase().includes(d));
 const pose=/\b(?:yoga|a+san[ae]s?|poses?)\b/i.test(text);
 const geometry=lines.length||/\b(?:thread|straight lines?|lines? and curves?)\b/i.test(text);
 const compare=/\b(?:compare|versus|vs\.?|difference between|both)\b/i.test(text);
 const preset=pose?'pose_blocks_3d':geometry?'line_geometry_3d':compare?'split_compare_3d':'page_focus';
 const topic=pose?'lines in yoga poses':geometry?'line shapes using thread':compare?'comparing two pictures':null;
 const action=/^circle\b/i.test(text)?'○':/^tick\b/i.test(text)?'✓':/^cross\b/i.test(text)?'✗':/star/i.test(text)?'★':'';
 return {block,source_image_ref:block.source_image_ref,scene_3d_preset:preset,
  narration_bullets:block.narration_bullets||narration(text),topic,action,lines:lines.length?lines:directions}
}
function plan(blocks,start,canvas){
 const frames=[];
 for(const block of blocks){
  if(block.type==='teacher_note'||block.type==='heading')continue;
  const s=scene(block);
  const prefix=block.marker?block.marker+'. ':'';
  const heading=prefix+(block.marker?tr('Activity','गतिविधि','ಚಟುವಟಿಕೆ','செயல்பாடு'):names[block.type])+' · '+block.page;
  if(lang&&s.topic&&s.scene_3d_preset!=='split_compare_3d'){
   const list=s.lines.map(d=>labels()[directions.indexOf(d)]).join(', ');
   const cue={'○':['Circle','गोला लगाएँ','ವೃತ್ತ ಹಾಕಿ','வட்டமிடு'],'✓':['Tick','सही का निशान लगाएँ','ಸರಿ ಗುರುತು ಹಾಕಿ','சரி குறி இடு'],'✗':['Cross','क्रॉस लगाएँ','ಗುಣಾಕಾರ ಚಿಹ್ನೆ ಹಾಕಿ','குறுக்குக் குறி இடு'],'★':['Star','तारा लगाएँ','ನಕ್ಷತ್ರ ಹಾಕಿ','நட்சத்திரம் இடு']}[s.action];
   s.narration_bullets=[(cue?cue[lang]:tr('Find the lines','रेखाएँ खोजें','ಗೆರೆಗಳನ್ನು ಹುಡುಕಿ','கோடுகளைக் கண்டுபிடி'))+' — '+list+'.']
  }
  const bullets=block.ai?.language===lang?[...s.narration_bullets,...block.ai.lines]:s.narration_bullets;
  bullets.forEach((line,step)=>frames.push({...s,narration_bullets:bullets,kind:s.scene_3d_preset,heading,
   text:prefix+line,labels:labels(),step,source:block.text}))
 }
 return {frames,heading:tr('Page','पृष्ठ','ಪುಟ','பக்கம்')+' '+start.page,canvas,start:Math.max(0,frames.findIndex(f=>f.block===start))}
}
function draw(f,t,image,{ctx:c,line,dot,txt,boxy}){
 const {top,bottom}=f.source_image_ref,ink='#143657',blue='#2666cd',green='#087866';
 const fit=Math.min(355/image.width,278/image.height),w=image.width*fit,h=image.height*fit,x=204-w/2;
 c.save();
 c.drawImage(image,x,62,w,h);
 if(Number.isFinite(top)){
  c.strokeStyle='#ef761c';c.lineWidth=3;
  c.strokeRect(x,62+top*h,w,Math.max(8,(bottom-top)*h))
 }
 const u=Math.min(1,t*1.55),progress=1-(1-u)**3;
 if(f.kind==='page_focus'||f.kind==='split_compare_3d'){
  const compare=f.kind==='split_compare_3d';
  if(compare){
   for(let i=0;i<2;i++){
    const scale=Math.min(244/(image.width/2),238/image.height);
    const dx=395+i*273;
    boxy(dx,76,254,255,i===Math.min(1,Math.floor(t*2))?'#ffc956':'#9ac9cb');
    c.drawImage(image,i*image.width/2,0,image.width/2,image.height,dx+5,83,image.width*scale/2,image.height*scale)
   }
  }else{
   const sh=Math.min(image.height,image.width*.48),sy=Math.max(0,Math.min(1-sh/image.height,(top||0)-.11));
   c.drawImage(image,0,sy*image.height,image.width,sh,405,76,522,244);
   if(Number.isFinite(top))boxy(405,76+Math.min(1,(bottom-sy)*image.height/sh)*244,520*progress,4,green)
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
  make(row,'strong',names[type]+(marker?' '+marker+'.':''));
  make(row,type==='heading'?'h4':'span',text);
  if(type==='heading'||type==='teacher_note')continue;
  const btn=make(row,'button',tr('Play','चलाएँ','ಆಡಿಸಿ','இயக்கு')+(marker?' '+marker:''),'outline');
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
     const question='Explain '+s.topic+' using '+s.lines.join(', ')+' lines. Give one visual example in short sentences.';
     const res=await fetch('/api/school-help',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({lesson:true,language,profile:schoolMode(),question}),signal:AbortSignal.timeout(18000)});
     if(!res.ok)throw Error(res.status);
     const data=await res.json(),lines=data.scenes?.map(v=>v.narration_female)||data.steps;
     if(!Array.isArray(lines)||!lines.length||!lines.every(v=>typeof v==='string'&&v.trim()&&v.length<=400))throw Error();
     block.ai={language,lines:lines.slice(0,3)};ai.textContent='Gemini · Ready'
    }catch{delete block.ai;ai.textContent='Local lesson · Retry Gemini'}
    finally{ai.disabled=false}
    if(row.isConnected&&language===lang&&!$('player').open)play(block)
   }
  })
 }
 return buttons
}
function studentText(blocks){
 return blocks.filter(b=>b.type!=='teacher_note').map(b=>(b.marker?b.marker+'. ':'')+b.text).join('\n\n')
}
window.documentLesson={pdfRows,scanRows,parse,show,plan,draw,studentText};
})();
