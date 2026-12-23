(()=>{
const refs=Object.fromEntries(['happy','sad','goodbye','sleep','thank you','please','sorry'].map(w=>[w,w]));
const translations=[
 ['happy','खुश','ಸಂತೋಷ','மகிழ்ச்சி'],['sad','दुखी','ದುಃಖ','சோகம்'],['goodbye','अलविदा','ವಿದಾಯ','விடைபெறுகிறேன்'],['sleep','नींद','ನಿದ್ರೆ','தூக்கம்'],['thank you','धन्यवाद','ಧನ್ಯವಾದಗಳು','நன்றி'],['please','कृपया','ದಯವಿಟ್ಟು','தயவுசெய்து'],['sorry','माफ़ कीजिए','ಕ್ಷಮಿಸಿ','மன்னிக்கவும்']
];
const add=(p,t,f)=>{let b=document.createElement('button');b.textContent=t;b.className='outline';b.onclick=f;p.append(b);return b};
function show(w){schoolPlayer(w);const p=$('media');if(!Object.hasOwn(window.islKeys10,w)){spell(w);return}const v=document.createElement('video');v.controls=true;v.playsInline=true;v.src='./isl10/'+w+'.mp4';p.append(v);v.play().catch(()=>{});let note=document.createElement('small');note.textContent='ISLV Dictionary · Bridge Connectivity Solutions · CC BY-SA 4.0';p.append(note)}
for(let w of Object.keys(refs)){
 const line=document.createElement('div');$('wordList').append(line);
 let h=document.createElement('strong');h.textContent=w;line.append(h);
 add(line,['please','thank you'].includes(w)?'Fingerspell':'Watch sign',()=>show(w));add(line,'Use word',()=>{nav('sign');window.writeLetter(w)});
 $('motionWord').add(new Option(w,w));add($('fastWords'),w,()=>window.writeLetter(w));
}
$('exampleWord').onclick=()=>show($('motionWord').value);
window.islReply=(q,el)=>{
 const item=translations.find(a=>a[0]===q.toLowerCase().replace(/^(i am |i feel |how to sign |sign )/,'').replace(/[!?.]+$/,''));
 if(!item)return false;
 let w=item[0];let answer=item[lang];
 if(w==='happy'&&/^i am/i.test(q))answer=tr('I am happy. What made you happy today?','मैं खुश हूँ। आज किस बात से खुशी हुई?','ನಾನು ಸಂತೋಷವಾಗಿದ್ದೇನೆ. ಇಂದು ಯಾವುದು ಸಂತೋಷ ನೀಡಿತು?','நான் மகிழ்ச்சியாக இருக்கிறேன். இன்று எது மகிழ்ச்சி தந்தது?');
 if(w==='sad'&&/^i am/i.test(q))answer=tr('I am sad. Would you like to talk to someone you trust?','मैं दुखी हूँ। क्या आप किसी भरोसेमंद व्यक्ति से बात करना चाहेंगे?','ನನಗೆ ದುಃಖವಾಗಿದೆ. ನಂಬಿಕೆಯ ವ್ಯಕ್ತಿಯೊಂದಿಗೆ ಮಾತನಾಡಲು ಬಯಸುವಿರಾ?','நான் சோகமாக இருக்கிறேன். நம்பும் ஒருவரிடம் பேச விரும்புகிறீர்களா?');
 output(el,w, [answer], 'Luma · Word practice');
 add(el,'Preview “'+w+'”',()=>show(w)).className='primary';return true
};
// Personal motion templates. Each frame stores only geometry in memory.
const bank=new Map(),msg=t=>$('motionNote').textContent=t;
let active=false,job=null,guess='';
function sample(hands,w,h){
 const a=hands.map(hand=>hand.map(p=>[p.x*w/h,p.y])).sort((a,b)=>a[0][0]-b[0][0]);
 return a.map(p=>{let [x,y]=p[0],scale=Math.max(.02,Math.hypot(x-p[9][0],y-p[9][1]));return [x,y,scale,...[4,5,8,9,12,16,20].flatMap(i=>[(p[i][0]-x)/scale,(p[i][1]-y)/scale])]})
}
function encode(seq){
 const [x,y,scale]=seq[0][0];
 return Array.from({length:14},(_,i)=>seq[Math.round(i*(seq.length-1)/13)].map(([a,b,s,...p])=>[(a-x)/scale,(b-y)/scale,...p]))
}
function distance(a,b){
 let total=0;
 for(let i=0;i<a.length;i++){
 let best=Infinity;
 for(let j=Math.max(0,i-2);j<=Math.min(b.length-1,i+2);j++){
 let d=a[i].length===b[j].length?0:.85;
 for(let h=0;h<Math.min(a[i].length,b[j].length);h++){
 d+=a[i][h].reduce((v,x,k)=>v+Math.min(4,(x-b[j][h][k])**2),0)/a[i][h].length/a[i].length
 }best=Math.min(best,d)
 }total+=best
 }return Math.sqrt(total/a.length)
}
function end(){
 let {frames,key}=job;job=null;
 if(frames.length<6)return msg('Too few frames. Keep hands visible and try again.');
 let sample=encode(frames);
 if(key){let arr=bank.get(key)||[];arr.push(sample);bank.set(key,arr.slice(-5));msg(key+' · '+Math.min(arr.length,5)+' samples saved. '+(arr.length<2?'Repeat this sign.':'Teach another word or try recognition.'));return}
 let ranks=[...bank].filter(([k,v])=>v.length>=2).map(([k,v])=>[k,v.map(t=>distance(t,sample)).sort((a,b)=>a-b).slice(0,2).reduce((s,n)=>s+n/2,0)]).sort((a,b)=>a[1]-b[1]);
 if(!ranks.length||ranks[0][1]>.52||ranks[1]&&ranks[1][1]-ranks[0][1]<.065)return msg('Unsure. Repeat the motion or choose a word below.');
 guess=ranks[0][0];msg('Possible match • '+guess);$('acceptMotion').textContent='Add “'+guess+'”';$('acceptMotion').hidden=false
}
function record(key){
 if(!window.camOn)return msg('Start the camera first.');
 if(!key&&[...bank.values()].filter(x=>x.length>=2).length<2)return msg('Teach two different words twice each first.');
 job={key,frames:[],start:performance.now()+1200};$('acceptMotion').hidden=true;msg('Get ready…')
}
$('teachMotion').onclick=()=>record($('motionWord').value);
$('readMotion').onclick=()=>record('');
$('acceptMotion').onclick=()=>{window.writeLetter(guess);$('acceptMotion').hidden=true;msg('Added. Sign another word when ready.')};
$('clearMotion').onclick=()=>{bank.clear();job=null;$('acceptMotion').hidden=true;msg('Examples cleared.')};
$('motions').ontoggle=()=>{active=$('motions').open;job=null;window.resetSign?.();msg('')};
window.cancelMotion=()=>{job=null;msg('')};
window.motionFrame=(hands,t,w,h)=>{
 if(!active)return false;
 $('prediction').textContent='Word practice';$('camStatus').textContent=hands.length+' hands';
 if(job){
 const elapsed=t-job.start;
 if(elapsed>=2100)end();
 else if(elapsed>=0){msg('Sign now • '+((2100-elapsed)/1000).toFixed(1)+' s');if(hands.length&&h)job.frames.push(sample(hands,w,h))}
 }
 return true
}
})();
