import {readFileSync, readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const dir=new URL('./public/studio/',import.meta.url);
const read=f=>readFileSync(new URL(f,dir));
const context={window:{}};
vm.runInNewContext(read('lex10.js').toString(),context);
const map=context.window.islKeys10;
assert.equal(Object.keys(map).length,565);
assert.equal(readdirSync(new URL('isl10/',dir)).length,565);
for(const key of Object.keys(map)){
 assert.match(key,/^[a-z]+$/);
 const file=read('isl10/'+key+'.mp4');
 assert.ok(file.includes(Buffer.from('moov'))&&file.includes(Buffer.from('mdat'))&&file.includes(Buffer.from('avc1')),key)
}
for(const k of ['earth','sun','moon','star','day','night'])assert.ok(map[k]);
const bundle=read('classroom11.js').toString();
for(const n of ['lex10','follow10','movie','reader','school','depth','notes'])assert.ok(bundle.includes(read(n+'.js').toString()));
console.log('Passed clip inventory, MP4 container checks, six demonstration words and source bundle parity. No linguistic review implied.');

assert.ok(!/youtube|youtu\.be/i.test(bundle));
