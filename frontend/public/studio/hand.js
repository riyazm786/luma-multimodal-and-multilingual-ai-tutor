import {commands,labels,classify,features,tally} from './pose.mjs';
import {symbols,raised} from './gesture.mjs?v=2';
let commandGesture=symbols();
const video=$('cam').querySelector('video'),canvas=$('cam').querySelector('canvas'),pen=canvas.getContext('2d');
let stream,model,boot,last,fired=false,since=0,release=0,rows=[],generation=0,session=Date.now().toString(36);
$('commands').innerHTML=Object.entries(commands).map(([k,v])=>'<span><b>'+k+'</b><br>'+v+'</span>').join('');
$('truth').innerHTML=labels.map(l=>'<option>'+l+'</option>').join('');
const status=t=>$('camStatus').textContent=t;
window.symbolFrame=(hands,t)=>{
 const g=commandGesture(hands,t,!window.groupSpelling);
 for(const item of document.querySelectorAll('#symbolStrip [data-symbol]')){
  item.classList.toggle('activeSymbol',item.dataset.symbol===g.action)
 }
 if(!g.block)return false;
 const label=g.action?.toUpperCase()||'Lower hands';
 $('prediction').textContent=label;
 status(g.emit||!g.action?'Lower both hands to reset':'Hold '+label);
 if(g.emit){
  if(g.action==='Ask'&&!$('signed').value.trim()){status('Add a question first.');return true}
  window.writeLetter(g.action)
 }
 window.liveSign?.(label+(g.emit?' ✓':''),g.progress);
 return true
};
function onFrame(result){
 if(!stream||$('settings').open||$('player').open)return;
 const t=performance.now(),lm=result.multiHandLandmarks?.[0],pose=classify(lm);
 pen.clearRect(0,0,640,480);
 for(const lm of result.multiHandLandmarks||[]){
 pen.lineWidth=4;pen.strokeStyle='#44ffd1';
 for(let path of [[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[0,17]]){
 pen.beginPath();path.forEach(i=>pen.lineTo(lm[i].x*640,lm[i].y*480));pen.stroke()
 }
 pen.fillStyle='#ffe270';for(let p of lm){pen.beginPath();pen.arc(p.x*640,p.y*480,5,0,Math.PI*2);pen.fill()}
 }
 if(!last||last.pose!==pose||t-last.t>500)since=t;
 last={t,pose,lm};$('prediction').textContent=pose;
 if(page==='sign'&&window.motionFrame?.(result.multiHandLandmarks||[],t,video.videoWidth,video.videoHeight))return;
 if(page==='sign'){
 const hands=raised(result.multiHandLandmarks||[]);
 if(window.symbolFrame(hands,t))return;
 if(window.useLetters)window.letterFrame(hands,t,video.videoWidth,video.videoHeight);
 else window.signFrame?.(hands[0],t);
 return
 }
 if(page==='learn'){
 if(!lm){if(!release)release=t;if(t-release>340)fired=false}else release=0;
 if(!fired&&commands[pose]&&t-since>=800){window.command(pose);fired=true}
 status(fired?'Lower hand to reset':(commands[pose]?'Hold for '+commands[pose]:'Show a hand pose'))
 }else {since=t;fired=false;status(lm?'Tracking 21 hand landmarks':'Place your hand inside the frame')}
}
function stopCam(){
 commandGesture=symbols();window.cancelMotion?.();window.resetSign?.();generation++;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;window.camOn=false;
 pen.clearRect(0,0,640,480);last=null;fired=false;release=0;
 $('prediction').textContent='No prediction';$('cameraGuide').textContent='Camera is off';$('camera').textContent='Start camera';
 $(page==='sign'?'signDock':'dock').append($('cam'));status('');
}
window.stopCam=stopCam;
function init(){
 if(!boot)boot=new Promise((yes,no)=>{const script=document.createElement('script');script.src='./hands/hands.js';script.onload=yes;script.onerror=()=>{boot=null;no(Error())};document.head.append(script)});
 return boot
}
$('camera').onclick=async()=>{
 if(window.camOn)return stopCam();
 let gen=++generation;window.camOn=true;
 $('camera').textContent='Stop camera';$('cameraGuide').textContent='Waiting for camera permission…';
 try{
 const webcam=await navigator.mediaDevices.getUserMedia({audio:false,video:{width:{ideal:640},height:{ideal:480},facingMode:'user'}});
 if(gen!==generation){webcam.getTracks().forEach(t=>t.stop());return}
 stream=webcam;video.srcObject=stream;await video.play();
 $('cameraGuide').textContent='Loading hand tracking…';
 await init();if(gen!==generation)return;
 if(!model){model=new window.Hands({locateFile:file=>new URL('./hands/'+file,location.href).href});model.setOptions({modelComplexity:1,maxNumHands:2,minDetectionConfidence:.45,minTrackingConfidence:.6});model.onResults(onFrame)}
 async function loop(){
 if(gen!==generation)return;
 try{await model.send({image:video});if(gen!==generation)return;$('cameraGuide').textContent='';requestAnimationFrame(loop)}
 catch{if(gen===generation){stopCam();model?.close();model=null;status('Tracking unavailable. Check WebGL and allow model files, then retry.');toast('Hand tracking unavailable. Use the lesson buttons.')}}
 }
 loop()
 }catch(e){if(gen===generation){stopCam();status('Camera unavailable. Use HTTPS or localhost, allow camera access and close any other camera app.');toast('Camera unavailable. Keyboard controls still work.')}}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&window.camOn)stopCam()});
window.addEventListener('pagehide',stopCam);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
$('capture').onclick=async()=>{
 let participant=$('person').value.trim(),expected=$('truth').value,lighting=$('light').value,gen=generation;
 const msg=t=>$('trial').textContent=t;
 if(!/^P[0-9]{2,5}$/.test(participant)||!$('agree').checked)return msg('Use an anonymous code like P01 and confirm consent.');
 if(!stream||!last)return msg('Start the camera and wait for tracking.');
 counting=true;$('capture').disabled=true;const include=$('keep').checked;
 try{
 for(let left=3;left;left--){msg('Hold '+expected+' · '+left);await wait(1000);if(gen!==generation||!$('agree').checked)return msg('Cancelled. No trial saved.')}
 if(!last||performance.now()-last.t>550)return msg('No recent frame. Please retry.');
 let predicted=last.pose;
 rows.push({session,trial:rows.length+1,participant,lighting,expected,predicted,correct:predicted===expected,engine:'mp-hands-lite-rules-v1',landmarks:include&&$('keep').checked?features(last.lm):null});
 msg('Expected '+expected+' · observed '+predicted+'.');results()
 }finally{counting=false;$('capture').disabled=false}
};
function download(ext){
 const keys=Object.keys(rows[0]);let raw=ext==='json'?JSON.stringify(rows,null,2):[keys.join(','),...rows.map(r=>keys.map(k=>'"'+(k==='landmarks'?JSON.stringify(r[k]):r[k])+'"').join(','))].join('\r\n');
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([raw],{type:ext==='json'?'application/json':'text/csv'}));link.download='gesture_trials_'+session+'.'+ext;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
function results(){
 let hits=rows.filter(r=>r.correct).length;
 $('results').innerHTML='<h2>Trial results</h2><div class="metrics"><div><strong>'+rows.length+'</strong>Trials</div><div><strong>'+(rows.length?Math.round(100*hits/rows.length)+'%':'—')+'</strong>Label agreement</div></div>'+tally(rows).filter(r=>r.n).map(r=>'<div class="row">'+r.expected+'<span>'+r.hits+' / '+r.n+' correct</span></div>').join('')+'<p class="foot">Agreement uses your intended label. Include incorrect poses and missed detections.</p><button class="outline" id="csv">Export CSV</button><button class="outline" id="json">Export JSON</button><button id="wipe">Clear trials</button>';
 for(let ext of ['csv','json']){$(ext).onclick=()=>download(ext);$(ext).disabled=!rows.length}
 $('wipe').disabled=!rows.length;$('wipe').onclick=()=>{if(!counting&&confirm('Clear all unsaved trials?')){rows=[];session=Date.now().toString(36);results();$('trial').textContent=''}}
}
results()

