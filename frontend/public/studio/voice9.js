(()=>{
let ac,worker,id=0;
const tasks=new Map(),buffers=new Map();
const detect=s=>/[\u0900-\u097f]/.test(s)?'hi':/[\u0c80-\u0cff]/.test(s)?'kn':/[\u0b80-\u0bff]/.test(s)?'ta':'en';
window.lumaAudio=()=>{ac??=new AudioContext();if(ac.state==='suspended')ac.resume();return ac};
window.lumaSpeech=async (text,language=detect(text))=>{
 const cacheKey=language+'|'+text;
 if(buffers.has(cacheKey))return buffers.get(cacheKey);
 const ctx=lumaAudio();
 if(!worker){
 worker=new Worker(new URL('./speech9/voice-worker.js?v=13',document.baseURI),{type:'module'});
 worker.onerror=()=>{for(const finish of [...tasks.values()])finish({error:true});worker.terminate();worker=null};
 worker.onmessage=({data})=>tasks.get(data.id)?.(data)
 }
 return new Promise((resolve,reject)=>{
 const key=++id,timeout=setTimeout(()=>tasks.get(key)?.({error:true}),18000);
 tasks.set(key,({error,samples,rate})=>{
 tasks.delete(key);clearTimeout(timeout);
 if(error)return reject(Error('Voice unavailable'));
 const buf=ctx.createBuffer(1,samples.length,rate),out=buf.getChannelData(0);
 for(let j=0;j<out.length;j++)out[j]=samples[j]/32768;
 if(buffers.size>=32)buffers.delete(buffers.keys().next().value);
 buffers.set(cacheKey,buf);resolve(buf)
 });
 worker.postMessage({id:key,text,lang:language})
 })
};
window.lumaLang=detect;
})();
