export function predict(model,hands,w,h){
 if(!hands?.length)return {label:null,score:0};
 const all=[1,-1].map(mirror=>{
 const p=hands.slice(0,2).map(hand=>hand.map(a=>[mirror*w*a.x,h*a.y])).sort((a,b)=>a[0][0]-b[0][0]);
 const avg=arr=>arr.reduce((a,b)=>a+b,0)/arr.length;
 const origin=[0,1].map(i=>avg(p.map(a=>a[0][i])));
 const length=a=>Math.max(1e-6,Math.hypot(a[0][0]-a[9][0],a[0][1]-a[9][1]));
 const scale=avg(p.map(length)),clamp=x=>Math.max(-3,Math.min(3,x));
 let x=new Array(85).fill(0);
 p.forEach((a,k)=>a.forEach((point,j)=>point.forEach((v,i)=>x[k*42+j*2+i]=clamp(j?(v-a[0][i])/length(a):(v-origin[i])/scale))));
 x[84]=p.length-1;
 for(const [j,l] of model.layers.entries()){
 let out=l.b.slice();
 for(let u=0;u<x.length;u++)for(let v=0;v<out.length;v++)out[v]+=x[u]*l.w[u][v];
 x=j<model.layers.length-1?out.map(n=>Math.max(0,n)):out
 }
 const mx=Math.max(...x),ex=x.map(n=>Math.exp(n-mx)),sum=ex.reduce((a,b)=>a+b);
 return ex.map(n=>n/sum)
 });
 const probs=all[0].map((n,i)=>(n+all[1][i])/2),score=Math.max(...probs);
 return {label:score>=.72?model.letters[probs.indexOf(score)]:null,score}
}
