import {features} from './pose.mjs';
export const alphabet=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
export const wordsList=['I','am','happy','sad','sleep','good','bad','what','why','how','is','are','the','you','feel','help','please','water','cycle','photosynthesis','magnets','fractions','solar','system','?','Space','Undo','Ask'];
export const keys=[...alphabet,...wordsList];
export const poses=['Index','Two fingers','Fist','Open palm'];
export function groups(pool){
 let width=pool.length>16?16:pool.length>4?4:1;
 return poses.map((_,i)=>pool.slice(i*width,i*width+width));
}
export function token(text,key){
 if(key==='Space')return text.length&&!text.endsWith(' ')?text+' ':text;
 if(key==='?')return text.trimEnd()+'?';
 const word=key.length>1||key==='I'&&(!text||text.endsWith(' '));
 return (text+(word&&text&&!text.endsWith(' ')?' ':'')+key).slice(0,1500)
}
export const distance=(a,b)=>Math.sqrt(a.reduce((sum,x,i)=>sum+(x-b[i])**2,0)/a.length);
export function match(landmarks,bank){
 if(!landmarks||!bank.size)return null;
 const v=features(landmarks).flat();
 const ranks=[...bank].map(([key,example])=>[key,distance(v,example)]).sort((a,b)=>a[1]-b[1]);
 return ranks[0][1]<.125 && (!ranks[1]||ranks[1][1]-ranks[0][1]>.035)?ranks[0][0]:null
}
export function latch(){
 let frames=0,prior='',since=0,locked=false,away=null,last=null;
 return (key,t)=>{
   if(last!==null&&t-last>500){prior='';away=null}last=t;
   if(!key){prior='';away??=t;if(t-away>320)locked=false;return {progress:0}}
   away=null;
   if(locked)return {locked:true,progress:1};
   if(prior!==key){prior=key;since=t;frames=0}
   frames++;
   const progress=Math.min(1,(t-since)/850);
   if(progress===1&&frames>=4)locked=true;
   return {progress,emit:locked?key:null}
 }
}
// Optional one-hand word shortcuts. These positions are app conventions.
export function oneWord(lm,pose){
 if(!lm)return null;
 if(pose==='Fist'){
  const dy=(lm[4].y-lm[2].y)*.75, dx=Math.abs(lm[4].x-lm[2].x);
  const scale=Math.max(.001,Math.hypot(lm[9].x-lm[0].x,.75*(lm[9].y-lm[0].y)));
  const ends=[8,12,16,20].map(i=>lm[i].y);
  if(Math.abs(dy)>Math.max(.60*scale,dx*1.6)){
   if(dy<0&&lm[4].y<Math.min(...ends)-.3*scale)return 'good';
   if(dy>0&&lm[4].y>Math.max(...ends)+.3*scale)return 'bad'
  }
 }
 if(pose==='Other'){
  const pattern=[8,12,16,20].map(i=>lm[i].y<lm[i-2].y?'1':'0').join('');
  return {'0001':'sleep','1001':'sad'}[pattern]||null
 }
 return null
}
