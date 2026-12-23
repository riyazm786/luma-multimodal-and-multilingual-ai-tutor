import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
let src=f=>fs.readFileSync(new URL('./public/studio/'+f+'.js',import.meta.url),'utf8');
let db=vm.runInNewContext(src('school-data')+';schoolData');
for(let g=1;g<=12;g++)assert.ok(db.books.some(b=>b.g===g&&b.rows.length));
for(let g of [9,10])for(let k of ['Mathematics','Science','Tamil','Kannada'])assert.ok(db.cb[g].some(([s])=>s===k));
for(let b of db.books){assert.ok(b.rows.length&&b.t&&b.s);for(let [t,u] of b.rows){assert.ok(t);if(u)assert.ok(u.startsWith('/storage/'))}}
assert.match(db.books.find(b=>b.a===166).rows[7][0],/Water/);
let nodes={},$=id=>nodes[id]??={append(){},add(){}},w={camOn:true},clock=0,typed=[];
w.writeLetter=k=>typed.push(k);
let ctx={window:w,$,Option:class{},document:{createElement:()=>({append(){}})},performance:{now:()=>clock}};
vm.runInNewContext(src('words'),ctx);
$('motions').open=true;$('motions').ontoggle();
function perform(k,dir){
 $('motionWord').value=k;$(k?'teachMotion':'readMotion').onclick();
 for(let j=0;j<=35;j++){
 clock+=100;
 const hand=Array.from({length:21},(_,i)=>({x:.3+dir*(j-12)*.012,y:.55-i*.012}));
 w.motionFrame([hand],clock,640,480)
 }
}
for(let i=0;i<2;i++){perform('happy',1);perform('sad',-1)}
perform('',-1);assert.equal(typed.length,0);$('acceptMotion').onclick();assert.deepEqual(typed,['sad']);
perform('',1);$('acceptMotion').onclick();assert.deepEqual(typed,['sad','happy']);
$('clearMotion').onclick();$('readMotion').onclick();assert.match($('motionNote').textContent,/Teach/);
const notes=vm.runInNewContext(src('notes')+';newNotes');
const scenes=vm.runInNewContext(src('scenes')+';lessonScenes');
assert.equal(scenes.length,31);
assert.equal(scenes.reduce((n,v)=>n+v[1].length,0),102);
assert.match(scenes[6][1][2].title,/Bulb/);
assert.equal(notes.filter(v=>v[0]===5).length,59);
assert.ok(notes.every(v=>v.length===8&&v.every(Boolean)&&v[6]!==v[7]));
$('player').addEventListener=()=>{};$('home5').lastElementChild={append(){}};
let shell={window:{},$,schoolData:db,learnerKey:'',newNotes:notes,document:ctx.document};
vm.runInNewContext(src('depth'),shell);
Object.assign(shell,{tr:a=>a,output:(el,title,lines)=>Object.assign(el,{title,lines})});
vm.runInNewContext(src('teach8'),shell);
assert.equal(notes.length,232);
const ganga=db.books.find(b=>b.c==='ihga1'),maths=db.books.find(b=>b.c==='bejm1');
assert.equal(ganga.ids.length,12);
assert.equal(maths.ids.length,11);
let el={dataset:{}};
const curiosity=db.books.find(b=>b.c==="hecu1");assert.equal(curiosity.ids.length,13);const grade7=db.books.find(b=>b.c==='gecu1'),grade10=db.books.find(b=>b.c==='jesc1');assert.equal(grade7.ids.length,12);assert.equal(grade10.ids.length,13);for(let b of [ganga,maths,curiosity,grade7,grade10]) for(let i=0;i<b.ids.length;i++){
 assert.ok(shell.window.explain8(el,'summary',b,i));
 assert.equal(el.lines[0],notes[b.ids[i]][3]);
}
assert.ok(shell.window.explain8(el,'लेखक कौन हैं?',ganga,0));
assert.match(el.lines[0],/प्रेमचंद/);
assert.ok(shell.window.pi8(el,'explain pie number formation in example'));
assert.match(el.lines[3],/31.4159 ÷ 10/);
assert.equal(shell.window.pi8(el,'apple pie'),false);
assert.ok(shell.window.pi8(el,'pi radius 7'));
assert.equal(el.dataset.visual,'circle8|14');
for(let g=1;g<=10;g++)for(let s of ['Science','Social Science','English','Hindi','Mathematics','Kannada'])assert.ok(db.books.find(b=>b.g===g&&b.s===s&&b.ids?.length),g+s);
for(let b of db.books.filter(b=>b.ids))assert.equal(b.ids.length,b.rows.length,b.t);
assert.equal(new Set(db.books.flatMap(b=>b.ids||[])).size,notes.length);
assert.equal(db.books.find(b=>b.g===5&&b.s==='Kannada').ids.length,8);
assert.ok(db.books.find(b=>b.g===5&&b.s==='Physical Education'));
shell.window.studyDeck({replaceChildren(){},append(){}},['The sunlight helps plants make sugars. Green plants absorb water from the soil.']);
vm.runInNewContext(src('school').replace('window.schoolContext=label;', 'window.probe=(p,q)=>{pages=p;return passages(q)};window.schoolContext=label;'),shell);
const probe=shell.window.probe;
assert.equal(probe(['Red flower.','Plants need sunlight.'],'Why do plants need sunlight?')[0].i,2);
assert.equal(probe(['Ice is cold.'],'Where is the moon?').length,0);
console.log('School tests passed. Twelve classes, 232 graded notes, 102 visual scenes, subject links, chapter rows, page retrieval, two synthetic motions, confirmation and clearing. No webcam or model service used.');

