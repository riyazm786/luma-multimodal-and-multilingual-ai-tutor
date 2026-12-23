(()=>{
const cues=['🧪 💧 🧪','🔬 🦠 🧬','⚛️ 🔗 ⚛️','🧪 ＋ 🧪','● ● ● ● ●','🔋 ⚡ 💡','🔋 ⚡ 💡','👁️ 👂 👃','🌱 🐇 🦊','◐','＋','🌱 🌿 🌳','🌳 🦉','🕘','×','−2 −1 0 1 2','⚖️','🔔 〰️ 👂','🍎 ↓ 🌍','🧬','🫀 🩸','🔦 🪞','🌿 🪨','🧲','🛒 →','☀️ 🌿','● ▲ ■','☀️ 🌍','🧊 💧 ♨️','△','☁️ 🌧️'];
window.addStory=(el,title,lines,topic)=>{
 if(!lines.length)return;
 let b=document.createElement('button');b.textContent=tr('Picture steps','चित्रों से सीखें','ಚಿತ್ರಗಳ ಮೂಲಕ ಕಲಿಯಿರಿ','படங்களுடன் கற்போம்');el.append(b);
 const langAt=lang,idx=courses.findIndex(r=>schoolTitle(r.id)===title);
 let captions=lines.flatMap(l=>l.split(/(?<=[.!?।])\s+/u)).filter(Boolean);
 if(topic>=0&&schoolMode()===1)captions=lang?easyText[lang-1][topic].split('|'):simple[topic];
 b.onclick=()=>{
 schoolPlayer(title);const main=$('media');let i=0;
 main.innerHTML='<div id="sceneArt"></div><p id="bigText" aria-live="polite"></p><progress aria-label="Story"></progress><div class="links"></div>';
 const img=$('sceneArt'),caption=$('bigText'),pg=main.querySelector('progress'),btn=main.querySelector('.links');pg.max=captions.length;
 const act=(s,f)=>{let t=document.createElement('button');t.textContent=s;t.onclick=f;t.className='outline';btn.append(t);return t};
 let prev=act('←',()=>display(i-1)),speak=act(tr('Listen','सुनें','ಕೇಳಿ','கேள்'),()=>narrate(captions[i])),auto=act('▶ '+tr('Play','चलाएँ','ಆಡಿಸಿ','இயக்கு'),()=>display(i===captions.length-1?0:i,true)),halt=act('Ⅱ',()=>pause()),next=act('→',()=>display(i+1));
 prev.ariaLabel='Previous step';next.ariaLabel='Next step';halt.ariaLabel='Pause';
 function display(n,run=false){
 pause();i=n;caption.textContent=captions[i];pg.value=i+1;prev.disabled=!i;next.disabled=i===captions.length-1;
 img.replaceChildren();
 if(topic>=0&&topic<lessons.length)img.innerHTML=diagram(topic,Math.min(i,2),langAt);
 else{
 let symbols=cues[idx]||({plant:'🌱 🌿 🌳',water:'☀️ ☁️ 🌧️',space:'☀️ 🌍 🌙',count:'● ● ●',book:'📖 ✍️',energy:'🔋 ⚡ 💡',animal:'🐘 🐦',sound:'🔔 〰️ 👂'}[el.dataset.cue])||'';
 let count=captions[i].match(/^\s*(\d+)\s*([+×-])\s*(\d+)\b/);
 if(count&&+count[1]<=10&&+count[3]<=10)symbols='●'.repeat(+count[1])+' '+count[2]+' '+'●'.repeat(+count[3]);
 if(!symbols)symbols=captions.map((_,j)=>j===i?'●':'○').slice(Math.max(0,i-4),i+5).join(' ');
 symbols.split(' ').forEach((s,j)=>{let h=document.createElement('span');h.textContent=s;h.style.animationDelay=(j*.16)+'s';img.append(h)})
 }
 if(run)narrate(captions[i],()=>{if(i+1<captions.length)slideTimer=setTimeout(()=>{if(main.contains(img))display(i+1,true)},1400)})
 }
 display(0)
 }
};
$('player').addEventListener('close',()=>pause());
})();
