// Exact rational arithmetic and affine expressions. No dynamic code execution.
function gcd(a,b){while(b)[a,b]=[b,a%b];return a<0n?-a:a}
function rat(n,d=1n){
 if(!d)throw Error('zero');
 const g=gcd(n,d)*(d<0n?-1n:1n);
 if(String(n).length+String(d).length>500)throw Error('size');
 return [n/g,d/g]
}
const zero=rat(0n),one=rat(1n),f=x=>x[1]===1n?String(x[0]):x.join('/'),add=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),neg=a=>[-a[0],a[1]],mul=(a,b)=>rat(a[0]*b[0],a[1]*b[1]),div=(a,b)=>rat(a[0]*b[1],a[1]*b[0]);
export function solve(question){
 let s=question.trim().toLowerCase().replace(/^(?:what is|calculate|solve(?: for x)?|evaluate|find the value of)\s*:?\s*/,'').replace(/[?= ]+$/,'').replace(/[×·]/g,'*').replace(/(\d+\s*\/\s*\d+)\s*÷\s*(\d+\s*\/\s*\d+)/g,'($1)÷($2)').replace(/[÷]/g,'/').replace(/[−–]/g,'-').replace(/(\d)\s*x\s*(?=\d)/g,'$1*').replace(/%\s+of\s+/g,'%*');
 if(!/^[\d\s.x+*/^()=%-]+$/.test(s)||!/[0-9=]/.test(s))return null;
 if(s.length>180)throw Error('size');
 const tokens=s.match(/\d+\.?\d*|\.\d+|[^\s]/g);let pos=0,steps=[];
 const peek=()=>tokens[pos];
 function expr(power=0){
  let t=tokens[pos++],v;
  if(t==='('){v=expr();if(tokens[pos++]!==')')throw Error('syntax')}
  else if(t==='-'||t==='+'){v=expr(3);if(t==='-')v=v.map(neg)}
  else if(t==='x')v=[one,zero];
  else if(t&&/^\d|^\.\d/.test(t)){const [p,q='']=t.split('.');v=[zero,rat(BigInt(p+q),10n**BigInt(q.length))]}
  else throw Error('syntax');
  if(peek()==='%'){pos++;v=v.map(x=>div(x,rat(100n)))}
  while(peek()){
    const implied=peek()==='x'||peek()==='(',op=implied?'*':peek(),prec={'+':1,'-':1,'*':2,'/':2,'^':4}[op];
    if(!prec||prec<=power)break;
    if(!implied)pos++;
    let [a,b]=v,[c,d]=expr(op==='^'?3:prec);
    if(op==='+')v=[add(a,c),add(b,d)];
    if(op==='-')v=[add(a,neg(c)),add(b,neg(d))];
    if(op==='*'){if(a[0]&&c[0])throw Error('linear');v=[add(mul(a,d),mul(b,c)),mul(b,d)]}
    if(op==='/'){if(c[0])throw Error('linear');v=[div(a,d),div(b,d)]}
    if(op==='^'){
     if(a[0]||c[0]||d[1]!==1n||d[0]<0n||d[0]>12n||(!b[0]&&!d[0]))throw Error('power');
     v=[zero,rat(b[0]**d[0],b[1]**d[0])]
    }
    if(!a[0]&&!c[0])steps.push([b,d].map(n=>n[1]===1n&&n[0]>=0?f(n):'('+f(n)+')').join(' '+({'*':'×','/':'÷'}[op]||op)+' ')+' = '+f(v[1]))
  }
  return v
 }
 let [a,b]=expr(),result;
 if(peek()==='='){
  pos++;let [c,d]=expr(),k=add(a,neg(c)),z=add(d,neg(b));
  if(!k[0])throw Error(z[0]?'none':'many');
  const root=div(z,k);if(f(add(mul(a,root),b))!==f(add(mul(c,root),d)))throw Error('check');
  result='x = '+f(root);steps.push(f(k)+' × x = '+f(z),result)
 }else{
  if(a[0])throw Error('linear');result=f(b);
  if(!steps.length||!steps.at(-1).endsWith(' = '+result))steps.push(s+' = '+result)
 }
 if(pos!==tokens.length)throw Error('syntax');
 return {result,steps}
}
