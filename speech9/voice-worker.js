import init from './espeak-ng.js';
async function setup(){
 const res=await fetch(new URL('voices.bin',import.meta.url));
 if(!res.ok)throw Error('Voice data unavailable');
 const data=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const engine=await init({getPreloadedPackage:()=>data});
 return new engine.eSpeakNGWorker()
}
let ready;
self.onmessage=async({data:{id,text,lang}})=>{
 try{
 const e=await(ready??=setup());e.set_rate(153);
 if(e.set_voice(lang)&&(!lang.endsWith('+f3')||e.set_voice(lang.slice(0,-3))))throw Error('Voice unavailable');
 let parts=[],n=0;
 e.synthesize(text.replace(/[<>\u0000-\u001f]/g,' ').slice(0,600),a=>{if(a?.length){parts.push(a.slice());n+=a.length}return 0});
 if(!n)throw Error('No audio');
 const samples=new Int16Array(n);let i=0;for(const part of parts){samples.set(part,i);i+=part.length}
 self.postMessage({id,samples,rate:e.get_samplerate()},[samples.buffer])
 }catch{self.postMessage({id,error:true})}
}
