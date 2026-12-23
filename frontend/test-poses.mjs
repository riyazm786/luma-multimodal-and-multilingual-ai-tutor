import assert from 'node:assert/strict';
import {classify,features,tally} from './public/studio/pose.mjs';
for (const [pattern,expected] of [['1111','Open palm'],['0000','Fist'],['1100','Two fingers'],['1000','Index finger'],['0101','Other']]) {
 let pts=Array.from({length:21},()=>({x:.5,y:.85,z:0}));
 [5,9,13,17].forEach((k,i)=>{pts[k].y=.55;pts[k+1].y=.42;pts[k+3].y=pattern[i]==='1'?.18:.68});
 assert.equal(classify(pts),expected);assert.equal(features(pts).flat().length,63)
}
assert.equal(classify(null),'No hand');
assert.deepEqual(tally([{expected:'Fist',predicted:'No hand'}])[1],{expected:'Fist',n:1,hits:0});
console.log('PASS: six synthetic landmark cases, feature dimensions and missed-detection scoring. No webcam used.')
