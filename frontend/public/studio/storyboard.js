// A paused CSS timeline is sampled by the player's clock, including during captureStream.
window.storyboard=(()=>{
const css=`
@keyframes reveal{from{opacity:.15;transform:scale(.55)}60%,to{opacity:1;transform:scale(1)}}
@keyframes draw{from{stroke-dashoffset:1}80%,to{stroke-dashoffset:0}}
@keyframes slide{from{transform:translateX(-110px)}to{transform:translateX(70px)}}
@keyframes drop{from{transform:translateY(-74px)}to{transform:translateY(54px)}}
@keyframes pulse{50%{transform:scale(1.17);opacity:.65}}
@keyframes shift{from{fill:#2666ce}to{fill:#df4259}}
.reveal,.pulse,.draw,.slide,.shift,.drop{transform-box:fill-box;transform-origin:center;animation:reveal 1s ease-out both paused;animation-delay:var(--seek)}
.draw{animation-name:draw;stroke-dasharray:1}.slide{animation-name:slide}.drop{animation-name:drop}
.shift{animation-name:shift}.pulse{animation-name:pulse}`;
const svg=art=>`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="300" viewBox="0 0 640 300"><style>${css}</style>${art}</svg>`;
function sanitize(raw){
 if(typeof raw!=='string'||raw.length>10000||/<[!?]/.test(raw))throw Error('Invalid SVG markup');
 const root=new DOMParser().parseFromString(raw,'image/svg+xml').documentElement;
 if(root.localName!=='svg'||root.getAttribute('viewBox')!=='0 0 640 300')throw Error('SVG parse error');
 function shapes(node,depth){
  if(depth>10)throw Error('SVG nesting limit');
  return Array.from(node.children,n=>{
   const name=n.localName;
   if(!/^(g|path|rect|circle|ellipse|line|polygon|polyline)$/.test(name))return '';
   const attrs=Array.from(n.attributes).filter(a=>/^(x|y|width|height|x1|x2|y1|y2|cx|cy|r|rx|ry|d|points|transform|fill|stroke|stroke-width|stroke-linecap|stroke-linejoin|opacity|class)$/.test(a.name)&&/^[a-zA-Z0-9.,# +()%-]+$/.test(a.value)&&!/url/i.test(a.value));
   return '<'+name+attrs.map(a=>' '+a.name+'="'+a.value+'"').join('')+(name==='path'?' pathLength="1"':'')+'>'+(name==='g'?shapes(n,depth+1):'')+'</'+name+'>'
  }).join('')
 }
 const art=shapes(root,0);
 if(!/<(circle|path|rect|ellipse|polygon|line|polyline) /.test(art))throw Error('Empty SVG');
 return svg('<g class="reveal">'+art+'</g>')
}
const topicMap={reaction:'chemical reactions',indicator:'litmus',acid:'litmus',reveal:'litmus',ph:'pH scale',water:'water cycle',growth:'germination',chain:'food chain',digestion:'digestion',plant:'plant parts',lines:'line geometry',line_geometry_3d:'line geometry',power:'powers',number:'numbers',fraction:'fractions',space:'planetary motion',circuit:'electric circuit',yoga:'yoga',pose_blocks_3d:'yoga'};
function concept(f){
 const s=f.block?.text||f.source||'';
 if(f.diagram==='magnesium'||/magnesium|MgO/i.test(s))return 'magnesium burning';
 if(/rust/i.test(s)||f.kind==='reaction'&&f.diagram==='reaction')return 'rusting iron';
 if(/gravity|velocity|motion|force/i.test(s))return 'motion';
 return topicMap[f.kind]||'story'
}
function type(topic){
 if(/litmus|rust|magnesium|chemical|pH/.test(topic))return 'chemistry_reaction';
 if(/water|plant|germination|food|digestion/.test(topic))return 'biology_process';
 if(/motion|circuit/.test(topic))return 'physics_motion';
 return /powers|numbers|fractions|geometry/.test(topic)?'math_visual':'story_scene'
}
const ink='#194769',blue='#2b91d4',leaf='#079476',amber='#ffba39',coral='#eb664c';
const path=(d,fill,cls='',stroke='none',w=8)=>`<path d="${d}" fill="${fill}" class="${cls}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>`;
const dot=(x,y,r,c,k='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" class="${k}"/>`;
const rect=(x,y,w,h,c,k='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${c}" class="${k}"/>`;
const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
const drop=x=>path(`M${x} 90 q-39 50 0 52 q39 -2 0 -52`,blue,'drop');
function art(topic,i){
 const stage=type(topic),arrow=path('M120 246 H510 l-22 -18 M510 246 l-22 18','none','draw',ink);
 let a='';
 if(topic==='rusting iron'){
  a=path('M97 134 H480 L556 163 L480 192 H97Z','#7998ae','reveal')+rect(83,100,36,126,ink)+rect(133,144,332,9,'#bfdde8','reveal');
  if(i>0&&i<3)a+=drop(200+i*72)+drop(338+i*65);
  a+=repeat(i<2?0:3+i*6,j=>dot(146+j*16,169+11*Math.sin(j*7),6+i*2,j%2?'#b44626':'#ef893c','reveal'))
 }else if(topic==='magnesium burning'){
  a=path('M130 214 H510 Q485 280 320 270 Q155 280 130 214',ink)+rect(119,200,402,20,'#85adbf');
  if(i<3)a+=path('M85 60 L268 141 L355 128','none','draw','#708498',18);
  if(i===1||i===2)a+=dot(353,121,85,amber,'pulse')+path('M352 13 L373 79 L444 44 L397 112 L462 155 L384 145 L359 205 L325 149 L254 177 L302 119 L272 52 L331 80Z','white','reveal');
  if(i>1)a+=repeat(i===2?9:32,j=>dot(225+j*6,195-38*Math.sin(j/10)+j%3*6,11,'white','reveal'))
 }else if(stage==='chemistry_reaction'){
  a=repeat(3,j=>{
   const x=120+j*164;
   return path(`M${x} 64 v138 a39 39 0 0 0 78 0 V64`,'white','',ink)+rect(x+6,132,66,87,[coral,leaf,blue][j])+rect(x+28,20,22,158,j===2?blue:'#afcce2',j===0?'shift':j===i%3?'drop':'reveal')+dot(x+13,175-i*13,8,'white','pulse')
  })
 }else if(topic==='water cycle'){
  a=dot(115,87,49,amber,'pulse')+path('M40 236 Q165 195 320 232 T600 218 V275 H40Z',blue)+path('M142 201 Q186 72 324 67 l-25 -18','none','draw',leaf);
  a+=repeat(3,j=>dot(355+j*60,80-j%2*28,47,'white','reveal'))+repeat(i+1,j=>drop(340+j*53))
 }else if(topic==='food chain'||topic==='digestion'){
  const food=topic==='food chain';
  a=path('M192 148 H265 l-15 -15 M265 148 l-15 15 M373 148 H443 l-15 -15 M443 148 l-15 15','none','draw',ink);
  if(food){
   a+=path('M95 206 L56 113 L103 163 L114 70 L131 167 L165 117 L147 206Z',leaf);
   if(i)a+='<g class="reveal">'+rect(281,54,22,90,'white')+rect(327,54,22,90,'white')+dot(315,158,46,'white')+dot(333,148,6,ink)+dot(352,169,7,coral)+'</g>';
   if(i>1)a+=path('M454 84 L495 111 H522 L567 84 L552 166 L509 211 L464 164Z',coral,'reveal')+dot(489,145,6,ink)+dot(531,145,6,ink)+dot(509,188,9,ink)
  }else{
   a+=path('M49 146 Q111 104 170 146 Q111 226 49 146Z',coral)+path('M310 70 V137 Q379 87 354 183 Q332 215 278 192 Q304 182 286 76Z','#f29474','reveal');
   a+=path('M466 95 H536 q24 0 0 22 H476 q-24 0 0 22 H536 q24 0 0 22 H476 q-24 0 0 22 H536','none','draw',coral,14)
  }
  a+=dot(111+Math.min(i,2)*201,240,11,amber,'pulse')
 }else if(topic==='electric circuit'){
  a=path('M140 216 V80 H500 V216 H140','none','draw',ink,10)+rect(238,190,160,54,blue);
  a+=rect(380,190,26,54,amber)+dot(320,80,54,i>1?amber:'white','pulse')+path('M296 116 L305 69 L320 89 L335 69 L345 116','none','draw',ink)
 }else if(stage==='biology_process'){
  a=rect(112,232,416,34,'#935d40')+dot(320,224,23,amber)+path('M320 228 Q296 158 320 38','none','draw',leaf,12);
  a+=repeat(i+1,j=>path(`M312 ${190-j*40} q${j%2?98:-98} 20 ${j%2?130:-130} -50 q${j%2?-87:87} -30 ${j%2?-130:130} 50`,j%2?leaf:'#6fbb39','reveal'))+drop(452)
 }else if(stage==='physics_motion'){
  const x=175+i*55;
  a=arrow+'<g class="slide">'+rect(x,127,147,56,coral)+rect(x+21,82,82,55,amber)+dot(x+33,189,24,ink)+dot(x+116,189,24,ink)+'</g>'
 }else if(topic==='line geometry'){
  a=path(['M110 150 H530','M320 30 V270','M105 252 L535 48','M80 142 Q210 -66 320 148 T560 144'][i%4],'none','draw',leaf,17)
 }else if(stage==='math_visual'){
  a=repeat(8,j=>rect(85+j%4*122,35+Math.floor(j/4)*110,108,98,j<=i?blue:'white',j<=i?'reveal':''))+path('M82 261 H557','none','draw',ink)
 }else{
  const x=206+i*63;
  a=path('M35 237 Q186 188 317 229 T610 218 V282 H35Z','#70c9a3')+path('M105 237 Q318 210 537 251','none','draw','white');
  a+=path(`M${x-35} 228 l35 -68 35 68 M${x-54} ${120-i*19} L${x} 129 l62 -39`,'none','',ink,15)+rect(x-26,100,52,78,coral)+dot(x,71,34,'#b86339')+dot(x+12,68,5,ink)+path('M419 66 l119 -42 -36 66 -20 -21 -30 10Z',blue,'slide')
 }
 return svg(a)
}

function local(plan,topic){
 const f=plan.frames[0], labels=f.labels||[];
 const scripts={
  'rusting iron':tr('Start with an iron nail.|Water touches the iron.|Air and water react with iron.|Brown rust covers the nail.','लोहे की कील देखो।|पानी लोहे को छूता है।|हवा और पानी लोहे से मिलते हैं।|कील पर भूरी जंग लगती है।','ಕಬ್ಬಿಣದ ಮೊಳೆಯನ್ನು ನೋಡಿ.|ನೀರು ಕಬ್ಬಿಣವನ್ನು ತಾಗುತ್ತದೆ.|ಗಾಳಿ ಮತ್ತು ನೀರು ಕಬ್ಬಿಣದೊಂದಿಗೆ ಬೆರೆಯುತ್ತವೆ.|ಮೊಳೆಗೆ ಕಂದು ತುಕ್ಕು ಹಿಡಿಯುತ್ತದೆ.','இரும்பு ஆணியைப் பார்.|நீர் இரும்பைத் தொடுகிறது.|காற்றும் நீரும் இரும்புடன் வினைபுரிகின்றன.|ஆணியில் பழுப்பு துரு படிகிறது.'),
  'magnesium burning':tr('The magnesium ribbon is silver.|Magnesium burns with a bright white light.|Magnesium combines with oxygen.|White magnesium oxide powder remains.','मैग्नीशियम की पट्टी चमकीली है।|यह तेज सफेद रोशनी के साथ जलती है।|मैग्नीशियम ऑक्सीजन से मिलता है।|सफेद मैग्नीशियम ऑक्साइड बचता है।','ಮೆಗ್ನೀಸಿಯಂ ಪಟ್ಟಿಯು ಬೆಳ್ಳಗಿದೆ.|ಅದು ಪ್ರಕಾಶಮಾನವಾಗಿ ಉರಿಯುತ್ತದೆ.|ಮೆಗ್ನೀಸಿಯಂ ಆಮ್ಲಜನಕದೊಂದಿಗೆ ಸೇರುತ್ತದೆ.|ಬಿಳಿ ಮೆಗ್ನೀಸಿಯಂ ಆಕ್ಸೈಡ್ ಉಳಿಯುತ್ತದೆ.','மெக்னீசியம் நாடா வெள்ளி நிறம்.|அது பிரகாசமாக எரிகிறது.|மெக்னீசியம் ஆக்சிஜனுடன் சேர்கிறது.|வெள்ளை மெக்னீசியம் ஆக்சைடு எஞ்சுகிறது.')
 };
 const lines=scripts[topic]?.split('|')||plan.frames.slice(0,6).map(v=>v.text);
 for(let i=0;lines.length<4;i++)lines.push(labels[i%labels.length]||lines[i]);
 return {title:plan.heading,scene_type:type(topic),beats:lines.map((caption,i)=>{
  const words=caption.replace(/[.,।?!]/g,'').split(/\s+/);
  return {caption,highlight_label:words.sort((a,b)=>b.length-a.length)[0],duration_ms:Math.max(3800,caption.length*83),sound_cue:'none',svg_markup:art(topic,i)}
 })}
}
async function generate(plan,topic){
 const status=await window.schoolStatus12;
 if(status?.primary!=='gemini')throw Error(status?.primary==='restricted'?'Gemini access restricted':status?'Gemini key missing or disabled':'Static/offline build · Gemini backend unavailable');
 const {pageIndex,activeBlockId}=plan;
 let docHash=plan.docHash;
 if(plan.catalogTopic){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(plan.catalogTopic));
  docHash=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
  topic=plan.catalogTopic
 }else if(plan.preset)topic=plan.preset;
 if(!docHash)throw Error('Missing document identifier');
 const response=await fetch('/api/school-help',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(50000),
  body:JSON.stringify({lesson:true,storyboard:true,language:lang,profile:schoolMode(),question:topic,docHash,pageIndex,activeBlockId})});
 const data=await response.json().catch(()=>null);
 if(!response.ok)throw Error('HTTP '+response.status+' · '+(data?.detail?.error?.message||data?.error?.message||JSON.stringify(data?.detail)||response.statusText));
 if(data?.provider!=='gemini'||!Array.isArray(data.beats)||data.beats.length<4||data.beats.length>6||typeof data.title!=='string'||!['chemistry_reaction','biology_process','physics_motion','math_visual','story_scene'].includes(data.scene_type))throw Error('Storyboard JSON parse error');
 for(const b of data.beats){
  if(!Number.isInteger(b.duration_ms)||b.duration_ms<2500||b.duration_ms>12000||![b.caption,b.highlight_label,b.sound_cue].every(x=>typeof x==='string'&&x.trim()))throw Error('Invalid storyboard beat');
  b.svg_markup=sanitize(b.svg_markup)
 }
 return data
}
let request=0;
async function play(plan,open){
 const seq=++request,language=lang,mode=schoolMode(),trigger=document.activeElement;
 const first=plan.frames[plan.start||0];
 if(!first)return;
 const group=first.block?plan.frames.filter(f=>f.block===first.block):plan.frames;
 const topic=concept(first);
 let board,reason='';
 const pending=trigger?.tagName==='BUTTON'?trigger:null,old=pending?.textContent;
 if(pending){pending.disabled=true;pending.textContent=old+' …'}
 const preset=first.topic?first.topic+(first.lines?.length?' using '+first.lines.join(', ')+' lines':''):null;
 try{board=await generate({...plan,preset,activeBlockId:first.block?.id??plan.activeBlockId},topic)}
 catch(e){
  reason=e.name==='TimeoutError'?'Gemini timeout (50s)':e.message;
  console.warn('Source: Fallback · '+reason);
  if(!first.block||!first.block.marker)board=local({...plan,frames:group},topic)
 }finally{if(pending){pending.disabled=false;pending.textContent=old}}
 if(seq!==request||lang!==language||mode!==schoolMode()||trigger&&!trigger.isConnected)return;
 // Activities retain their original item boundaries and pose/line interactions.
 const preview=(f,j)=>{
  const fallback={...f,reason:reason||'Local preview · select this block for Gemini'};
  if(['pose_blocks_3d','line_geometry_3d','ph','acid','plant','power'].includes(f.kind))return fallback;
  return {...fallback,svg_markup:art(concept(f),j%4),highlight_label:f.text.split(/\s+/).sort((a,b)=>b.length-a.length)[0]}
 };
 if(!board)return open({...plan,frames:plan.frames.map(preview)});
 const frames=board.beats.map((b,i)=>({...first,...b,text:b.caption,heading:board.title,kind:board.scene_type,step:i,labels:[],provider:reason?'Fallback':'Gemini',reason}));
 if(!first.block)return open({...plan,model:false,heading:board.title,start:0,frames});
 const start=plan.frames.indexOf(group[0]);
 const sequence=plan.frames.map(preview);
 sequence.splice(start,group.length,...frames);
 open({...plan,frames:sequence,start,onFrame:i=>plan.onFrame?.(i<start?i:i<start+frames.length?start:i-frames.length+group.length)})
}
// The image is a static sample of the SVG's keyframes. Never let a late decode paint over a newer beat.
function painter(ctx,canvas){
 let serial=0,lastImage,previous,active;
 return (frame,t,txt)=>{
  if(active!==frame){previous=lastImage;active=frame;lastImage=null}
  const id=++serial,fade=previous?Math.min(1,.12+t*6):1;
  const image=new Image();
  const background=ctx.fillStyle;
  function paint(){
   ctx.save();ctx.beginPath();ctx.rect(0,56,960,295);ctx.clip();ctx.fillStyle=background;ctx.fillRect(0,56,960,295);
   if(previous&&fade<1){ctx.globalAlpha=1-fade;ctx.drawImage(previous,160,53,640,300)}
   if(lastImage){
    const scale=.94+.06*fade+.03*t;
    ctx.globalAlpha=fade;ctx.drawImage(lastImage,480-320*scale,202-150*scale,640*scale,300*scale)
   }
   ctx.restore();
   ctx.save();ctx.fillStyle='#075f63';ctx.beginPath();ctx.roundRect(20,66,212,43,20);ctx.fill();
   txt(frame.highlight_label,126,95,22,'white',193);ctx.restore()
  }
  image.onload=()=>{
   if(active!==frame||serial!==id&&lastImage)return;
   lastImage=image;paint()
  };
  image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(frame.svg_markup.replace('<svg ','<svg style="--seek:-'+Math.round(t*1000)+'ms" '));
  canvas.dataset.topic=frame.heading;
  paint()
 }
}
return {play,painter,sanitize}
})();
