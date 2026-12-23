// Optional session-only adult narration. A reload drops every clip.
const recordings=new Map();
let liveTake=null,clipAudio=null;
const clipKey=()=>[lang,id,n,$('easy').checked].join('-');
const info=t=>$('recordStatus').textContent=t;
function recordingUI(){
 const has=recordings.has(clipKey());
 $('narratorLabel').textContent=lessons[id].l[lang][0]+' · '+locale()+' · '+(n+1)+' / 3';
 $('recordLine').textContent=$('sentence').textContent;
 $('recordStart').textContent=liveTake?'Finish recording':has?'Record again':'Record this step';
 $('listenTake').disabled=$('deleteTake').disabled=!has||!!liveTake;
 if(!liveTake)info(has?'This clip will play for the current caption.':'Use an adult’s voice with their permission. Audio stays in this tab until you delete it or refresh.')
}
function stopAudio(){
 if(!clipAudio)return;
 clipAudio.onended=clipAudio.onerror=null;clipAudio.pause();clipAudio=null
}
window.stopAudio=stopAudio;
window.localClip=(text,after,fail)=>{
 const src=recordings.get(clipKey());
 if(!src||page!=='learn'||text!==$('sentence').textContent)return false;
 stopAudio();const a=clipAudio=new Audio(src);a.playbackRate=$('slow').checked?.83:1;
 a.onended=()=>{if(a===clipAudio){clipAudio=null;after()}};
 const error=()=>{if(a===clipAudio){clipAudio=null;fail()}};
 a.onerror=error;a.play().catch(error);return true
};
function endTake(save){
 const take=liveTake;if(!take)return;
 liveTake=null;take.keep=save;clearTimeout(take.timer);
 if(take.recorder?.state==='recording')take.recorder.stop();
 take.stream?.getTracks().forEach(t=>t.stop());recordingUI()
}
$('recordStart').onclick=async()=>{
 if(liveTake)return endTake(true);
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return info('Microphone recording is unavailable here.');
 pause();let take=liveTake={key:clipKey(),chunks:[]};recordingUI();info('Requesting microphone access…');
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
  if(take!==liveTake){stream.getTracks().forEach(t=>t.stop());return}
  take.stream=stream;
  let r=take.recorder=new MediaRecorder(stream);
  r.ondataavailable=e=>{if(e.data.size)take.chunks.push(e.data)};
  r.onstop=()=>{
   if(!take.keep||!take.chunks.length)return;
   if(recordings.has(take.key))URL.revokeObjectURL(recordings.get(take.key));
   recordings.set(take.key,URL.createObjectURL(new Blob(take.chunks,{type:r.mimeType})));recordingUI()
  };
  r.onerror=()=>{endTake(false); info('Recording failed. Check your microphone.')};
  r.start();take.timer=setTimeout(()=>endTake(true),25000);
  info('Recording now. Read the caption, then select Finish recording. Maximum 25 seconds.')
 }catch{endTake(false);info('Microphone unavailable. Check permission and try again.')}
};
$('listenTake').onclick=()=>{pause();window.localClip($('sentence').textContent,()=>{},()=>info('Could not play the clip.'))};
$('deleteTake').onclick=()=>{pause();URL.revokeObjectURL(recordings.get(clipKey()));recordings.delete(clipKey());recordingUI()};
$('access').onclick=()=>{pause();$('recordSection').hidden=page!=='learn';recordingUI();$('settings').showModal()};
$('settings').addEventListener('close',()=>{endTake(false);stopAudio()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){endTake(false);pause()}});
window.addEventListener('pagehide',()=>endTake(false))

