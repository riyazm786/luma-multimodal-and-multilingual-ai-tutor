export const commands={'Open palm':'Next step','Fist':'Previous step','Two fingers':'Read or stop','Index finger':'Show quiz'};
export const labels=[...Object.keys(commands),'Other','No hand'];
const length=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*.75);
export function classify(lm){
 if(!lm||lm.length!==21)return 'No hand';
 let flags=[5,9,13,17].map(k=>{
   const a=lm[k],b=lm[k+1],c=lm[k+3],w=lm[0];
   const extended=length(c,w)>1.15*length(b,w)&&length(a,c)>.84*(length(a,b)+length(b,c));
   return extended?1:0
 }).join('');
 return ({1111:'Open palm','0000':'Fist',1100:'Two fingers',1000:'Index finger'})[flags]||'Other'
}
export function features(lm){
 if(!lm)return null;
 const scale=Math.max(.00001,length(lm[0],lm[9]));
 return lm.map(p=>['x','y','z'].map(k=>+(((p[k]-lm[0][k])*(k==='y' ? .75:1))/scale).toFixed(5)))
}
export function tally(rows){return labels.map(expected=>({expected,n:rows.filter(r=>r.expected===expected).length,hits:rows.filter(r=>r.expected===expected&&r.predicted===expected).length}))}

