// The overlay is a sibling of the canvas. It never enters the recording stream.
window.diagramHotspots=(canvas,frames,pauseBeat)=>{
 const safe=p=>p&&['id','label','explanation','sign_term'].every(k=>typeof p[k]==='string'&&p[k].trim())&&
  [p.x_pct,p.y_pct].every(n=>Number.isFinite(n)&&n>=0&&n<=100);
 const points=new Map();
 for(const frame of frames){
  if(!frame.svg_markup||!Array.isArray(frame.hotspots))continue;
  const items=frame.hotspots.slice(0,8).filter(safe);
  if(items.length)points.set(frame,items)
 }
 if(!points.size)return;
 const photoPositions={
  rusted_nail:{iron:[59,38],rust:[51,56],moisture:[36,72]},
  digestion_tract:{mouth:[37,19],oesophagus:[44,41],stomach:[55,59],intestine:[44,76]}
 };
 const stage=document.createElement('div'),layer=document.createElement('div'),card=document.createElement('div');
 stage.className='diagramStage';layer.className='diagramPoints';card.className='diagramCard';
 layer.lang=card.lang='en';card.hidden=true;card.setAttribute('role','group');
 canvas.before(stage);stage.append(canvas,layer);stage.after(card);
 // Match object-fit: contain even when a short viewport constrains the canvas height.
 function resize(){
  const scale=Math.min(canvas.clientWidth/960,canvas.clientHeight/540);
  layer.style.width=960*scale+'px';layer.style.height=540*scale+'px'
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
 const dialog=canvas.closest('dialog');
 let active,selected,audio,token=0;
 function stopAudio(){
  token++;
  if(audio){audio.stop();audio=null}
  if(card.querySelector('.follow10'))window.halt10?.()
 }
 function close(restore=false){
  stopAudio();card.hidden=true;card.replaceChildren();
  selected?.setAttribute('aria-expanded','false');
  if(restore)selected?.focus({preventScroll:true});
  selected=null
 }
 function cancel(e){if(selected){e.preventDefault();close(true)}}
 dialog?.addEventListener('cancel',cancel);
 function button(host,text,fn){
  const b=document.createElement('button');b.type='button';b.className='outline';b.textContent=text;b.onclick=fn;host.append(b);return b
 }
 function select(dot,p){
  if(selected===dot)return close(true);
  close();pauseBeat();selected=dot;dot.setAttribute('aria-expanded','true');
  card.hidden=false;card.setAttribute('aria-label',p.label);
  const heading=document.createElement('strong'),note=document.createElement('div'),tools=document.createElement('div');
  heading.textContent=p.label;note.textContent=p.explanation;tools.className='links';
  card.append(heading,note,tools);
  const dismiss=button(tools,'Close',()=>close(true));
  button(tools,'Listen',async()=>{
   stopAudio();const id=token;
   try{
    const ctx=lumaAudio(),buffer=await lumaSpeech(p.label+'. '+p.explanation,'en+f3');
    if(id!==token)return;
    audio=ctx.createBufferSource();audio.buffer=buffer;audio.connect(ctx.destination);audio.start()
   }catch{if(id===token)note.textContent=p.explanation+' Audio unavailable.'}
  });
  if(schoolMode()===0)button(tools,'Sign',()=>{
   stopAudio();
   let player=card.querySelector('.follow10');
   if(!player)player=window.follow10(card,p.label,[p.sign_term],p.label);
   player?.querySelector('.control10 button')?.click()
  });
  dismiss.focus({preventScroll:true})
 }
 function update(frame,disabled){
  if(active===frame&&!disabled)return;
  close();active=disabled?null:frame;layer.replaceChildren();
  if(!active)return;
  for(const point of points.get(frame)||[]){
   const dot=button(layer,'',()=>select(dot,point));
   dot.className='diagramDot';dot.title=point.label;dot.setAttribute('aria-label',point.label);
   dot.setAttribute('aria-expanded','false')
  }
 }
 function place(frame,x,y,w,h,photo){
  if(active!==frame)return;
  const positions=photo?photoPositions[frame.photo_key]:null;
  points.get(frame)?.forEach((p,i)=>{
   const pos=positions&&Object.hasOwn(positions,p.id)?positions[p.id]:[p.x_pct,p.y_pct];
   const style=layer.children[i].style;
   style.left=(x+w*pos[0]/100)/9.6+'%';style.top=(y+h*pos[1]/100)/5.4+'%'
  })
 }
 return {update,place,close,destroy(){close();observer.disconnect();dialog?.removeEventListener('cancel',cancel)}}
};
