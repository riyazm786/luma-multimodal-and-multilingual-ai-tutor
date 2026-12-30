// App commands, separate from ISL letters. All distances use the apparent palm size.
function palm(h){
 const size=Math.hypot(h[9].x-h[0].x,h[9].y-h[0].y);
 const open=size>.025&&[8,12,16,20].every(j=>h[j].y<h[j-2].y-.15*size);
 const spread=open&&Math.abs(h[8].x-h[20].x)>.95*size&&Math.abs(h[4].x-h[8].x)>.48*size;
 return {open,spread,size}
}
function symbol(hands){
 if(hands.length===1)return palm(hands[0]).spread?'Space':null;
 if(hands.length!==2)return null;
 const [a,b]=hands,[left,right]=hands.map(palm),scale=(left.size+right.size)/2;
 const wrists=a[0].x-b[0].x,tips=a[9].x-b[9].x;
 if(scale>.025&&wrists*tips<0&&Math.abs(tips)>.35*scale&&Math.abs(wrists)>.15*scale&&Math.abs(a[0].y-b[0].y)<scale)return 'Undo';
 return left.open&&right.open&&Math.abs(tips)>1.8*scale&&Math.abs(a[9].y-b[9].y)<scale?'Ask':null
}
export function symbols(){
 let candidate=null,start=0,last=0,count=0,locked=false,away=null,release=0;
 return (hands,t,allowSpace=true)=>{
  if(!hands.length){
   away??=t;candidate=null;
   if(t-away>=350)locked=false;
   return {block:false}
  }
  away=null;
  if(locked||t<release)return {block:true,progress:1};
  let action=symbol(hands);
  if(action==='Space'&&!allowSpace)action=null;
  if(!action){
   const block=candidate!==null;
   candidate=null;return {block}
  }
  if(action!==candidate||t-last>400){start=t;count=0;candidate=action}
  last=t;count++;
  const progress=Math.min(1,(t-start)/({Space:600,Undo:800,Ask:1500}[action]));
  if(progress===1&&count>=4){locked=true;release=t+650}
  return {action,progress,block:true,emit:locked}
 }
}
export function raised(hands){
 return hands.filter(h=>[0,5,9,13,17].reduce((s,i)=>s+h[i].y,0)/5<.83)
}
