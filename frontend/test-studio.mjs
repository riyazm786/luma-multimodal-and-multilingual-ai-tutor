import assert from 'node:assert/strict';
import {solve} from './public/studio/math.mjs';
import {groups,keys,token,latch,oneWord,match} from './public/studio/sign-engine.mjs';
import {features,classify} from './public/studio/pose.mjs';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const calculations={'36 ÷ (3 + 3)':'6','2x + 5 = 17':'x = 6','3x-4=2x+1':'x = 5','2(x+4)=10':'x = 1','-2^2':'-4','(1/3)+(1/6)':'1/2','25% of 144':'36','0.1+0.2':'3/10','(3+5) × 4':'32','8 x 7':'56','12-6/2':'9','3/4 ÷ 1/2':'3/2','x/2=7':'x = 14','2^3^2':'512'};
for(const [q,r] of Object.entries(calculations))assert.equal(solve(q).result,r,q);
for(const q of ['4/0','2/','3+(','1.2.3','x*x=9','x=x','x=x+1','2^100000','0^0'])assert.throws(()=>solve(q),q);
assert.equal(solve('How does the water cycle work?'),null);
assert.equal(['I','Space','am','Space','happy'].reduce(token,''),'I am happy');
assert.equal(['I','Space','A','M','Space','happy'].reduce(token,''),'I AM happy');
function possible(xs){return xs.length<=1?xs:groups(xs).flatMap(possible)}
assert.deepEqual(possible(keys),keys);
const check=latch();let events=[];
for(let t=0;t<=4000;t+=50){const e=check(t>=1800&&t<2250?null:'I',t);if(e.emit)events.push(e.emit)}
assert.deepEqual(events,['I','I']);
const example=pattern=>{
 const hand=Array.from({length:21},()=>({x:.5,y:.85,z:0}));
 [5,9,13,17].forEach((k,i)=>{hand[k].y=.55;hand[k+1].y=.42;hand[k+3].y=pattern[i]==='1'?.18:.68});
 hand[2].y=.59;hand[4].y=.59;return hand
};
for(const [pattern,thumb,k] of [['0000',.2,'good'],['0000',.96,'bad'],['1001',.59,'sad'],['0001',.59,'sleep'],['0000',.59,null]]){
 let x=example(pattern);x[4].y=thumb;assert.equal(oneWord(x,classify(x)),k)
}
let bank=new Map([['happy',features(example('1100')).flat()]]);
assert.equal(match(example('1100'),bank),'happy');assert.equal(match(example('0011'),bank),null);
let source=['lessons','tutor','art'].map(x=>readFileSync(new URL('./public/studio/'+x+'.js',import.meta.url),'utf8')).join('\n');
const rows=vm.runInNewContext(source+';lessons.flatMap((topic,i)=>topic.l.map((l,j)=>[l.length,...[0,1,2].map(n=>diagram(i,n,j))]))');
assert.equal(rows.length,20);for(const [length,...images] of rows){assert.equal(length,8);for(const svg of images)assert.ok(!svg.includes('undefined')&&svg.endsWith('</svg>'))}
console.log('Passed 14 arithmetic/equation examples and 9 invalid cases, all keyboard paths, release gate, synthetic word poses, personal match and 60 illustrated steps in 4 languages.');
