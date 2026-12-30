(()=>{
const {books}=schoolData;
for(const b of books)if(b.a===190)b.s='Mathematics';

const add=(p,tag,text,cl='')=>{let e=document.createElement(tag);e.textContent=text;e.className=cl;p.append(e);return e};
const click=(p,t,fn,pri=false)=>{let b=add(p,'button',t,pri?'primary':'outline');b.type='button';b.onclick=fn;return b};
const grouped={};
newNotes.forEach((n,i)=>{let [g,s,t]=n;(grouped[g+'-'+s]??=[]).push(i)});
const gr5={Mathematics:132,Hindi:133,English:157};
for(let ids of Object.values(grouped)){
 const [g,s]=newNotes[ids[0]];
 if((g===7||g===10)&&s==='Science'){
 const main=books.find(x=>x.c===(g===7?'gecu1':'jesc1'));main.ids=ids.slice(-main.rows.length);ids=ids.slice(0,-main.rows.length);if(!ids.length)continue
 }
 if(g===8&&s==='Science'){
 const main=books.find(x=>x.c==='hecu1');main.ids=ids.slice(-13);ids=ids.slice(0,-13);if(!ids.length)continue
 }
 if((g===9&&s==='Hindi')||(g===2&&s==='Mathematics')){
 const main=books.find(x=>x.c===(g===9?'ihga1':'bejm1'));main.ids=ids.slice(-main.rows.length);ids=ids.slice(0,-main.rows.length);
 if(!ids.length)continue
 }
 let b=g===5&&books.find(b=>b.g===5&&(gr5[s]&&b.a===gr5[s]||s==='The World Around Us'&&b.c==='eeev1'));
 if(b){b.ids=ids;continue}
 if(g===4&&s==='The World Around Us'){books.find(x=>x.c==='deev1').ids=ids;continue}
 if(g===7&&s==='Social Science'){
 books.find(x=>x.c==='gees1').ids=ids.slice(-20,-8);books.find(x=>x.c==='gees2').ids=ids.slice(-8);ids=ids.slice(0,-20);
 if(!ids.length)continue
 }
 const t=s==='Kannada'?'ಕನ್ನಡ · Language practice':s==='Physical Education'?'Movement & teamwork':s==='Arts'?'Art workshop':newNotes[ids[0]][2];
 books.unshift({g,s,t,ids,custom:true,rows:ids.map(i=>[newNotes[i][2],''])})
}
let env=books.find(b=>b.c==='eeev1');
for(let [s,ix] of [['Science',[0,2,6,8,9]],['Social Science',[1,3,4,5,7]]]){
 books.unshift({...env,s,actual:ix.map(j=>j+1),t:'Our Wondrous World · '+s,ids:ix.map(i=>env.ids[i]),rows:ix.map(i=>[String(i+1)+'. '+env.rows[i][0],'']),strand:true})
}
for(let code of ['eeev1','deev1']){
 let base=books.find(x=>x.c===code);
 for(let s of ['Social Science','Science'])books.unshift({...base,s,t:base.t+' · All 10 chapters',strand:true});
}
for(let code of ['gees2','gees1']){
 let i=books.findIndex(x=>x.c===code);books.unshift(...books.splice(i,1))
}
const subjects=['Mathematics','Science','Social Science','English','Hindi','Kannada'];
window.subjectOrder=(a,b)=>(subjects.indexOf(a)+7)%7===6?subjects.includes(b)?1:a.localeCompare(b):subjects.includes(b)?subjects.indexOf(a)-subjects.indexOf(b):-1;
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{toast('Storage is unavailable. Your results will reset when you leave.');return false}};
const marks=read('marks5'+learnerKey,{}),mark=(i,correct)=>{let m=marks[i]??={attempts:0,passed:false};m.attempts++;m.passed||=correct;m.last=correct;write('marks5'+learnerKey,marks)};
window.clearNotes=()=>{for(let k of Object.keys(marks))delete marks[k];write('marks5'+learnerKey,marks);report()};
const scene=(i)=>{
 schoolPlayer(schoolTitle(i));add($('media'),'small','Curated','sceneBadge');let host=add($('media'),'div','','oldplayer');window.showScenes(host,lessonScenes[i][1],courses[i].title[0])
};
window.scenePlay=scene;
$('player').addEventListener('close',()=>window.stopScenes());
const actionWord=(word,lang)=>{pause();if(lang&&window.speechSynthesis){let u=new SpeechSynthesisUtterance(word);u.lang=lang;u.rate=.8;window.speechSynthesis.speak(u)}else narrate(word)};
function circuit(p){
 let box=add(p,'div','','lab5');
 add(box,'h3','Experiment with Ohm’s law');
 add(box,'p','Change one quantity at a time. The resistor stays at a constant temperature.');
 const controls=add(box,'div','','labcols'),values=[];
 for(let [txt,unit,v,max] of [['Voltage','V',12,24],['Resistance','Ω',6,20]]){
  let label=add(controls,'label',''),info=add(label,'span',txt),slider=add(label,'input','');slider.type='range';slider.min=txt==='Voltage'?0:1;slider.max=max;slider.value=v;slider.oninput=calc;values.push([info,slider,txt,unit])
 }
 const output=add(box,'output',''),meter=add(box,'meter','');meter.max=24;meter.setAttribute('aria-label','Current in amperes');
 function calc(){for(let [cap,x,t,u] of values)cap.textContent=t+' · '+x.value+' '+u;
 let v=+values[0][1].value,r=+values[1][1].value;output.textContent='I = V ÷ R = '+v+' ÷ '+r+' ≈ '+Number((v/r).toFixed(3))+' A';meter.value=v/r}
 calc();click(box,'Reset values',()=>{values[0][1].value=12;values[1][1].value=6;calc()})
}
window.circuit=circuit;
function pieces(p){
 let box=add(p,'div','','lab5');add(box,'h3','Build a fraction');let denominator=8,n=3,strip=add(box,'div','','pieces'),out=add(box,'output','');
 function draw(){strip.replaceChildren();for(let i=1;i<=denominator;i++){let b=click(strip,'',()=>{n=n===i?i-1:i;draw()},i<=n);b.ariaLabel='Select '+i+' parts'}
 let gcd=(a,b)=>b?gcd(b,a%b):a,d=gcd(n,denominator);out.textContent=n+' / '+denominator+' = '+n/d+' / '+denominator/d+' = '+(n*100/denominator)+'%'}
 let bar=add(box,'div','','links');for(let d of [2,4,8,10])click(bar,d+' pieces',()=>{denominator=d;n=1;draw()});draw()
}
const priority={'5-0':[30],'5-2':[11,25],'5-6':[5],'5-8':[25],'5-9':[8]};
function related(b,j){
 if(b.g===5&&b.ids){let i=b.ids[j],n=newNotes[i];if(n[1]==='The World Around Us')return priority['5-'+env.ids.indexOf(i)]||[];
 if(n[2].startsWith('Fractions'))return [9];if(n[2].startsWith('Energy'))return [5]}
 if(b.g===10&&b.s==='Science')return [[3],[0],[],[2],[20],[],[],[19],[21],[21],[6],[23], [8]][j]||[];
 if(b.g===9&&b.s==='Science')return ({1:[1],5:[24],9:[17]})[j]||[];
 return []
}
window.depthLinks=related;
window.depthPane=(p,b,j,lesson)=>{
 const i=b.ids?.[j],n=newNotes[i];
 if(!lesson&&window.chapterLesson&&schoolMode()!==0){
  return chapterLesson(p,b,j,n,ok=>{if(i!=null)mark(i,ok)})
 }
 if(!n&&!lesson)return;
 let [g,s,title,idea,example,q,correct,other]=lesson?[b.g,b.s,...lesson.values]:n;
 let tag=schoolMode()!==0?locale():s==='Kannada'?'kn-IN':s==='Hindi'?'hi-IN':'en-IN';
 let card=add(p,'section','','read5');card.lang=tag;
 if(b.authors&&(!lesson||lang===1)){
 card.classList.add('hi8');add(card,'strong','रचनाकार · '+b.authors[j]);add(card,'p',b.terms[j],'terms8')
 }
 const stage=add(card,'div','','apart');add(stage,'small',tr('Luma · Study notes','सरल पाठ सार','ಅಧ್ಯಯನ ಟಿಪ್ಪಣಿ','பாடக் குறிப்பு'));
 let key=b.c==='gecu1'&&j===11?'orbit10':s+' '+title;
 if(b.c==='hecu1'&&!lang){
 const flow=add(card,'div','','diagram9');
 concepts9[j].forEach((word,k)=>{add(flow,'strong',word);if(k<2)add(flow,'span','→')});
 key='flow7'+JSON.stringify(concepts9[j]);
 }
 if(lesson)window.chapterControls(stage,lesson);
 else{window.filmButton?.(stage,title,[idea,example],key);click(stage,s==='Hindi'?'सुनें':'Listen',()=>actionWord(idea+' '+example,tag))}
 if(b.rows[j][0]!==title)add(card,'h3',title);
 const steps=idea.split(/(?<=[.?!।])\s+/);
 if(schoolMode()===1){
 let txt=add(card,'p',steps[0],'solo5'),next=add(card,'div','','links'),v=0;
 const turn=k=>{pause();v=k;txt.textContent=steps[k];prev.disabled=!k;after.disabled=k===steps.length-1;count.textContent=(k+1)+' / '+steps.length};
 const prev=click(next,'←',()=>turn(v-1)),count=add(next,'strong',''),after=click(next,'→',()=>turn(v+1));prev.ariaLabel='Earlier idea';after.ariaLabel='Next idea';click(next,tr('Read this step','चरण सुनें','ಹಂತ ಕೇಳಿ','படியைக் கேள்'),()=>listenChapter([steps[v]]));turn(0)
 }else add(card,'p',idea);
 if(!lang&&title.startsWith('Fractions'))pieces(card);
 if(!lang&&title.includes('Ohm'))circuit(card);
 let ex=add(card,'div','','example5');add(ex,'strong',tr('Worked example','उदाहरण','ಉದಾಹರಣೆ','எடுத்துக்காட்டு'));add(ex,'p',example);
 let area=add(card,'div','','check5');add(area,'small',tr(marks[i]?.passed?'Completed · Try again':'Quick check','अपनी समझ जाँचें','ತ್ವರಿತ ಪರೀಕ್ಷೆ','சிறு வினா'));add(area,'p',q);
 const bar=add(area,'div','','links'),feedback=add(area,'p','');feedback.role='status';
 for(const a of (Math.random()>.5?[correct,other]:[other,correct])){
  let btn=click(bar,a,()=>{let yes=a===correct;if(i!=null)mark(i,yes);btn.disabled=true;btn.style.opacity='1';btn.style.background=yes?'#ccf1df':'#ffe3cf';btn.style.color='#123142';feedback.textContent=yes?'✓ '+correct+' · '+(tr('Correct!','बहुत अच्छा!','ಚೆನ್ನಾಗಿದೆ!','சரி!')):(tr('Try once more. ','फिर प्रयास करें। ','ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. ','மீண்டும் முயல்க. ')+steps[0]);if(yes)for(let t of bar.children)t.disabled=true})
 }
};
window.pickGrade=(p,g)=>{
 const a=courses.filter(c=>g===c.grade);if(!a.length)return;
 let strip=add(p,'div','','labs5');
 for(let c of a){let x=click(strip,'',()=>schoolLesson(c.id));add(x,'small',lessonScenes[c.id][0]);add(x,'strong',schoolTitle(c.id));add(x,'span','Theory · Animation · Quiz   →')}
};
window.askNotes=(el,q,b,row)=>{
 const id=b?.ids?.[row],norm=x=>x.toLowerCase().replace(/[^\p{L}\p{M}0-9 ]/gu,' ').trim(),t=norm(q);
 const terms=[...new Set(t.split(/ +/).filter(x=>x.length>2&&!('this that what why how can tell teach the could you when from into for are with and about please explain chapter lesson topic example question give does which where who have'.split(' ').includes(x))))];
 let pick=/^(explain|summari[sz]e|teach me|give an example)( this)?( chapter| topic| lesson)?$/.test(t)?id:null;
 let high=0;
 if(lang&&terms.length&&pick==null)return false;
 if(pick==null&&!b)return false;
 if(pick==null)for(let i=0;i<newNotes.length;i++){
 if(newNotes[i][0]!==b.g||newNotes[i][1]!==b.s&&i!==id)continue;
 let n=newNotes[i],title=norm(n[2]),body=new Set(norm(n.slice(2,5).join(' ')).split(/ +/));
 let matches=terms.filter(w=>body.has(w));if(matches.length<Math.min(terms.length,2)||!matches.length)continue;
 let score=(i===id?4:0)+(b?.g===n[0]?1:0)+matches.length+matches.filter(w=>title.split(' ').includes(w)).length*2;
 if(score>high&&(matches.length>=2||i===id||title.split(' ').includes(terms[0]))){high=score;pick=i}
 }
 if(pick==null)return false;
 const [g,s,title,idea,example]=newNotes[pick];output(el,title,[idea,example],'Related study note · Class '+g+' · '+s);return true
};
function report(){
 let p=$('report5');p.replaceChildren();let top=add(p,'div','','apart');add(top,'h2','Learner & family report');click(top,'Print report',()=>window.print());
 let group=add(p,'div','','links');
 for(let i=1;i<=6;i++){let suffix=i===1?'':'-'+i;click(group,'Learner '+i,()=>{if(suffix===learnerKey)return;if(write('luma-slot',suffix))location.reload()},suffix===learnerKey)}
 add(p,'p','Switch learners on this device to keep results separate. Anyone using this browser can see these profiles. Use the print option to share a progress report with a teacher.');
 const table=add(p,'table',''),head=add(table,'tr','');for(let t of ['Class','Subject','Passed','Attempts'])add(head,'th',t);
 let todo=[],data=[];
 for(let ids of Object.values(grouped)){
 let [g,s]=newNotes[ids[0]],tried=ids.filter(i=>marks[i]);
 if(!tried.length)continue;
 let passed=tried.filter(i=>marks[i].passed).length,attempts=tried.reduce((n,i)=>n+marks[i].attempts,0);
 let r=add(table,'tr','');for(let t of [g,s,passed+' / '+ids.length,attempts])add(r,'td',t);
 data.push([g,s,passed,ids.length,attempts]);
 todo.push(...tried.filter(i=>!marks[i].last))
 }
 if(!data.length){table.hidden=true;add(p,'p','Answer a study note’s quick check to see results by subject.')}
 else click(p,'Save CSV',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([['Class,Subject,Passed,Available,Attempts',...data.map(r=>r.join(','))].join('\n')],{type:'text/csv'}));a.download='Luma-progress.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)});
 if(todo.length){add(p,'h3','Review together');for(let i of todo)click(p,newNotes[i][2],()=>goNote(i))}
}
window.familyReport=report;
window.studyDeck=(p,pg,pdf=true,offset=0)=>{
 const entries=pg.flatMap((text,n)=>text.replace(/\s+/g,' ').split(/(?<=[.!?।])\s+/u).filter(s=>s.length>42&&s.length<275).map(s=>[offset+n+1,s])).slice(0,4000);
 const freq=new Map();
 const terms=s=>(s.toLowerCase().match(/[\p{L}\p{M}]{5,}/gu)||[]).filter(t=>!['their','which','where','there','these','those','about','through','would','should','other','because','could','after','before','under','first','second','between','figure','chapter'].includes(t));
 for(let [,s] of entries)for(let t of new Set(terms(s)))freq.set(t,(freq.get(t)||0)+1);
 const pairs=[...freq].sort((a,b)=>b[1]-a[1]).slice(0,25);
 const chosen=[],used=new Set();
 for(let [t] of pairs){
  let row=entries.find(([n,s])=>!used.has(s)&&terms(s).includes(t));if(!row)continue;
  chosen.push([...row,t]);used.add(row[1]);if(chosen.length>=8)break
 }
 p.replaceChildren();if(!chosen.length){add(p,'p','Search the text below. Longer passages also support revision cards.');return}
 const head=add(p,'h3','Revision cards from your file');
 const card=add(p,'div','','example5'),text=add(card,'p',''),tools=add(card,'div','','links');let k=0;
 function draw(){let [n,s,t]=chosen[k];head.textContent='Revision '+(k+1)+' / '+chosen.length+(pdf?' · PDF page ':' · Section ')+n;
 text.textContent=s.replace(new RegExp(t,'giu'),'______');tools.replaceChildren();click(tools,'Reveal missing word',()=>{text.textContent=s});click(tools,'Read aloud',()=>narrate(s));click(tools,'Next card',()=>{k=(k+1)%chosen.length;draw()})}draw()
};
})();
