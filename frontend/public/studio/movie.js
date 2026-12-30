(()=>{
const add=(p,t,s='',c='')=>{const e=document.createElement(t);e.className=c;e.textContent=s;p.append(e);return e};
const button=(p,s,f,c='outline')=>{const b=add(p,'button',s,c);b.type='button';b.onclick=f;return b};
let stop=()=>{};
window.endMovie=()=>stop();
$('player').addEventListener('close',()=>stop());
window.filmButton=(el,title,lines,key,lesson)=>{
 const provider=el.dataset?.lessonProvider;
 const cell=storyboard.isCell(el.lastQuestion||title);
 if(!lines.length||!window.teachingBeats(lines).length&&!/[0-9].*[+^²³=\/]/.test(lines.join(' ')))return;
 button(el,/[\u0900-\u097f]/.test(title)?'वीडियो देखें':tr('Play animation','एनिमेशन देखें','ಅನಿಮೇಷನ್ ನೋಡಿ','அசைவூட்டம் பார்'),()=> {
  if(cell){
   const data=storyboard.cellLesson();
   return window.playChapterText(data.title,data.lines.join(' '),{chapter_title:'Animal cell structure',chapter_id:'cell_structure',chapter_index:0})
  }
  if(!lesson&&el.lastQuestion&&!cell&&!el.dataset.document&&provider==='gemini')return visualLessons.play({title:el.lastQuestion,text:lines.join(' ')});
  if(!lesson?.catalogTopic)return movie(title,lines,key,lesson,null,provider);
  const plan=planMovie(title,lines,key,lesson);
  storyboard.play({...plan,chapter:lesson.chapter,catalogTopic:lesson.catalogTopic,pageText:lines.join(" "),pageIndex:0,activeBlockId:0},p=>movie(title,lines,key,lesson,null,provider,p))
 },'primary film6')
};
window.playChapterText=(title,text,chapter,pageIndex=0,totalPages=1)=>{
 const plan=planMovie(title,[text],'page');
 for(const f of plan.frames)f.source_image_ref={page:pageIndex+1,totalPages};
 window.playEasyCard({...plan,chapter,pageText:text,pageIndex,activeBlockId:0})
};
window.playDocument=plan=>storyboard.play(plan,p=>{
 if(!p.textOnly)return movie(null,null,null,null,p);
 stop();pause();schoolPlayer(p.heading);
 const card=add($('media'),'article','','box');
 add(card,'h3',tr('Simple visual not available for this line yet','इस पंक्ति के लिए अभी चित्र उपलब्ध नहीं है','ಈ ಸಾಲಿಗೆ ಇನ್ನೂ ಚಿತ್ರ ಲಭ್ಯವಿಲ್ಲ','இந்த வரிக்கு இன்னும் படம் கிடைக்கவில்லை'));
 const text=add(card,'p',p.textOnly);text.tabIndex=-1;
 const actions=add(card,'div','','links');
 button(actions,tr('Listen','सुनें','ಕೇಳಿ','கேள்'),()=>listenChapter([p.textOnly]),'primary');
 button(actions,tr('Read','पढ़ें','ಓದಿ','படி'),()=>text.focus());
 stop=()=>{pause();stop=()=>{}}
});
window.playEasyCard=plan=>storyboard.play(plan,p=>movie(null,null,null,null,null,null,p));
function movie(sourceTitle,lines,key,lesson,documentPlan,origin,easyPlan){
 const plan=easyPlan||documentPlan||planMovie(sourceTitle,lines,key,lesson);
 const title=plan.heading,scenes=plan.frames.map(f=>f.text);
 if(!scenes.length)return;
 const easy=schoolMode()===1;
 let control=null;

 stop();document.querySelectorAll('#school audio').forEach(a=>a.pause());schoolPlayer(title);const p=$('media'),box=add(p,'div','','cinema6'),cv=add(box,'canvas'),ctx=cv.getContext('2d');
 box.lang=locale();if(lesson)box.classList.add('chapter13','mode13-'+lesson.mode);
 cv.width=960;cv.height=540;cv.ariaLabel=title;
 const caption=add(box,'p'),bar=add(box,'progress'),tools=add(box,'div','','links'),msg=add(box,'small');
 bar.max=scenes.length;bar.ariaLabel='Video progress';
 const badge=add(box,'small','','sceneBadge'),check=add(box,'details','','sceneCheck');
 box.prepend(badge);tools.after(check);
 if(plan.scope)box.prepend(add(box,'small',plan.scope,'lessonScope'));
 const prompt=add(check,'summary',tr('Quick check · tap to reveal','जाँचें · उत्तर देखें','ಪರೀಕ್ಷೆ · ಉತ್ತರ ನೋಡಿ','சோதனை · விடையைக் காண்க'));
 const answer=add(check,'div');
 function quizFromModel(){return lesson?.generated&&lesson?.quiz}
 function describe(f){
  const ref=f.source_image_ref;
  const type=check.open?'quiz_check':f.paragraphScene||sceneType(f.kind);
  const provider=check.open&&!quizFromModel()?'Fallback':f.provider||lesson?.provider||origin;
  const source=provider==='Curated'?'Curated':['gemini','vertex','Gemini'].includes(provider)?'Gemini':provider==='local'?'Ollama':'Fallback';
  badge.textContent=tr('Scene','दृश्य','ದೃಶ್ಯ','காட்சி')+': '+type+' · '+tr('Source','स्रोत','ಮೂಲ','ஆதாரம்')+': '+source+' · '+tr('Page','पृष्ठ','ಪುಟ','பக்கம்')+' '+(ref?.page||1)+'/'+(ref?.totalPages||1);
  badge.title=source==='Fallback'?f.reason||'Local lesson':'';
  badge.dataset.type=type;badge.dataset.source=source;box.dataset.sceneType=type;
  const quiz=lesson?.quiz||plan.quiz;
  const litmus=f.kind==='indicator';
  const question=litmus?tr('What happens to blue litmus in acid?','अम्ल में नीले लिटमस का क्या होता है?','ಆಮ್ಲದಲ್ಲಿ ನೀಲಿ ಲಿಟ್ಮಸ್ ಏನಾಗುತ್ತದೆ?','அமிலத்தில் நீல லிட்மஸ் என்ன ஆகும்?'):quiz?.[0]||tr('What did you notice?','आपने क्या देखा?','ನೀವು ಏನು ಗಮನಿಸಿದಿರಿ?','என்ன கவனித்தீர்கள்?');
  prompt.textContent=question+' · '+tr('Reveal','उत्तर देखें','ಉತ್ತರ ನೋಡಿ','விடை');
  answer.textContent=litmus?f.examples[0]:quiz?.[1]||f.examples?.[f.step]||f.text;
  check.hidden=!!rec
 }
 check.ontoggle=()=>{if(check.open){running=false;hush();sync()}else describe(plan.frames[i])};
 const reduce=$('still').checked||matchMedia('(prefers-reduced-motion: reduce)').matches;
 let frame,i=plan.start||0,pos=0,last=performance.now(),running=!reduce,rate=schoolMode()===1?.75:1,rec,stream,discard=false;
 const ink='#e8f1ff',green='#73ead7',gold='#ffd582',red='#ff919f',violet='#ad9dff';
 const txt=(s,x,y,size,color=ink,max=865)=>{ctx.fillStyle=color;ctx.font='bold '+size+'px "DM Sans","DevaEight",sans-serif';ctx.textAlign='center';ctx.fillText(s,x,y,max)};
 const line=(x,y,X,Y,c,w=5)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()};
 const dot=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
 const boxy=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 let view='both';
 const photos=new Map(),switcher=add(box,'div','','links'),credit=add(box,'small');
 box.insertBefore(switcher,cv);cv.after(credit);
 switcher.setAttribute('role','group');switcher.ariaLabel=tr('View','दृश्य','ನೋಟ','காட்சி');
 const views=['both','photo','animation'];
 const labels=tr('Both|Photo|Animation','दोनों|फ़ोटो|एनिमेशन','ಎರಡೂ|ಚಿತ್ರ|ಅನಿಮೇಷನ್','இரண்டும்|படம்|அசைவூட்டம்').split('|');
 const redraw=()=>draw(Math.min(1,pos/len()));
 const buttons=views.map((v,j)=>button(switcher,labels[j],()=>{
  view=v;selectView();redraw()
 }));
 function selectView(){
  buttons.forEach((b,j)=>{const chosen=views[j]===view;b.className=chosen?'primary':'outline';b.setAttribute('aria-pressed',String(chosen))})
 }
 selectView();
 for(const f of plan.frames){
  if(!f.photo_key||photos.has(f.photo_key))continue;
  const image=new Image();
  photos.set(f.photo_key,image);
  image.onload=()=>{if(box.isConnected&&plan.frames[i].photo_key===f.photo_key)redraw()};
  image.onerror=()=>{photos.delete(f.photo_key);if(box.isConnected)redraw()};
  image.src=lessonMedia[f.photo_key].photo_url
 }
 const pageImage=plan.pageCanvas;
 switcher.hidden=!photos.size&&!pageImage;
 function photoFor(f){
  const image=photos.get(f.photo_key);
  const photo=view==='animation'?null:image?.naturalWidth?image:pageImage;
  const key=photo&&photo!==pageImage?f.photo_key:'';
  if(credit.dataset.key!==key){
   credit.dataset.key=key;credit.hidden=!key;credit.replaceChildren();
   if(key){
    const m=lessonMedia[key];
    const author=add(credit,'a',m.author);author.href=m.source;
    const license=add(credit,'a',' · '+m.license.split('/licenses/')[1].slice(0,-1).replace('/',' ').toUpperCase().replace('BY','CC BY'));
    license.href=m.license;
    for(const a of [author,license]){a.target='_blank';a.rel='noopener noreferrer'}
   }
  }
  cv.dataset.view=photo?view:'animation';
  return photo
 }
 const hotspots=window.diagramHotspots(cv,plan.frames,()=>{running=false;hush();sync()});
 const paintSVG=storyboard.painter(ctx,cv,hotspots?.place);
 function draw(t){
 const s=caption.textContent,a=reduce?1:Math.min(t*1.6,1),u=1-(1-a)**3;
 const current=plan.frames[i],modern=!plan.model;
 box.dataset.scene=current.kind;
 const g=ctx.createLinearGradient(0,0,0,354);g.addColorStop(0,modern?'#edfaff':'#163559');g.addColorStop(1,modern?'#d3eee9':'#244772');ctx.fillStyle=g;ctx.fillRect(0,0,960,540);
 txt(!documentPlan&&(current.kind==='story'||!modern)?title:current.heading,438,46,30,modern?'#113857':ink,755);txt((i+1)+' / '+scenes.length,892,44,20,modern?'#087b70':green,100);
 hotspots?.update(current,!!rec);
 const photo=photoFor(current);
 if(current.svg_markup)paintSVG(current,reduce?1:t,txt,view,photo);
 else if(documentPlan)documentLesson.draw(current,reduce?1:t,plan.canvas,{ctx,txt,line,dot,boxy},angle,control);
 else if(modern)window.drawTeachingScene(current,reduce?1:t,angle,control,{ctx,txt,line,dot,boxy});
 else if(lesson)window.drawChapter({...lesson,lines:scenes},i,u,angle,{ctx,txt,line,dot,boxy,green,gold,ink,violet});
 else if(window.draw8?.(key,i,scenes,u,{txt,line,dot,boxy,green,gold,ink,violet,ctx})){}
 else if(window.paint7?.(key,i,scenes,u,{txt,line,dot,boxy,green,gold,ink,violet})){}
 else if(key==='trade'){
 line(140,104,140,321,ink,3);line(140,321,840,321,ink,3);line(140,211,835,211,'#8f9bb0',2);
 txt('₹100',81,219,24);dot(180,211,10,gold);
 for(let j of [-1,1]){
 let c=j<0?green:red;line(180,211,180+488*u,211+j*84*u,c,7);dot(180+488*u,211+j*84*u,10,c);
 if(u>.8)txt(j<0?'₹110  +10':'₹90  −10',760,220+j*84,27,c)
 }
 }else if(key==='net'){
 for(let k=0;k<3;k++)for(let h=0;h<3;h++)for(let z=0;z<3;z++)line(166+k*210,125+80*h,376+k*210,125+80*z,'#5a6699',2);
 for(let k=0;k<4;k++)for(let h=0;h<3;h++){dot(166+k*210,125+80*h,21,k<=u*3?green:'#808bb0');dot(166+k*210,125+80*h,10,'#1a3451')}
 }else if(key==='sky'){
 boxy(70,88,820,244,i===3?'#994952':'#287ac4');dot(191,i===3?278:148,42,gold);
 for(let h=0;h<6;h++){line(230,i===3?278:148,490,206,gold,6);line(490,206,490+u*335*Math.cos(h),206+u*100*Math.sin(h),'#91daff',4)}
 }else if(key==='percent'){
 for(let k=0;k<100;k++)boxy(260+(k%10)*24,90+Math.floor(k/10)*24,20,20,k<Math.floor(u*(i?25:100))?green:'#4b547c');txt(i>1?'80 ÷ 4 = 20':i?'25%':'100%',680,213,40,gold)
 }
 boxy(0,351,960,189,'#102e42');const lines=[];let row='';ctx.font='bold 31px "DM Sans","DevaEight",sans-serif';
 for(let w of s.split(' ')){if(row&&ctx.measureText(row+' '+w).width>855){lines.push(row);row=''}row+=(row?' ':'')+w}lines.push(row);
 const h=Math.min(40,139/lines.length);lines.forEach((text,j)=>txt(text,480,452+(j-(lines.length-1)/2)*h,Math.min(31,h*.83)));
 bar.value=i+t;boxy(0,532,960*bar.value/scenes.length,8,green)
 }
 let angle=0,questionBox,toggleNames;
 let sound=true,source=null,serial=0,waiting=false,dest=null,duration=0,spoken=null;
 const len=()=>duration||plan.frames[i].duration_ms||Math.max(3200,scenes[i].length*83);
 const audio=()=>lumaAudio();
 const speakFrame=text=>lumaSpeech(text,locale().slice(0,2)+'+f3');
 function hush(){serial++;waiting=false;if(source){source.onended=null;try{source.stop()}catch{}source=null}if(spoken){speechSynthesis.cancel();spoken=null}}
 function sync(){if(running)hotspots?.close();plan.onFrame?.(i);if(running)check.open=false;describe(plan.frames[i]);interact();if(questionBox){questionBox.hidden=i!==scenes.length-1;if(questionBox.hidden)questionBox.open=false}const f=plan.frames[i],picked=f.kind==='ph'?(control===7?1:control<7?0:2):control;
 caption.textContent=control==null?scenes[i]:f.examples[picked];cv.ariaLabel=title+' · '+caption.textContent;toggle.textContent=toggleNames?toggleNames[running?1:pos>=len()&&i===scenes.length-1?7:2]:running?'Pause':pos>=len()?'Replay':'Play';prev.disabled=!!rec||i===0;next.disabled=!!rec||i===scenes.length-1;draw(Math.min(1,pos/len()))}
 async function voiceNow(){
 hush();if(!running||!sound)return;
 const ticket=serial;waiting=true;msg.textContent=tr('Preparing narration…','आवाज़ तैयार हो रही है…','ಧ್ವನಿ ಸಿದ್ಧವಾಗುತ್ತಿದೆ…','குரல் தயாராகிறது…');
 try{
 if(!rec&&preferredVoice(true)){if(!plan.frames[i].svg_markup)pos=0;return deviceSpeech(ticket)}
 const ctx=audio(),buf=await speakFrame(caption.textContent);
 if(ticket!==serial)return;
 if(ctx.state!=='running')throw Error();
 duration=Math.max(plan.frames[i].duration_ms||2200,buf.duration*1000+270);source=ctx.createBufferSource();source.buffer=buf;
 source.playbackRate.value=rate;source.connect(ctx.destination);if(dest)source.connect(dest);
 source.start(0,Math.min(pos/1000,buf.duration));last=performance.now();waiting=false;msg.textContent=rec?'Recording narration and captions. Keep this tab visible.':tr('Narration on','आवाज़ चालू','ಧ್ವನಿ ಆನ್','ஒலி இயங்குகிறது');
 if(i+1<scenes.length)speakFrame(scenes[i+1]).catch(()=>{})
 }catch{
 if(ticket!==serial)return;
 if(rec){discard=true;rec.stop();running=false;waiting=false;msg.textContent='Audio unavailable. Retry after loading voices.';return}
 waiting=false;last=performance.now();msg.textContent='Using device speech. If unavailable, follow the captions.';
 deviceSpeech(ticket)
 }
 }
 function deviceSpeech(ticket){
 waiting=false;last=performance.now();
 const chosen=preferredVoice(true);
 if(window.speechSynthesis&&chosen){
 if(chosen)msg.textContent=chosen.name;
 spoken=new SpeechSynthesisUtterance(caption.textContent);spoken.lang=locale();if(chosen){spoken.voice=chosen;spoken.pitch=1.04}spoken.rate=rate*.91;
 spoken.onend=()=>{if(ticket===serial){spoken=null;if(!plan.frames[i].svg_markup)pos=len()}};
 spoken.onerror=()=>{if(ticket===serial){spoken=null;msg.textContent='Voice unavailable. Captions are on.'}};
 speechSynthesis.speak(spoken)
 }else msg.textContent=tr('Captions only','केवल पाठ','ಪಠ್ಯ ಮಾತ್ರ','உரை மட்டும்')
 }
 function jump(j){check.open=false;control=null;i=j;duration=0;pos=0;last=performance.now();sync();voiceNow()}
 const prev=button(tools,'Previous',()=>jump(i-1)),toggle=button(tools,'Pause',()=>{if(control!=null){control=null;running=true;jump(i);return}if(!running&&pos>=len()){running=true;jump(i+1<scenes.length?i+1:0);return}running=!running;last=performance.now();sync();voiceNow()},'primary'),next=button(tools,'Next',()=>jump(i+1));
 const mute=button(tools,'Mute',()=>{sound=!sound;mute.textContent=toggleNames?toggleNames[sound?4:5]:sound?'Mute':'Unmute';msg.textContent=sound?tr('Narration on','आवाज़ चालू','ಧ್ವನಿ ಆನ್','ஒலி இயங்குகிறது'):tr('Captions only','केवल पाठ','ಪಠ್ಯ ಮಾತ್ರ','உரை மட்டும்');voiceNow()});
 const speed=add(tools,'select');speed.ariaLabel='Playback speed';for(let r of [.5,.75,1,1.25,1.5])speed.add(new Option(r+'×',r,false,r===rate));speed.onchange=()=>{rate=+speed.value;voiceNow()};
 button(tools,'Replay frame',()=>{if(!rec){running=true;jump(i)}});
 {
 const names=tr('Previous|Pause|Play|Next|Mute|Unmute|Replay frame|Replay|Turn model|Listen','पिछला|रोकें|चलाएँ|अगला|आवाज़ बंद|आवाज़ चालू|दोहराएँ|फिर चलाएँ|मॉडल घुमाएँ|सुनें','ಹಿಂದೆ|ನಿಲ್ಲಿಸಿ|ಚಲಿಸಿ|ಮುಂದೆ|ಧ್ವನಿ ನಿಲ್ಲಿಸಿ|ಧ್ವನಿ ಆನ್|ಮರುಪ್ರದರ್ಶನ|ಮತ್ತೆ ಚಲಿಸಿ|ತಿರುಗಿಸಿ|ಕೇಳಿ','முந்தையது|இடைநிறுத்து|இயக்கு|அடுத்து|ஒலி நிறுத்து|ஒலி இயக்கு|மீண்டும் காட்டு|மறுபடி இயக்கு|சுழற்று|கேள்').split('|');
 prev.textContent=names[0];next.textContent=names[3];mute.textContent=names[4];tools.lastElementChild.textContent=names[6];
 toggleNames=names;
 if(lesson)button(tools,plan.model?names[8]:tr('Explore','खोजें','ಅನ್ವೇಷಿಸಿ','ஆராயுங்கள்'),()=>{
  const f=plan.frames[i];
  if(plan.model){angle+=Math.PI/3;sync();return}
  if(!['ph','plant','acid','power'].includes(f.kind)){jump((i+1)%scenes.length);return}
  running=false;hush();
  control=f.kind==='ph'?((control??[2,7,12][f.step])+5)%15:((control??f.step)+1)%3;
  sync()
 });
 button(tools,names[9],()=>{sound=true;mute.textContent=names[4];running=true;jump(i)});
 if(lesson)questionBox=window.chapterQuiz(box,lesson,()=>{running=false;hush();sync()});
 }
 if(!lesson&&plan.quiz){
  questionBox=add(box,'details','', 'quiz13');
  add(questionBox,'summary',tr('Quick check','अपनी समझ जाँचें','ತ್ವರಿತ ಪರೀಕ್ಷೆ','சிறு வினா'));
  window.chapterQuiz(questionBox,{...plan,mark:()=>{}},()=>{running=false;hush();sync()})
 }
 const range=add(box,'input');range.type='range';range.min='0';range.step='1';range.style.width='95%';
 range.oninput=()=>{running=false;hush();control=Number(range.value);sync()};
 const interact=()=>{const f=plan.frames[i],ph=f.kind==='ph';
  range.hidden=!!rec||!['ph','acid','plant','power'].includes(f.kind);
  range.max=ph?'14':'2';range.ariaLabel=f.heading;
  range.value=control??(ph?[2,7,12][f.step]:f.step);
  range.setAttribute('aria-valuetext',ph?range.value:f.labels[+range.value]);
 };
 if(cv.captureStream&&window.MediaRecorder&&MediaRecorder.isTypeSupported('video/webm')){
 const save=button(tools,'Save video with audio',async()=>{
 if(rec){discard=true;rec.stop();return}
 try{
 running=false;hush();sync();save.disabled=true;msg.textContent='Preparing the audio track…';
 const context=audio();await speakFrame(scenes[0]);if(!box.isConnected)return;
 dest=context.createMediaStreamDestination();stream=cv.captureStream(24);stream.addTrack(dest.stream.getAudioTracks()[0]);
 rec=new MediaRecorder(stream,{mimeType:'video/webm'});let chunks=[];
 rec.ondataavailable=e=>chunks.push(e.data);rec.onstop=()=>{
 running=false;hush();stream.getTracks().forEach(t=>t.stop());dest=null;rec=null;toggle.disabled=mute.disabled=speed.disabled=false;save.textContent='Save video with audio';sync();
 if(discard){msg.textContent='Recording stopped. No video saved.';return}
 msg.replaceChildren();const url=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}));let a=add(msg,'a','Download narrated video');a.href=url;a.download='Luma-lesson.webm';setTimeout(()=>URL.revokeObjectURL(url),600000)
 };
 discard=false;sound=true;mute.textContent='Mute';rec.start();running=true;jump(0);save.textContent='Cancel recording';toggle.disabled=mute.disabled=speed.disabled=true
 }catch{stream?.getTracks().forEach(t=>t.stop());rec=null;dest=null;msg.textContent='Narrated export is unavailable in this browser.'}finally{save.disabled=false}
 })
 }
 function tick(now){
 if(!$('player').open||!box.isConnected){stop();return}
 if(running&&!waiting){pos+=Math.max(0,now-last)*rate;if(pos>=len()&&(!spoken||pos>len()*3)){if(i+1<scenes.length){if(((easy&&!plan.frames[i].svg_markup)||documentPlan&&plan.frames[i].block!==plan.frames[i+1].block)&&!rec){pos=len();running=false;hush();sync()}else jump(i+1)}else{pos=len();running=false;hush();if(rec?.state==='recording')rec.stop();sync()}}else draw(Math.min(1,pos/len()))}
 last=now
 }
 stop=()=>{hotspots?.destroy();clearInterval(frame);hush();discard=true;if(rec?.state==='recording')rec.stop();stop=()=>{}};
 sync();voiceNow();frame=setInterval(()=>tick(performance.now()),42)
}
})();
