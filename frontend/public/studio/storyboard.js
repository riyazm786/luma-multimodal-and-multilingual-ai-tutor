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
function context(plan,first){
 const blocks=plan.blocks||[];
 const clean=s=>String(s||'').normalize('NFC').replace(/(?:^|\n)\s*n\s+/g,' ').replace(/\bC onsider\b/g,'Consider').replace(/\s+/g,' ').trim();
 const page_text=clean(plan.pageText||blocks.filter(b=>b.type!=='teacher_note').map(b=>b.text).join('\n')).slice(0,12000);
 const chapter=plan.chapter||blocks.chapter;
 const chapter_title=clean(chapter?.chapter_title||plan.catalogTopic||blocks.find(b=>b.type==='heading')?.text||plan.heading).slice(0,400);
 const active_block_id=first.block?.id??plan.activeBlockId??0;
 const block_text=clean(first.block?.text||blocks.find(b=>b.id===active_block_id)?.text).slice(0,1600);
 const chapter_index=chapter?.chapter_index??0;
 return {chapter_title,chapter_index,chapter_id:chapter?.chapter_id||plan.docHash||chapter_title,page_number:(plan.pageIndex??0)+1,active_block_id,page_text,block_text}
}
function isCell(q){
 return /\b(?:cells?|mitochondri(?:a|on))\b|कोशिका|ಮೈಟೊಕಾಂಡ್ರಿ|ಜೀವಕೋಶ|மைட்டோகாண்ட்ரி|உயிரணு/iu.test(q)&&!/\b(?:solar|dry|electric|battery|fuel|spreadsheet|prison|phone)\b/i.test(q)
}
function cellLesson(){
 const [title,...lines]=tr(
  'Animal cell|A cell is a tiny unit of life.|The membrane controls what enters and leaves.|The nucleus holds most of the cell’s DNA.|Mitochondria release usable energy from food.',
  'जंतु कोशिका|कोशिका जीवन की छोटी इकाई है।|झिल्ली चीज़ों का आना-जाना नियंत्रित करती है।|केंद्रक में अधिकांश डीएनए होता है।|माइटोकॉन्ड्रिया भोजन से ऊर्जा देते हैं।',
  'ಪ್ರಾಣಿ ಜೀವಕೋಶ|ಜೀವಕೋಶವು ಜೀವದ ಸಣ್ಣ ಘಟಕ.|ಪೊರೆಯು ವಸ್ತುಗಳ ಒಳಹೊರ ಚಲನೆಯನ್ನು ನಿಯಂತ್ರಿಸುತ್ತದೆ.|ಕೇಂದ್ರಕದಲ್ಲಿ ಹೆಚ್ಚಿನ ಡಿಎನ್ಎ ಇದೆ.|ಮೈಟೊಕಾಂಡ್ರಿಯ ಆಹಾರದಿಂದ ಶಕ್ತಿ ನೀಡುತ್ತದೆ.',
  'விலங்கு உயிரணு|உயிரணு உயிரின் சிறிய அலகு.|சவ்வு பொருட்களின் வருகையையும் வெளியேற்றத்தையும் கட்டுப்படுத்துகிறது.|உட்கருவில் பெரும்பாலான டிஎன்ஏ உள்ளது.|மைட்டோகாண்ட்ரியா உணவிலிருந்து ஆற்றலை வழங்குகிறது.'
 ).split('|');
 const labels=tr('Cell|Membrane|Nucleus|Mitochondria','कोशिका|झिल्ली|केंद्रक|माइटोकॉन्ड्रिया','ಜೀವಕೋಶ|ಪೊರೆ|ಕೇಂದ್ರಕ|ಮೈಟೊಕಾಂಡ್ರಿಯ','உயிரணு|சவ்வு|உட்கரு|மைட்டோகாண்ட்ரியா').split('|');
 return {title,lines,labels}
}
function cellArt(i){
 const boundary='M140 160 C120 54 232 15 353 33 C489 45 548 128 478 220 C422 296 159 283 140 160Z';
 const organelle=(x,y)=>'<g transform="translate('+x+' '+y+') rotate(-22)">'+
  path('M-40 0 Q-38 -30 4 -20 Q45 -17 40 5 Q35 28 -5 19 Q-43 18 -40 0Z','#ffac69','',coral,4)+
  path('M-30 1 L-19 -10 L-10 10 L0 -9 L9 10 L18 -8 L29 3','none','draw','#ae402c',4)+'</g>';
 let body=path(boundary,'#b5eee6','',leaf,9)+path('M179 157 Q178 69 287 61 M318 239 Q428 255 469 180','none','draw','white',6);
 body+=repeat(15,j=>dot(320+139*Math.cos(j*2.4),151+77*Math.sin(j*2.4),4,'#458fa0'));
 body+=dot(284,144,62,'#7863b6',i===2?'pulse':'')+dot(284,144,51,'#bfacf3')+dot(298,135,21,'#594191','pulse');
 body+=organelle(394,94)+organelle(381,207)+organelle(202,195);
 if(i===1)body+=path(boundary,'none','draw','#08629d',11)+path('M556 156 H469 l18 -12 M469 156 l18 12','none','draw',ink,5);
 if(i===2)body+=path('M176 52 L249 120','none','draw',ink,5)+dot(249,120,7,ink);
 if(i===3)body+=repeat(3,j=>path('M437 57 l-14 22 h14 l-8 22 26 -29 h-14 l11 -15Z',amber,'pulse',ink,2).replace('<path ','<path transform="translate('+j*29+' '+j*5+')" '));
 const zoom=[1,1.04,1.21,1.13][i];
 return '<g transform="translate(320 150) scale('+zoom+') translate(-320 -150)"><g class="reveal">'+body+'</g></g>'
}
// The clicked row is the entire teaching scope. Never borrow a neighbouring example.
function paragraphTopic(text){
 if(/\b(?:milk|curds?|curdl\w*|yogh?urt)\b|दूध|दही|ಹಾಲು|ಮೊಸರು|பால்|தயிர்/i.test(text))return 'milk_curdling';
 if(/\b(?:grapes?|ferment\w*)\b|अंगूर|ದ್ರಾಕ್ಷಿ|திராட்சை/i.test(text))return 'grape_fermentation';
 if(/\b(?:digest\w*|stomach|intestines?)\b|पाचन|ಜೀರ್ಣ|செரிமான/i.test(text))return 'digestion';
 if(/\brust(?:s|ed|ing)?\b|iron (?:nail|tawa|pan|griddle)|जंग|ತುಕ್ಕು|துரு/i.test(text))return 'rusting iron';
 if(/\bcook\w*|heat\w* (?:the )?food|पकाया|ಅಡುಗೆ|சமை/i.test(text))return 'cooking_heat';
 if(/magnesium|\bMgO\b/i.test(text))return 'magnesium burning';
 if(/balanc\w* .*equation|reactants?|chemical equation/i.test(text))return 'chemical equations';
 if(/test tube|beaker|precipitate|sulphate|sulfate/i.test(text))return 'chemical lab';
 if(isCell(text))return 'cell_structure';
 if(/\bcircuits?\b/i.test(text))return 'electric circuit';
 if(/gravity|velocity|motion|force/i.test(text))return 'motion';
 const topic=topicMap[routeConcept(text,'')];
 return topic==='chemical reactions'?'':topic||''
}
function resolve(c,f){
 const title=c.chapter_title,body=c.block_text+' '+c.page_text;
 const chemistry=/chemical reactions?|chemical equations?|रासायनिक अभिक्रिया|ರಾಸಾಯನಿಕ ಕ್ರಿಯೆ|வேதிவினை/i;
 const life=/life processes|जैव प्रक्रम|ಜೀವ ಕ್ರಿಯೆ|உயிர் செயல்கள்/i;
 if(!life.test(title)&&!chemistry.test(title)&&/electric(?:al|ity)? (?:circuits?|current)|\bcircuits?\b/i.test(title+' '+body))return 'electric circuit';
 if(isCell(title)||!chemistry.test(title)&&isCell(c.block_text||body))return 'cell_structure';
 if(life.test(title)||!chemistry.test(title+' '+body)&&life.test(body)){
  return /photosynth|chlorophyll|autotroph/i.test(c.block_text||body)?'plant parts':'digestion'
 }
 if(chemistry.test(title+' '+body)||/magnesium|\bMgO\b|rusting/i.test(body)){
  // Prefer the selected passage. On a page with several activities, use the first one.
  const specific=s=>{
   const hit=s.match(/balanc|reactants?|products?|chemical equation is|magnesium|MgO|rust|sour|iron tawa|milk|test tube|beaker|precipitate|sulphate|sulfate|laboratory/i)?.[0]||'';
   if(!hit)return '';
   if(/milk|sour/i.test(hit))return 'milk_curdling';
   if(/rust|iron tawa/i.test(hit))return 'rusting iron';
   if(/magnesium|MgO/i.test(hit))return 'magnesium burning';
   return /balanc|reactants?|products?|chemical equation is/i.test(hit)?'chemical equations':'chemical lab'
  };
  return specific(c.block_text)||specific(c.page_text)||'chemical equations'
 }
 return concept(f)
}
function concept(f){
 const s=f.block?.text||f.source||'';
 if(f.diagram==='magnesium'||/magnesium|MgO/i.test(s))return 'magnesium burning';
 if(/rust/i.test(s))return 'rusting iron';
 if(/gravity|velocity|motion|force/i.test(s))return 'motion';
 return topicMap[f.kind]||'story'
}
function type(topic){
 if(topic==='cell_structure')return topic;
 if(/milk_curdling|grape_fermentation|cooking_heat|litmus|rust|magnesium|chemical|pH/.test(topic))return 'chemistry_reaction';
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
 if(topic==='cell_structure')return cellArt(i);
 const stage=type(topic),arrow=path('M120 246 H510 l-22 -18 M510 246 l-22 18','none','draw',ink);
 let a='';
 if(topic==='milk_curdling'){
  a=path('M160 105 Q171 258 320 258 Q469 258 480 105Z',blue,'reveal')+
   path('M175 118 Q320 84 465 118 Q446 226 320 234 Q194 226 175 118Z',i<2?'#fff':'#ffe499','',ink,4);
  if(i===1)a+=drop(320);
  if(i>=2)a+=repeat(i===2?6:13,j=>dot(224+j%5*47+Math.floor(j/5)*16,132+Math.floor(j/5)*34,15+j%4,'white','reveal'));
 }else if(topic==='grape_fermentation'){
  a=path('M150 80 Q145 38 206 39 Q201 82 150 80',leaf,'reveal')+
   repeat(10,j=>dot(99+j%3*42+(j===9?42:0),98+Math.floor(j/3)*40,22,'#7547ab','reveal'))+
   path('M242 155 H343 l-16 -15 M343 155 l-16 15','none','draw',ink)+
   path('M405 65 V106 Q370 119 370 148 V245 H514 V148 Q514 119 479 106 V65','none','',ink);
  if(i)a+=rect(378,156,128,81,'#ad3974','reveal')+repeat(i*4,j=>dot(411+j*37%66,207-j*41%151,5+j%4,'#ed9fcb','slide'));
 }else if(topic==='cooking_heat'){
  a=rect(156,233,333,20,ink)+path('M186 117 V168 Q186 209 226 209 H414 Q454 209 454 168 V117Z',blue,'reveal')+
   rect(143,122,354,16,ink)+repeat(7,j=>dot(206+j*38,115-j%2*16,17,j%2?leaf:coral,'reveal'));
  if(i)a+=repeat(6,j=>path('M'+(211+j*42)+' 232 q-13 -8 0 -23 q17 15 0 23',amber,'reveal'));
  if(i>1)a+=repeat(i,j=>path('M'+(265+j*56)+' 76 q-24 -19 0 -36','none','draw','#5594a6',6));
 }else if(topic==='rusting iron'){
  a=path('M97 134 H480 L556 163 L480 192 H97Z','#7998ae','reveal')+rect(83,100,36,126,ink)+rect(133,144,332,9,'#bfdde8','reveal');
  if(i>0&&i<3)a+=drop(200+i*72)+drop(338+i*65);
  a+=repeat(i<2?0:3+i*6,j=>dot(146+j*16,169+11*Math.sin(j*7),6+i*2,j%2?'#b44626':'#ef893c','reveal'))
 }else if(topic==='magnesium burning'){
  a=path('M130 214 H510 Q485 280 320 270 Q155 280 130 214',ink)+rect(119,200,402,20,'#85adbf');
  if(i<3)a+=path('M85 60 L268 141 L355 128','none','draw','#708498',18);
  if(i===1||i===2)a+=dot(353,121,85,amber,'pulse')+path('M352 13 L373 79 L444 44 L397 112 L462 155 L384 145 L359 205 L325 149 L254 177 L302 119 L272 52 L331 80Z','white','reveal');
  if(i>1)a+=repeat(i===2?9:32,j=>dot(225+j*6,195-38*Math.sin(j/10)+j%3*6,11,'white','reveal'))
 }else if(topic==='chemical equations'){
  // Two hydrogen molecules and one oxygen molecule become two water molecules.
  const h=(x,y)=>dot(x,y,19,blue,'reveal'),o=(x,y)=>dot(x,y,26,coral,'pulse');
  if(i<3)a+=repeat(2,j=>h(72,94+j*100)+h(111,94+j*100));
  if(i===1||i===2)a+=rect(153,140,40,8,ink)+rect(169,124,8,40,ink)+o(237,144)+o(288,144);
  if(i>=2)a+=path('M332 144 H427 l-24 -18 M427 144 l-24 18','none','draw',ink);
  if(i>=2)a+=repeat(2,j=>o(518,82+j*106)+h(486,110+j*106)+h(550,110+j*106))
 }else if(topic==='chemical lab'){
  a=path('M206 55 V247 H434 V55','white','',ink)+rect(212,160-i*12,216,80+i*12,i<2?'#8cd5ed':'#8bd5ad','reveal');
  if(i===1)a+=drop(316);
  if(i>1)a+=repeat(6*i,j=>dot(235+(j*49)%176,175+(j*31)%52,5,'white','pulse'));
  if(i===3)a+=rect(212,224,216,16,'#f4ca73','reveal')
 }else if(topic==='digestion'){
  const tube=(d,w)=>path(d,'none','draw',coral,w);
  if(!i)a=path('M160 126 Q320 20 480 126 Q320 319 160 126Z',coral,'reveal')+path('M192 124 Q320 154 448 124 Q320 236 192 124',ink)+dot(319,133,23,amber,'pulse');
  if(i===1)a=tube('M319 32 V249',48)+dot(319,131,15,amber,'drop');
  if(i===2)a=path('M251 20 H301 V103 C460 -5 465 249 321 225 Q213 199 201 271 L164 261 Q178 189 251 169Z','#ed8d77','reveal',ink)+tube('M286 166 Q346 215 389 137',12)+dot(325,141,19,amber,'pulse');
  if(i===3)a=tube('M222 40 H425 q44 0 0 44 H214 q-44 0 0 44 H425 q44 0 0 44 H214 q-44 0 0 44 H425',28)+repeat(6,j=>dot(212+39*j,243,8,amber,'pulse'))
 }else if(stage==='chemistry_reaction'){
  a=repeat(3,j=>{
   const x=120+j*164;
   return path(`M${x} 64 v138 a39 39 0 0 0 78 0 V64`,'white','',ink)+rect(x+6,132,66,87,[coral,leaf,blue][j])+rect(x+28,20,22,158,j===2?blue:'#afcce2',j===0?'shift':j===i%3?'drop':'reveal')+dot(x+13,175-i*13,8,'white','pulse')
  })
 }else if(topic==='water cycle'){
  a=dot(115,87,49,amber,'pulse')+path('M40 236 Q165 195 320 232 T600 218 V275 H40Z',blue)+path('M142 201 Q186 72 324 67 l-25 -18','none','draw',leaf);
  a+=repeat(3,j=>dot(355+j*60,80-j%2*28,47,'white','reveal'))+repeat(i+1,j=>drop(340+j*53))
 }else if(topic==='food chain'){
  a=path('M192 148 H265 l-15 -15 M265 148 l-15 15 M373 148 H443 l-15 -15 M443 148 l-15 15','none','draw',ink);
  {
   a+=path('M95 206 L56 113 L103 163 L114 70 L131 167 L165 117 L147 206Z',leaf);
   if(i)a+='<g class="reveal">'+rect(281,54,22,90,'white')+rect(327,54,22,90,'white')+dot(315,158,46,'white')+dot(333,148,6,ink)+dot(352,169,7,coral)+'</g>';
   if(i>1)a+=path('M454 84 L495 111 H522 L567 84 L552 166 L509 211 L464 164Z',coral,'reveal')+dot(489,145,6,ink)+dot(531,145,6,ink)+dot(509,188,9,ink)
  }
  a+=dot(111+Math.min(i,2)*201,240,11,amber,'pulse')
 }else if(topic==='electric circuit'){
  a=path('M140 216 V80 H500 V216 H140','none','draw',ink,10)+rect(238,190,160,54,blue);
  a+=rect(380,190,26,54,amber)+dot(320,80,54,i>1?amber:'white','pulse')+path('M296 116 L305 69 L320 89 L335 69 L345 116','none','draw',ink)
 }else if(stage==='biology_process'){
  a=rect(112,232,416,34,'#935d40')+dot(320,224,23,amber)+path('M320 228 Q296 158 320 38','none','draw',leaf,12);
  a+=repeat(i+1,j=>path(`M312 ${190-j*40} q${j%2?98:-98} 20 ${j%2?130:-130} -50 q${j%2?-87:87} -30 ${j%2?-130:130} 50`,j%2?leaf:'#6fbb39','reveal'))+drop(452)
 }else if(topic==='timeline'){
  a=path('M62 181 H581 l-19 -17 M581 181 l-19 17','none','draw',ink);
  a+=repeat(4,j=>dot(100+j*138,181,14,j<=i?leaf:'white','reveal'));
  a+=repeat(i+1,j=>path('M'+(100+j*138)+' 168 v-95 l62 21 -62 22',j===i?coral:amber,'reveal',ink,4))
 }else if(topic==='planetary motion'){
  a=dot(320,150,53,amber,'pulse')+path('M90 150 a230 104 0 1 0 460 0 a230 104 0 1 0 -460 0','none','draw',ink,3);
  a+=dot(320+230*Math.cos(i*1.57),150+104*Math.sin(i*1.57),27,blue,'reveal')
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

// Resolve only bundled assets. Model-supplied URLs never become network requests.
function media(beat,topic){
 let key=beat.photo_key;
 if(!key&&beat.photo_url)key=Object.keys(lessonMedia).find(k=>lessonMedia[k].photo_url===beat.photo_url);
 if(!key&&!beat.photo_url){
  key=/curd|milk|दूध|ಹಾಲು|பால்/i.test(beat.caption)?'milk_curdling':
   ({milk_curdling:'milk_curdling','rusting iron':'rusted_nail','magnesium burning':'magnesium_flame',digestion:'digestion_tract'})[topic]
 }
 if(!Object.hasOwn(lessonMedia,key))return {photo_key:null,photo_url:null,photo_caption:null};
 const entry=lessonMedia[key];
 return {photo_key:key,photo_url:entry.photo_url,photo_caption:beat.photo_caption||entry.photo_caption[lang]||entry.photo_caption[0]}
}
// Percentages refer to the SVG viewBox, before the player's zoom and side-by-side layout.
function starterPoints(topic,i){
 const point=(id,label,x_pct,y_pct,explanation,sign_term)=>({id,label,x_pct,y_pct,explanation,sign_term});
 if(topic==='cell_structure'){
  const zoom=[1,1.04,1.21,1.13][i];
  const at=p=>50+(p-50)*zoom;
  return [
   point('membrane','Cell membrane',at(22),at(53),'This thin layer controls what enters and leaves the cell.','membrane'),
   point('nucleus','Nucleus',at(44),at(48),'The nucleus holds most of the instructions for the cell.','nucleus'),
   point('mitochondria','Mitochondria',at(61.5),at(31),'Mitochondria help the cell get energy from food.','mitochondria')
  ]
 }
 if(topic==='rusting iron')return [
  point('iron','Iron nail',16,54,'The nail is made of a metal called iron.','iron'),
  point('rust','Rust layer',41,56,'A rough brown layer forms as iron rusts.','rust'),
  point('moisture','Oxygen and moisture',i===2?54:43,29,'Oxygen in the air and water help iron turn into rust.','water')
 ];
 if(topic==='digestion')return [[
  point('mouth','Mouth',50,46,'Your teeth break food into small pieces.','mouth'),
  point('oesophagus','Food pipe',50,46,'The food pipe pushes food down to your stomach.','food'),
  point('stomach','Stomach',51,49,'Your stomach mixes food with juices that break it down.','stomach'),
  point('intestine','Small intestine',50,50,'Your small intestine takes nutrients from food into your body.','intestine')
 ][i]];
}
function local(plan,topic){
 const f=plan.frames[0], labels=f.labels||[];
 if(topic==='cell_structure'){
  const {title,lines,labels}=cellLesson();
  return {title,scene_type:topic,beats:lines.map((caption,i)=>({caption,highlight_label:labels[i],svg_markup:cellArt(i),hotspots:starterPoints(topic,i),duration_ms:4600,sound_cue:'none'}))}
 }
 const scripts={
  milk_curdling:tr('Milk starts as a liquid.|Bacteria make the milk more acidic.|Milk proteins stick together.|The milk thickens into curd.','दूध तरल है।|जीवाणु दूध को खट्टा करते हैं।|प्रोटीन जुड़ते हैं।|दही जमता है।','ಹಾಲು ದ್ರವವಾಗಿದೆ.|ಬ್ಯಾಕ್ಟೀರಿಯಾ ಹಾಲನ್ನು ಹುಳಿಯಾಗಿಸುತ್ತವೆ.|ಪ್ರೋಟೀನುಗಳು ಸೇರುತ್ತವೆ.|ಮೊಸರು ಗಟ್ಟಿಯಾಗುತ್ತದೆ.','பால் திரவமாக உள்ளது.|பாக்டீரியா பாலைப் புளிக்க வைக்கிறது.|புரதங்கள் இணைகின்றன.|தயிர் கெட்டியாகிறது.'),
  grape_fermentation:tr('Grapes contain sugar.|Yeast feeds on sugar in grape juice.|Yeast releases a gas.|Carbon dioxide makes bubbles as the juice ferments.','अंगूर में शक्कर है।|खमीर शक्कर खाता है।|गैस निकलती है।|रस में बुलबुले बनते हैं।','ದ್ರಾಕ್ಷಿಯಲ್ಲಿ ಸಕ್ಕರೆ ಇದೆ.|ಯೀಸ್ಟ್ ಸಕ್ಕರೆಯನ್ನು ಬಳಸುತ್ತದೆ.|ಅನಿಲ ಹೊರಬರುತ್ತದೆ.|ರಸದಲ್ಲಿ ಗುಳ್ಳೆಗಳು ಮೂಡುತ್ತವೆ.','திராட்சையில் சர்க்கரை உள்ளது.|ஈஸ்ட் சர்க்கரையைப் பயன்படுத்துகிறது.|வாயு வெளியேறுகிறது.|சாற்றில் குமிழ்கள் தோன்றுகின்றன.'),
  cooking_heat:tr('Vegetables go into a pot.|Heat warms the pot.|The vegetables begin to soften.|Cooking changes the food.','सब्ज़ियाँ बर्तन में हैं।|बर्तन गरम होता है।|सब्ज़ियाँ नरम होती हैं।|पकने से भोजन बदलता है।','ತರಕಾರಿಗಳು ಪಾತ್ರೆಯಲ್ಲಿವೆ.|ಪಾತ್ರೆ ಬಿಸಿಯಾಗುತ್ತದೆ.|ತರಕಾರಿಗಳು ಮೃದುವಾಗುತ್ತವೆ.|ಅಡುಗೆಯಿಂದ ಆಹಾರ ಬದಲಾಗುತ್ತದೆ.','காய்கறிகள் பாத்திரத்தில் உள்ளன.|பாத்திரம் சூடாகிறது.|காய்கறிகள் மென்மையாகின்றன.|சமைக்கும்போது உணவு மாறுகிறது.'),
  'chemical equations':tr('Start with two hydrogen molecules.|Add one oxygen molecule.|The arrow shows a chemical change.|Two water molecules form.','हाइड्रोजन के दो अणु देखो।|ऑक्सीजन का एक अणु जोड़ो।|तीर रासायनिक बदलाव दिखाता है।|पानी के दो अणु बनते हैं।','ಎರಡು ಹೈಡ್ರೋಜನ್ ಅಣಿಗಳನ್ನು ನೋಡಿ.|ಒಂದು ಆಮ್ಲಜನಕದ ಅಣು ಸೇರಿಸಿ.|ಬಾಣ ರಾಸಾಯನಿಕ ಬದಲಾವಣೆ ತೋರಿಸುತ್ತದೆ.|ಎರಡು ನೀರಿನ ಅಣುಗಳು ರೂಪುಗೊಳ್ಳುತ್ತವೆ.','இரண்டு ஹைட்ரஜன் மூலக்கூறுகள்.|ஒரு ஆக்சிஜன் மூலக்கூறு சேர்கிறது.|அம்பு வேதி மாற்றத்தைக் காட்டுகிறது.|இரண்டு நீர் மூலக்கூறுகள் உருவாகின்றன.'),
  'chemical lab':tr('Look at the liquid.|A second liquid joins it.|Watch the mixture change.|A solid can settle below.','द्रव देखो।|दूसरा द्रव मिला।|बदलाव देखो।|ठोस नीचे बैठ सकता है।','ದ್ರವ ನೋಡಿ.|ಮತ್ತೊಂದು ದ್ರವ ಸೇರುತ್ತದೆ.|ಬದಲಾವಣೆ ಗಮನಿಸಿ.|ಘನ ಕೆಳಗೆ ಕೂರಬಹುದು.','திரவத்தைப் பார்.|மற்றொரு திரவம் சேர்கிறது.|மாற்றத்தைக் கவனி.|திடப்பொருள் அடியில் படியலாம்.'),
  digestion:tr('Teeth break food into pieces.|The food pipe carries food down.|The stomach mixes food with digestive juices.|The small intestine absorbs nutrients.','दाँत भोजन चबाते हैं।|भोजन नली से नीचे जाता है।|पेट में भोजन पाचक रस से मिलता है।|छोटी आँत पोषक तत्व सोखती है।','ಹಲ್ಲುಗಳು ಆಹಾರವನ್ನು ಜಗಿಯುತ್ತವೆ.|ಆಹಾರ ನಾಳದಿಂದ ಕೆಳಗೆ ಹೋಗುತ್ತದೆ.|ಹೊಟ್ಟೆಯಲ್ಲಿ ಆಹಾರ ಜೀರ್ಣರಸದೊಂದಿಗೆ ಬೆರೆಯುತ್ತದೆ.|ಸಣ್ಣ ಕರುಳು ಪೋಷಕಾಂಶಗಳನ್ನು ಹೀರಿಕೊಳ್ಳುತ್ತದೆ.','பற்கள் உணவை மெல்லும்.|உணவுக்குழாய் உணவைக் கீழே கொண்டு செல்கிறது.|வயிறு உணவைச் செரிமான நீருடன் கலக்கிறது.|சிறுகுடல் சத்துகளை உறிஞ்சுகிறது.'),
  'rusting iron':tr('Start with an iron nail.|Water touches the iron.|Air and water react with iron.|Brown rust covers the nail.','लोहे की कील देखो।|पानी लोहे को छूता है।|हवा और पानी लोहे से मिलते हैं।|कील पर भूरी जंग लगती है।','ಕಬ್ಬಿಣದ ಮೊಳೆಯನ್ನು ನೋಡಿ.|ನೀರು ಕಬ್ಬಿಣವನ್ನು ತಾಗುತ್ತದೆ.|ಗಾಳಿ ಮತ್ತು ನೀರು ಕಬ್ಬಿಣದೊಂದಿಗೆ ಬೆರೆಯುತ್ತವೆ.|ಮೊಳೆಗೆ ಕಂದು ತುಕ್ಕು ಹಿಡಿಯುತ್ತದೆ.','இரும்பு ஆணியைப் பார்.|நீர் இரும்பைத் தொடுகிறது.|காற்றும் நீரும் இரும்புடன் வினைபுரிகின்றன.|ஆணியில் பழுப்பு துரு படிகிறது.'),
  'magnesium burning':tr('The magnesium ribbon is silver.|Magnesium burns with a bright white light.|Magnesium combines with oxygen.|White magnesium oxide powder remains.','मैग्नीशियम की पट्टी चमकीली है।|यह तेज सफेद रोशनी के साथ जलती है।|मैग्नीशियम ऑक्सीजन से मिलता है।|सफेद मैग्नीशियम ऑक्साइड बचता है।','ಮೆಗ್ನೀಸಿಯಂ ಪಟ್ಟಿಯು ಬೆಳ್ಳಗಿದೆ.|ಅದು ಪ್ರಕಾಶಮಾನವಾಗಿ ಉರಿಯುತ್ತದೆ.|ಮೆಗ್ನೀಸಿಯಂ ಆಮ್ಲಜನಕದೊಂದಿಗೆ ಸೇರುತ್ತದೆ.|ಬಿಳಿ ಮೆಗ್ನೀಸಿಯಂ ಆಕ್ಸೈಡ್ ಉಳಿಯುತ್ತದೆ.','மெக்னீசியம் நாடா வெள்ளி நிறம்.|அது பிரகாசமாக எரிகிறது.|மெக்னீசியம் ஆக்சிஜனுடன் சேர்கிறது.|வெள்ளை மெக்னீசியம் ஆக்சைடு எஞ்சுகிறது.')
 };
 const lines=scripts[topic]?.split('|')||(plan.universal?visualLessons.fallbackLines(plan,topic):plan.frames.slice(0,4).map(v=>v.text));
 for(let i=0;lines.length<4;i++)lines.push(labels[i%labels.length]||lines[i]);
 return {title:plan.heading,scene_type:type(topic),beats:lines.map((caption,i)=>{
  const words=caption.replace(/[.,।?!]/g,'').split(/\s+/);
  return {caption,highlight_label:words.sort((a,b)=>b.length-a.length)[0],duration_ms:Math.max(3800,caption.length*83),sound_cue:'none',svg_markup:art(topic,i),hotspots:starterPoints(topic,i)}
 })}
}
async function generate(plan,topic){
 const status=await window.schoolStatus12;
 if(status?.error)throw Error(status.error);
 if(status?.primary!=='gemini')throw Error(!status?'Static/offline build · Gemini backend unavailable':
  status.primary==='restricted'?'Gemini access restricted':status.primary==='local'?'Local provider configured instead of Gemini':'Gemini key missing or disabled');
 const c=plan.context,pageIndex=c.page_number-1,activeBlockId=c.active_block_id;
 let docHash=plan.docHash;
 if(!docHash||plan.paragraph){
  // docHash participates in both server caches. Keep whole-page identity unchanged.
  const identity=plan.paragraph?JSON.stringify(['paragraph-v1',docHash,c.chapter_id,pageIndex,activeBlockId,schoolMode(),plan.paragraph.text]):c.chapter_id;
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(identity));
  docHash=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
 }
 const response=await window.aiFetch('/api/school-help',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(50000),
  body:JSON.stringify({lesson:true,storyboard:true,language:lang,profile:1,question:plan.preset||(plan.chapter?.grade?'Class '+plan.chapter.grade+' '+plan.chapter.subject+' · ':'')+topic,docHash,pageIndex,activeBlockId,...c})});
 const data=await response.json().catch(()=>null);
 if(!response.ok)throw Error('HTTP '+response.status+' · '+(data?.detail?.error?.message||data?.error?.message||JSON.stringify(data?.detail)||response.statusText));
 if(data?.provider!=='gemini'||!Array.isArray(data.beats)||data.beats.length<4||data.beats.length>6||typeof data.title!=='string'||!['chemistry_reaction','biology_process','physics_motion','math_visual','story_scene','cell_structure'].includes(data.scene_type))throw Error('Storyboard JSON parse error');
 if(c.expected_scene&&data.scene_type!==c.expected_scene||c.expected_scene==='chemistry_reaction'&&/stomach|intestine|alimentary canal/i.test([data.title,...data.beats.map(b=>b.caption+' '+b.highlight_label)].join(' ')))throw Error('Gemini topic mismatch: '+data.scene_type+' for '+c.chapter_title);
 if(plan.paragraph&&topic!=='rusting iron'&&/rust(?:ed|ing)?|iron nail|iron tawa/i.test(JSON.stringify(data.beats)))throw Error('Unrelated rust storyboard');
 for(const b of data.beats){
  if(!Number.isInteger(b.duration_ms)||b.duration_ms<2500||b.duration_ms>12000||![b.caption,b.highlight_label,b.sound_cue].every(x=>typeof x==='string'&&x.trim()))throw Error('Invalid storyboard beat');
  b.svg_markup=sanitize(b.svg_markup)
 }
 if(new Set(data.beats.map(b=>b.svg_markup)).size!==data.beats.length)throw Error('Gemini returned duplicate SVG beats');
 return data
}
let request=0;
async function play(plan,open){
 const seq=++request,language=lang,mode=schoolMode(),trigger=document.activeElement;
 const first=plan.frames[plan.start||0];
 if(!first)return;
 const group=first.block?plan.frames.filter(f=>f.block===first.block):plan.frames;
 const c=context(plan,first);
 const paragraph=plan.paragraph;
 const simple=paragraph&&paragraphTopic(paragraph.text);
 const interactive=paragraph&&/^(pose_blocks_3d|line_geometry_3d)$/.test(first.kind);
 if(paragraph){
  c.active_block_id=paragraph.id;
  c.page_text=paragraph.text.slice(0,12000);
  c.block_text=c.page_text.slice(0,1600);
  plan={...plan,focus:paragraph.text};
 }
 let topic=paragraph?simple||(interactive?concept(first):'story'):resolve(c,first);
 const simpleKey=({'rusting iron':'rusting_nail',digestion:'digestion_tract',milk_curdling:'milk_curdling',grape_fermentation:'grape_fermentation',cooking_heat:'cooking_heat'})[topic];
 const direct=paragraph&&simpleKey&&!plan.requestGemini;
 if(plan.universal&&topic==='story'){
  const kind=routeConcept(plan.focus,c.chapter_title);
  topic=topicMap[kind]||(/math/i.test(plan.chapter.subject)?'numbers':/history|social|geography/i.test(plan.chapter.subject)?'timeline':'story')
 }
 c.expected_scene=topic==='story'||topic==='yoga'?'':type(topic);
 const anchored=/cell_structure|chemical |magnesium|rusting|digestion/.test(topic);
 let board,reason='';
 const pending=trigger?.tagName==='BUTTON'?trigger:null,old=pending?.textContent;
 if(pending){pending.disabled=true;pending.textContent=old+' …'}
 const preset=paragraph&&!interactive?'Illustrate only the selected paragraph: '+(simple||'use the passage') : !anchored&&first.topic?first.topic+(first.lines?.length?' using '+first.lines.join(', ')+' lines':''):null;
 try{if(direct){
  board=local({...plan,frames:group},topic);
  reason='Built-in paragraph illustration'
 }else if(plan.curated)board=local(plan,topic);else board=await generate({...plan,preset,context:c},topic)}
 catch(e){
  reason=e.name==='TimeoutError'?'Gemini timeout (50s)':e.message;
  console.warn('Source: Fallback · '+reason);
  if(paragraph&&!interactive){
   if(simple)board=local({...plan,frames:group},topic)
  }else if(anchored||!first.block||!first.block.marker)board=local({...plan,heading:anchored?c.chapter_title:plan.heading,frames:group},topic)
 }finally{if(pending){pending.disabled=false;pending.textContent=old}}
 if(plan.isCurrent&&!plan.isCurrent()||seq!==request||lang!==language||mode!==schoolMode()||pending&&!pending.isConnected)return;
 if(paragraph&&!board&&!simple&&!interactive)return open({...plan,textOnly:paragraph.text});
 if(plan.universal||plan.chapter?.grade||plan.catalogTopic||plan.blocks?.chapter?.grade){
  plan={...plan,scope:plan.curated?'Curated':'Generated for this class',localArt:!!reason||plan.curated};
  if(board)board={...board,beats:board.beats.map(b=>visualLessons.annotate(b,board,plan,topic))}
 }
 // Activities retain their original item boundaries and pose/line interactions.
 const preview=(f,j)=>{
  const fallback={...f,reason:reason||'Local preview · select this block for Gemini'};
  if(['pose_blocks_3d','line_geometry_3d','ph','acid','plant','power'].includes(f.kind))return fallback;
  return {...fallback,svg_markup:art(resolve({...c,block_text:f.block?.text||f.text},f),j%4),highlight_label:f.text.split(/\s+/).sort((a,b)=>b.length-a.length)[0]}
 };
 if(reason&&plan.model&&!anchored&&!plan.universal)return open({...plan,frames:plan.frames.map(f=>({...f,provider:'Fallback',reason}))});
 if(!board)return open({...plan,frames:plan.frames.map(preview)});
 const frames=board.beats.map((b,i)=>({...first,...b,...media(b,topic),text:b.caption,heading:board.title,kind:board.scene_type,paragraphScene:paragraph&&simpleKey,step:i,labels:[],provider:plan.curated?'Curated':reason?'Fallback':'Gemini',reason}));
 if(!first.block||anchored||paragraph&&!interactive)return open({...plan,model:false,heading:board.title,start:0,frames});
 const start=plan.frames.indexOf(group[0]);
 const sequence=plan.frames.map(preview);
 sequence.splice(start,group.length,...frames);
 open({...plan,frames:sequence,start,onFrame:i=>plan.onFrame?.(i<start?i:i<start+frames.length?start:i-frames.length+group.length)})
}
// The image is a static sample of the SVG's keyframes. Never let a late decode paint over a newer beat.
function painter(ctx,canvas,placePoints){
 let serial=0,lastImage,previous,active;
 return (frame,t,txt,mode,photo)=>{
  if(active!==frame){previous=lastImage;active=frame;lastImage=null}
  const id=++serial,fade=previous?Math.min(1,.12+t*6):1;
  const image=new Image();
  const background=ctx.fillStyle;
  function paint(){
   ctx.save();ctx.beginPath();ctx.rect(0,56,960,295);ctx.clip();ctx.fillStyle=background;ctx.fillRect(0,56,960,295);
   const both=photo&&mode==='both';
   if(photo){
    const x=both?210:480,h=247,w=Math.min(both?390:900,h*(photo.naturalWidth||photo.width)/(photo.naturalHeight||photo.height));
    const height=w*(photo.naturalHeight||photo.height)/(photo.naturalWidth||photo.width);
    ctx.drawImage(photo,x-w/2,60+(h-height)/2,w,height);
    if(!both)placePoints?.(frame,x-w/2,60+(h-height)/2,w,height,true);
    txt(!photo.naturalWidth||!frame.photo_caption?frame.heading:frame.photo_caption,x,337,24,'#123b50',both?386:860)
   }
   if(!photo||both){
    if(both){ctx.translate(428,87);ctx.scale(.55,.55)}
    const zoom=.94+.06*fade+.03*t;
    const k=both?.55:1;
    placePoints?.(frame,(both?428:0)+k*(480-320*zoom),(both?87:0)+k*(202-150*zoom),640*k*zoom,300*k*zoom,false);
    if(previous&&fade<1){ctx.globalAlpha=1-fade;ctx.drawImage(previous,160,53,640,300)}
    if(lastImage){
     const scale=zoom;
     ctx.globalAlpha=fade;ctx.drawImage(lastImage,480-320*scale,202-150*scale,640*scale,300*scale)
    }
   }
   ctx.restore();
   if(mode!=='photo'||!photo){
    const x=both?688:126;
    ctx.save();ctx.fillStyle='#075f63';ctx.beginPath();ctx.roundRect(x-106,66,212,43,20);ctx.fill();
    txt(frame.highlight_label,x,95,22,'white',193);ctx.restore()
   }
  }
  if(photo&&mode==="photo"){paint();return}
  image.onload=()=>{
   if(active!==frame||serial!==id)return;
   lastImage=image;paint()
  };
  image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(frame.svg_markup.replace('<svg ','<svg style="--seek:-'+Math.round(t*1000)+'ms" '));
  canvas.dataset.topic=frame.heading;
  paint()
 }
}
return {play,painter,sanitize,isCell,cellLesson}
})();
