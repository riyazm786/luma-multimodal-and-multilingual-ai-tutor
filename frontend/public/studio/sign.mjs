import {classify,features} from './pose.mjs';
import {alphabet,wordsList,keys,poses,groups,token,match,latch,distance,oneWord} from './sign-engine.mjs';
window.writeLetter=k=>enter(k);
const draft=$('signed'),quick=['I','am','happy','Space'],bank=new Map();
let pool=null,gate=latch(),history=[],recording=null,personal=false;
let locked7=false,absent7=null;
function showDraft(){ $('draft7').textContent=draft.value.replace(/ $/,' ␣')||'Your question will appear here' }
window.liveSign=(word,progress=0)=>{ $('seen7').textContent=word||'Ready';$('hold7').value=progress;showDraft() };
function enter(k){
 if(k==='Ask')return $('askSign').click();
 if(k==='Undo')draft.value=history.pop()??draft.value.slice(0,-1);
 else {history.push(draft.value);if(history.length>90)history.shift();draft.value=token(draft.value,k)}
 window.liveSign(k+' ✓',1);draft.scrollTop=draft.scrollHeight;
 $('signReply').replaceChildren();$('signReply').seq=($('signReply').seq||0)+1;
 $('hint').textContent=k+' added. Lower your hand.';
}
draft.oninput=()=>{history=[];showDraft()};
function keyButton(el,title,fn,small){
 const b=document.createElement('button');b.textContent=title;
 if(small){const s=document.createElement('small');s.textContent=small;b.append(s)}
 b.onclick=fn;$(el).append(b)
}
for(const k of [...keys,'hello','goodbye','thank you','sorry','yes','no','food','school','teacher','understand','repeat','explain']){
 if(!['Space','Undo','Ask','I'].includes(k)||k==='I'&&$('alphabet').childElementCount===8)keyButton(alphabet.includes(k)&&k!=='I'?'alphabet':'vocab',k,()=>enter(k));
 if(k==='I'&&$('alphabet').childElementCount===8)keyButton('alphabet',k,()=>enter(k));
 if(!Array.from($('target').options).some(x=>x.value===k))$('target').add(new Option(k,k))
}
$('space').onclick=()=>enter('Space');$('erase').onclick=()=>enter('Undo');
$('reset').onclick=()=>{history.push(draft.value);draft.value='';window.liveSign('');$('signReply').replaceChildren();$('signReply').seq=($('signReply').seq||0)+1};
$('askSign').onclick=()=>respond('signed','signReply');
function choose(i){
 if(!pool)return enter(quick[i]);
 let subset=groups(pool)[i];
 if(!subset?.length)return;
 if(subset.length===1){enter(subset[0]);pool=keys}else pool=subset;
 draw()
}
function draw(){
 window.groupSpelling=!!pool||personal;
 $('switch').textContent=pool?'Quick words':'Spell A–Z';
 $('how').textContent=pool?'Show the pose for the group you want, then narrow it down. Use three fingers to restart the selection.':'Try Index, Two fingers, Fist for “I am happy”. Raise index, middle and ring fingers together to spell.';
 $('poseKeys').replaceChildren();
 (pool?groups(pool):quick.map(x=>[x])).forEach((a,i)=>{
   if(a.length)keyButton('poseKeys',a.length>4?a[0]+' … '+a.at(-1):a.join(' · '),()=>choose(i),poses[i])
 });
 if(!pool)for(const [word,shape] of [['good','Thumb up'],['bad','Thumb down'],['sleep','Little finger'],['sad','Index + little finger']])keyButton('poseKeys',word,()=>enter(word),shape);
 if(pool&&pool!==keys)keyButton('poseKeys','Start over',()=>{pool=keys;draw()},'Three fingers')
}
$('switch').onclick=()=>{pool=pool?null:keys;draw()};draw();
const message=t=>$('training').textContent=t;
$('teach').onclick=()=>{
 if(!window.camOn)return message('Start your camera first.');
 recording={key:$('target').value,until:performance.now()+2500,samples:[]};
 message('Hold one steady pose now…');$('teach').disabled=true
};
$('forget').onclick=()=>{bank.clear();personal=false;recording=null;$('teach').disabled=false;$('trained').textContent='';message('Examples cleared.');sync()};
const toggle=document.createElement('button');toggle.className='outline';toggle.onclick=()=>{personal=!personal;pool=null;draw();sync()};$('switch').after(toggle);
function sync(){
 window.groupSpelling=!!pool||personal;
 toggle.hidden=!bank.size;toggle.textContent=personal?'Use shortcuts':'Use my poses';
 $('switch').hidden=personal;$('poseKeys').hidden=personal;
 if(personal)$('how').textContent='Your own poses are active. Hold a saved pose, then lower your hand. Saved here for this session only.';
}
sync();
window.resetSign=()=>{lastSamples=[];locked7=latched=false;absent7=outSince=null;alphaGate=latch();window.liveSign('');recording=null;$('teach').disabled=false;gate=latch();$('held').style.width='0%';message('')};
window.signFrame=(lm,t)=>{
 if(recording){
   let rec=recording;
   if(lm&&rec.until-t<1450)rec.samples.push(features(lm).flat());
   if(t<rec.until)return;
   recording=null;$('teach').disabled=false;
   const rows=rec.samples,mean=rows[0]?.map((_,i)=>rows.reduce((s,r)=>s+r[i],0)/rows.length);
   if(rows.length<4||rows.some(r=>distance(r,mean)>.11))return message('Could not see a steady pose. Try again.');
   if([...bank].some(([k,v])=>k!==rec.key&&distance(v,mean)<.17))return message('Too similar to another pose. Choose a distinct shape.');
   bank.set(rec.key,mean);message('Saved. Lower your hand, then try your shortcut.');$('trained').textContent='Saved poses · '+[...bank.keys()].join(', ');
   personal=true;pool=null;draw();sync();gate=latch();gate('block',t-850);gate('block',t);return
 }
 if(!lm){gate(null,t);absent7??=t;if(t-absent7>=320){locked7=false;gate=latch();window.liveSign('Ready for the next sign');$('camStatus').textContent='Hand lowered'}return}
 absent7=null;if(locked7){$('camStatus').textContent='Added once. Lower your hand.';return}
 const pose=classify(lm),custom=personal?match(lm,bank):null;
 const three=pose==='Other'&&lm&&[8,12,16].every(i=>lm[i].y<lm[i-2].y)&&lm[20].y>lm[18].y;
 let index=['Index finger','Two fingers','Fist','Open palm'].indexOf(pose);
 const direct=!personal&&!pool?oneWord(lm,pose):null;
 let label=personal?custom:direct?direct:three?'restart':index>=0?poses[index]:null;
 let state=gate(label,t);
 const word=personal?custom:direct||(!pool&&index>=0?quick[index]:label);
 window.liveSign(word||'Adjust your hand',state.progress);$('camStatus').textContent=word?'Hold steady, then lower your hand':'Keep your entire hand in the frame';
 $('held').style.width=(label?state.progress*100:0)+'%';
 const hint=state.locked?'Lower your hand to continue':label?'Hold · '+label:lm?'Try a clearer pose':'Ready for your next sign';
 if($('hint').textContent!==hint)$('hint').textContent=hint;
 if(state.emit&&label){locked7=true;
  if(personal)enter(custom);else if(direct)enter(direct);else if(three){pool=keys;draw()}else choose(index)
 }
};

import {predict} from './alpha.mjs';
let lastSamples=[],net,alphaGate=latch(),latched=false,outSince=0;
window.useLetters=false;
function selectLetters(enabled){
 window.useLetters=enabled;window.resetSign();
 $('quickPanel').hidden=enabled;$('betaHelp').hidden=!enabled;
 $('alphaMode').setAttribute('aria-pressed',String(enabled));$('shortcutMode').setAttribute('aria-pressed',String(!enabled));
 $('teach').disabled=enabled;
 alphaGate=latch();latched=false;outSince=0;
 personal=false;pool=null;draw();sync();
 if(enabled){
  const guide=$('betaHelp');guide.innerHTML='<h2>A–Z camera</h2><p>Show one letter at a time. Hold the pose still. Lower both hands after a letter. Use the symbol gestures below the camera for Space, Undo and Ask. This experimental classifier can make mistakes.</p><div id="refThumbs"></div><div id="liveHint" role="status"></div>';
  for(let c of alphabet){
   let b=document.createElement('button');b.innerHTML='<img src="./letters/'+c+'.jpg" alt="">'+c;b.onclick=()=>enter(c);$('refThumbs').append(b)
  }
  if(!net){$('liveHint').textContent='Loading the letter model…';fetch('./letter-model.json').then(r=>r.json()).then(m=>{net=m;$('liveHint').textContent='Ready for a letter.'}).catch(()=>$('liveHint').textContent='Model unavailable. Use the letter buttons.')}
 }
}
$('alphaMode').onclick=()=>selectLetters(true);$('shortcutMode').onclick=()=>selectLetters(false);
window.letterFrame=(hands,t,w,h)=>{
 if(!net||!window.useLetters)return;
 if(!hands.length){
  lastSamples=[];alphaGate(null,t);
  outSince||=t;if(t-outSince>350){latched=false;alphaGate=latch();window.liveSign("Ready for the next sign")}
  $('prediction').textContent='No hands';$('camStatus').textContent='Show a letter to begin.';return
 }
 outSince=0;
 const prediction=predict(net,hands,w,h);
 lastSamples=lastSamples.filter(sample=>t-sample.t<450).slice(-4);
 lastSamples.push({...prediction,t});
 const agree=lastSamples.filter(sample=>sample.label===prediction.label);
 const label=agree.length>=Math.ceil(lastSamples.length*.7)?prediction.label:null;
 const score=agree.reduce((sum,item)=>sum+item.score,0)/agree.length;
 $('prediction').textContent=label?'Letter · '+label+' · model score '+Math.round(score*100)+'%':'Uncertain · adjust pose';
 const status=alphaGate(label,t);
 if(!latched)window.liveSign(label||'Adjust the pose',status.progress);
 if(!latched&&status.emit){latched=true;enter(label)}
 $('camStatus').textContent=latched?'Lower both hands to reset':label?'Hold '+label+' · '+Math.floor(100*status.progress)+'%':'Try more light or adjust your hand angle';
 $('liveHint').textContent=$('camStatus').textContent
};
