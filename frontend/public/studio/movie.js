(()=>{
const add=(p,t,s='',c='')=>{const e=document.createElement(t);e.className=c;e.textContent=s;p.append(e);return e};
const button=(p,s,f,c='outline')=>{const b=add(p,'button',s,c);b.type='button';b.onclick=f;return b};
let stop=()=>{};
window.endMovie=()=>stop();
$('player').addEventListener('close',()=>stop());
function parts(lines){
 const out=[];
 for(let line of lines)for(let s of String(line).split(/(?<=[.!?।])\s+|\n+/)){
 let sub='';for(let w of s.trim().split(/\s+/)){if(sub.length+w.length>95&&sub){out.push(sub);sub=''}sub+=(sub?' ':'')+w}if(sub)out.push(sub)
 }return out
}
window.filmButton=(el,title,lines,key,lesson)=>{
 const scenes=lesson?lines:parts(lines);if(!scenes.length)return;
 button(el,/[\u0900-\u097f]/.test(title)?'वीडियो देखें':tr('Play animation','एनिमेशन देखें','ಅನಿಮೇಷನ್ ನೋಡಿ','அசைவூட்டம் பார்'),()=>movie(title,scenes,key,lesson),'primary film6')
};
function movie(title,scenes,key,lesson){
 stop();document.querySelectorAll('#school audio').forEach(a=>a.pause());schoolPlayer(title);const p=$('media'),box=add(p,'div','','cinema6'),cv=add(box,'canvas'),ctx=cv.getContext('2d');
 if(lesson){box.classList.add('chapter13','mode13-'+lesson.mode);box.lang=locale()}
 cv.width=960;cv.height=540;cv.ariaLabel=title;
 const caption=add(box,'p'),bar=add(box,'progress'),tools=add(box,'div','','links'),msg=add(box,'small');
 bar.max=scenes.length;bar.ariaLabel='Video progress';
 const reduce=$('still').checked||matchMedia('(prefers-reduced-motion: reduce)').matches;
 let frame,i=0,pos=0,last=performance.now(),running=!reduce,rate=schoolMode()===1?.75:1,rec,stream,discard=false;
 const ink='#e8f1ff',green='#73ead7',gold='#ffd582',red='#ff919f',violet='#ad9dff';
 const txt=(s,x,y,size,color=ink,max=865)=>{ctx.fillStyle=color;ctx.font='bold '+size+'px "DM Sans","DevaEight",sans-serif';ctx.textAlign='center';ctx.fillText(s,x,y,max)};
 const line=(x,y,X,Y,c,w=5)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()};
 const dot=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
 const boxy=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 function draw(t){
 const s=scenes[i],a=reduce?1:Math.min(t*1.6,1),u=1-(1-a)**3;
 const g=ctx.createLinearGradient(0,0,960,540);g.addColorStop(0,'#102948');g.addColorStop(1,'#302659');ctx.fillStyle=g;ctx.fillRect(0,0,960,540);
 txt(title,438,51,30,ink,755);txt((i+1)+' / '+scenes.length,892,49,20,green,100);
 if(lesson)window.drawChapter(lesson,i,u,angle,{ctx,txt,line,dot,boxy,green,gold,ink,violet});
 else if(window.concept12?.(key,i,u,{ctx,dot,txt,line,boxy,green,gold,ink,violet})){}
 else if(key==='orbit10'){
 const a=reduce?0:(i+t)*1.72;for(let k=1;k<65;k++)dot(25+(k*123)%910,94+(k*61)%231,k%3*.48+.4,'#98bafa');
 if(i>=scenes.length-7){
 dot(475,201,51,gold);txt('Sun',475,294,24,gold);
 for(let k=1;k<74;k++){let angle=k*2.4+a*.38,r=84+k*3.5;dot(475+r*Math.cos(angle),201+r*.29*Math.sin(angle),2+k%5,'#e6b68f')}
 }else{
 dot(151,200,67,gold);txt('Sun',151,308,24,gold);
 for(let k=-1;k<=1;k++)line(245,205+k*30,471,205+k*30,'#efd189',3);
 const x=658,y=203;dot(x,y,55,'#59b5ff');dot(x+22*Math.cos(a),y-16,17,green);dot(x-14*Math.cos(a),y+21,12,green);
 let mx=x+142*Math.cos(a),my=y+86*Math.sin(a);dot(mx,my,17,ink);txt('Moon',mx,my-24,20,ink);txt('Earth',x,330,24,green)
 }
 }else if(window.draw8?.(key,i,scenes,u,{txt,line,dot,boxy,green,gold,ink,violet,ctx})){}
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
 }else if(key==='integer'){
 line(100,218,860,218,ink);
 for(let j=-5;j<=5;j++){let x=480+j*71;line(x,208,x,229,ink);txt(j,x,265,26)}
 let x=i===0?622:i===scenes.length-1?267+355*u:622-355*u;dot(x,191,15,gold);txt(i===scenes.length-1?'−3 + 5 = 2':i===0?'2':'2 − 5 = −3',480,121,37,green)
 }else if(key==='adj'&&i<scenes.length-1){
 const x=460+80*u,y=171-10*u,w=i>=Math.ceil(scenes.length*0.6)?44:83;
 ctx.beginPath();ctx.moveTo(x,y-w);ctx.lineTo(x+w*.8,y);ctx.lineTo(x,y+w);ctx.lineTo(x-w*.8,y);ctx.closePath();ctx.fillStyle=i>=Math.floor(scenes.length*0.4)?red:ink;ctx.fill();
 line(x,y-w,x,y+w,'#293055',3);line(x-w*.8,y,x+w*.8,y,'#293055',3);line(x,y+w,x-100,285,ink,3);txt(['kite','red kite','small red kite'][w===44?2:i>=Math.floor(scenes.length*0.4)?1:0],480,331,36,gold)
 }else if(key==='sky'){
 boxy(70,88,820,244,i===3?'#994952':'#287ac4');dot(191,i===3?278:148,42,gold);
 for(let h=0;h<6;h++){line(230,i===3?278:148,490,206,gold,6);line(490,206,490+u*335*Math.cos(h),206+u*100*Math.sin(h),'#91daff',4)}
 }else if(key==='percent'){
 for(let k=0;k<100;k++)boxy(260+(k%10)*24,90+Math.floor(k/10)*24,20,20,k<Math.floor(u*(i?25:100))?green:'#4b547c');txt(i>1?'80 ÷ 4 = 20':i?'25%':'100%',680,213,40,gold)
 }else{
 let words=s.split(/\s+/).filter(w=>w.length>3||/\d/.test(w));if(!words.length)words=s.split(' ');
 const focus=key==='adj'?['bright','star']:words.length<4?words:[words[0],words[Math.floor(words.length/2)],words.at(-1)];
 focus.forEach((w,j)=>{let x=480+(j-(focus.length-1)/2)*286;ctx.globalAlpha=.25+.75*Math.min(1,Math.max(0,u*3-j));boxy(x-128,140,256,122,'#384878');boxy(x-128,140,256,6,[green,gold,violet][j]);txt(w,x,215,34,ink,226);ctx.globalAlpha=1})
 }
 boxy(0,355,960,185,'#0b172e');const lines=[];let row='';ctx.font='bold 31px "DM Sans","DevaEight",sans-serif';
 for(let w of s.split(' ')){if(row&&ctx.measureText(row+' '+w).width>855){lines.push(row);row=''}row+=(row?' ':'')+w}lines.push(row);
 const h=Math.min(40,139/lines.length);lines.forEach((text,j)=>txt(text,480,452+(j-(lines.length-1)/2)*h,Math.min(31,h*.83)));
 bar.value=i+t;boxy(0,532,960*bar.value/scenes.length,8,green)
 }
 let angle=0,questionBox,toggleNames;
 let sound=true,source=null,serial=0,waiting=false,dest=null,duration=0,spoken=null;
 const len=()=>duration||Math.max(3200,scenes[i].length*83);
 const audio=()=>lumaAudio();
 const speakFrame=text=>lesson?lumaSpeech(text,locale().slice(0,2)+'+f3'):lumaSpeech(text);
 function hush(){serial++;waiting=false;if(source){source.onended=null;try{source.stop()}catch{}source=null}if(spoken){speechSynthesis.cancel();spoken=null}}
 function sync(){if(questionBox)questionBox.hidden=i!==scenes.length-1;caption.textContent=scenes[i];toggle.textContent=toggleNames?toggleNames[running?1:pos>=len()&&i===scenes.length-1?7:2]:running?'Pause':pos>=len()?'Replay':'Play';prev.disabled=!!rec||i===0;next.disabled=!!rec||i===scenes.length-1;draw(Math.min(1,pos/len()))}
 async function voiceNow(){
 hush();if(!running||!sound)return;
 const ticket=serial;waiting=true;msg.textContent=tr('Preparing narration…','आवाज़ तैयार हो रही है…','ಧ್ವನಿ ಸಿದ್ಧವಾಗುತ್ತಿದೆ…','குரல் தயாராகிறது…');
 try{
 if(lesson&&!rec&&preferredVoice(true))return deviceSpeech(ticket);
 const ctx=audio(),buf=await speakFrame(scenes[i]);
 if(ticket!==serial)return;
 if(ctx.state!=='running')throw Error();
 duration=Math.max(2200,buf.duration*1000+270);source=ctx.createBufferSource();source.buffer=buf;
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
 const chosen=lesson?preferredVoice(true):null;
 if(window.speechSynthesis&&(!lesson||chosen)){
 if(chosen)msg.textContent=chosen.name;
 spoken=new SpeechSynthesisUtterance(scenes[i]);spoken.lang=lesson?locale():lumaLang(scenes[i]);if(chosen){spoken.voice=chosen;spoken.pitch=1.04}spoken.rate=rate*.91;
 spoken.onend=()=>{if(ticket===serial){spoken=null;pos=len()}};
 spoken.onerror=()=>{if(ticket===serial){spoken=null;msg.textContent='Voice unavailable. Captions are on.'}};
 speechSynthesis.speak(spoken)
 }else msg.textContent=tr('Captions only','केवल पाठ','ಪಠ್ಯ ಮಾತ್ರ','உரை மட்டும்')
 }
 function jump(j){i=j;duration=0;pos=0;last=performance.now();sync();voiceNow()}
 const prev=button(tools,'Previous',()=>jump(i-1)),toggle=button(tools,'Pause',()=>{if(!running&&pos>=len()){running=true;jump(i+1<scenes.length?i+1:0);return}running=!running;last=performance.now();sync();voiceNow()},'primary'),next=button(tools,'Next',()=>jump(i+1));
 const mute=button(tools,'Mute',()=>{sound=!sound;mute.textContent=toggleNames?toggleNames[sound?4:5]:sound?'Mute':'Unmute';msg.textContent=sound?tr('Narration on','आवाज़ चालू','ಧ್ವನಿ ಆನ್','ஒலி இயங்குகிறது'):tr('Captions only','केवल पाठ','ಪಠ್ಯ ಮಾತ್ರ','உரை மட்டும்');voiceNow()});
 const speed=add(tools,'select');speed.ariaLabel='Playback speed';for(let r of [.5,.75,1,1.25,1.5])speed.add(new Option(r+'×',r,false,r===rate));speed.onchange=()=>{rate=+speed.value;voiceNow()};
 button(tools,'Replay frame',()=>{if(!rec){running=true;jump(i)}});
 if(lesson){
 const names=tr('Previous|Pause|Play|Next|Mute|Unmute|Replay frame|Replay|Turn model|Listen','पिछला|रोकें|चलाएँ|अगला|आवाज़ बंद|आवाज़ चालू|दोहराएँ|फिर चलाएँ|मॉडल घुमाएँ|सुनें','ಹಿಂದೆ|ನಿಲ್ಲಿಸಿ|ಚಲಿಸಿ|ಮುಂದೆ|ಧ್ವನಿ ನಿಲ್ಲಿಸಿ|ಧ್ವನಿ ಆನ್|ಮರುಪ್ರದರ್ಶನ|ಮತ್ತೆ ಚಲಿಸಿ|ತಿರುಗಿಸಿ|ಕೇಳಿ','முந்தையது|இடைநிறுத்து|இயக்கு|அடுத்து|ஒலி நிறுத்து|ஒலி இயக்கு|மீண்டும் காட்டு|மறுபடி இயக்கு|சுழற்று|கேள்').split('|');
 prev.textContent=names[0];next.textContent=names[3];mute.textContent=names[4];tools.lastElementChild.textContent=names[6];
 toggleNames=names;
 button(tools,names[8],()=>{angle+=Math.PI/3;sync()});
 button(tools,names[9],()=>{sound=true;mute.textContent=names[4];running=true;jump(i)});
 questionBox=window.chapterQuiz(box,lesson,()=>{running=false;hush();sync()});
 }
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
 if(running&&!waiting){pos+=Math.max(0,now-last)*rate;if(pos>=len()&&(!spoken||pos>len()*3)){if(i+1<scenes.length){if(lesson?.mode===1&&!rec){pos=len();running=false;hush();sync()}else jump(i+1)}else{pos=len();running=false;hush();if(rec?.state==='recording')rec.stop();sync()}}else draw(Math.min(1,pos/len()))}
 last=now
 }
 stop=()=>{clearInterval(frame);hush();discard=true;if(rec?.state==='recording')rec.stop();stop=()=>{}};
 sync();voiceNow();frame=setInterval(()=>tick(performance.now()),42)
}
})();
