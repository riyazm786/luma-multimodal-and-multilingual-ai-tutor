import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {symbols,raised} from './public/studio/gesture.mjs';
function palm(x,y=.55){
 const h=Array.from({length:21},()=>({x,y}));
 h[0].y=y+.14;
 for(const [i,dx] of [[4,-.19],[8,-.08],[12,-.03],[16,.03],[20,.08]])h[i]={x:x+dx,y:y-.15};
 return h
}
const space=[palm(.5)],ask=[palm(.23),palm(.77)],undo=[palm(.42),palm(.58)];
undo[0][0].x=.58;undo[1][0].x=.42;
for(const [pose,command,hold] of [[space,'Space',600],[undo,'Undo',800],[ask,'Ask',1500]]){
 const detect=symbols();
 for(let t=0;t<hold;t+=100){
  const g=detect(pose,t);assert(g.block&&!g.emit);assert.equal(g.action,command)
 }
 assert(detect(pose,hold).emit);
 assert(!detect(pose,hold+800).emit);
 detect([],hold+900);detect([],hold+1300);
 assert.equal(detect(pose,hold+1400).progress,0)
}
assert.equal(raised([palm(.4,.89)]).length,0);
const narrow=palm(.5);narrow[20].x=narrow[8].x+.05;
assert(!symbols()([narrow],0).block);
let node=()=>({style:{},dataset:{},append(){},add(){},replaceChildren(){}}),nodes={},$=k=>nodes[k]??=node();
const env={$,window:{},document:{createElement:node},backend:false,newNotes:[],tr:x=>x,output:(el,t,lines)=>{el.title=t;el.lines=lines}};
vm.runInNewContext(fs.readFileSync(new URL('./public/studio/extra7.js',import.meta.url),'utf8'),env);
const conv=env.window.convert7;
assert.equal(conv('what is binary number of 65').answer,'1000001');
assert.equal(conv('binary 1000001 to decimal').answer,'65');
assert.equal(conv('convert 255 to hexadecimal').answer,'FF');
assert.equal(conv('binary 102 to decimal').error?.startsWith('Check'),true);
for(let i=0;i<=1024;i++)assert.equal(conv(i+' in binary').answer,i.toString(2));
let e=node();env.window.special7('Mughal family tree',e);assert.equal(e.lines.length,6);
assert.match(e.lines[5],/Aurangzeb/);
console.log('V7 passed. Number conversions, six historical frames, raised and lowered landmarks, ASK, SPACE, UNDO, duplicate lock and release.');
