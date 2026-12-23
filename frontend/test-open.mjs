import vm from 'node:vm';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const env={window:{},lang:0,document:{createElement:node},$:node,schoolMode:()=>2,output:(el,title,lines)=>{el.title=title;el.lines=lines},AbortSignal};
function node(){return {style:{},dataset:{},append(){},replaceChildren(){}}}
const load=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
for(const file of ['topics','curious'])vm.runInNewContext(load('./public/studio/'+file+'.js'),env);
const tests=JSON.parse(load('../results/topics.json')).test;
for(let [q,y,p] of tests)assert.equal(env.window.matchTopic(q),p,q);
for(let i=0;i<4;i++){
 env.lang=i;
 for(let q of ['What is trading?','What is deep learning?','Class 7 maths · Integers','Class 7 English · Adjectives']){
 const el=node();assert.equal(env.window.curiousAnswer(q,el),true);assert.ok(el.lines.length>=3);
 if(q.includes('trading'))assert.match(el.lines.join(' '),/₹90/);
 }
}
assert.equal(env.window.curiousAnswer('2 + 3',node()),false);
env.lang=0;
assert.equal(await env.window.deviceAnswer('What is light?',node(),1),false);
let destroyed=false;
env.window.LanguageModel={availability:async()=>'available',create:async()=>({prompt:async()=>'First. Second.',destroy:()=>destroyed=true})};
let el=node();el.seq=5;
assert.ok(await env.window.deviceAnswer('Explain',el,5));assert.equal(el.lines.length,2);assert.ok(destroyed);
el.lines=null;await env.window.deviceAnswer('Old',el,4);assert.equal(el.lines,null);
console.log('PASS: 20 topic predictions agree with Python, 16 sample/language pairs, mocked device AI fallback, cleanup and stale input.');

