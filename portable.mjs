// Optional single-thread inference. No user text is passed to a remote API.
let model;
self.onmessage=async ({data})=>{
 try{
 if(data.load){
 const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.3/dist/transformers.min.js');
 env.allowLocalModels=false;
 env.backends.onnx.wasm.numThreads=1;
 model=await pipeline('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',{device:'wasm',dtype:'q4',progress_callback:p=>{
 if(p.status==='progress')postMessage({progress:Math.floor(p.progress),name:p.file})
 }});
 postMessage({ready:true});return
 }
 const messages=[{role:'system',content:'Answer educational questions in '+data.language+'. Use three clear, brief sentences. Give an example. '+data.style+' Use age-appropriate language. Avoid personal, medical, dangerous or investment advice. Say when unsure.'},{role:'user',content:data.q}];
 const result=await model(messages,{max_new_tokens:145,do_sample:false});
 const answer=result[0].generated_text.at(-1).content;
 if(!answer?.trim())throw Error();
 postMessage({id:data.id,answer})
 }catch{postMessage({id:data.id,error:true})}
}
