// A deliberate two-palm gesture is separate from the letter classifier.
export function spacing(){
 let start=null,joined=null,held=false,empty=null;
 return (hands,t)=>{
 const result=(block=false,space=false,reset=false)=>({block,space,reset});
 if(!hands.length){
  start=joined=null;empty??=t;
  if(t-empty>=320){held=false;return result(false,false,true)}
  return result(held)
 }
 empty=null;
 if(held)return result(true);
 const palms=hands.length===2&&hands.every(h=>[8,12,16,20].every(j=>h[j].y<h[j-2].y-.012));
 if(!palms){start=joined=null;return result()}
 let [a,b]=hands.map(h=>h[9]).sort((a,b)=>a.x-b.x);
 const span=b.x-a.x;
 // Adapt to the apparent hand size, with bounds for partial detections.
 const size=hands.reduce((sum,h)=>sum+Math.hypot(h[9].x-h[0].x,.75*(h[9].y-h[0].y)),0)/2;
 const scale=size?Math.max(.7,Math.min(1.35,size/.14)):1;
 if(Math.abs(a.y-b.y)>.19*scale){start=joined=null;return result()}
 if(joined){
  if(t-joined.t>2200){start=joined=null;return result()}
  if(span>.38*joined.scale&&joined.a-a.x>.065*joined.scale&&b.x-joined.b>.065*joined.scale){held=true;joined=null;return result(true,true)}
  return result(true)
 }
 if(span<.24*scale){start??=t;if(t-start>=210)joined={a:a.x,b:b.x,t,scale};return result(true)}
 start=null;return result()
 }
}
export function raised(hands){
 return hands.filter(h=>[0,5,9,13,17].reduce((s,i)=>s+h[i].y,0)/5<.83)
}
