import test from 'node:test';
import assert from 'node:assert/strict';
import {initial, update, ready} from '../src/logic/swift.js';

const start=()=>update(initial(),'next');
const inspected=()=>update(update(start(),'inspect',1),'inspect',0);
const balcony=()=>update(update(inspected(),'choose',2),'next');
const put=(s,item,pot)=>update(update(s,'select',item),'place',pot);
const check=items=>update(items.reduce(put,balcony()),'check');
const garden=()=>update(check([1,0,2]),'next');

test('inspect both views in either order before a decision',()=>{
  for (const i of [0,1]) {
    let s=start();
    assert.equal(update(s,'choose',2),s);
    s=update(update(s,'inspect',i),'inspect',i);
    assert.equal(update(s,'choose',2),s);
    assert.equal(update(s,'next'),s);
    s=update(s,'inspect',1-i);
    assert.ok(ready(update(s,'choose',2)));
  }
});
test('maintenance responses explain risk, allow retry and lock success',()=>{
  let s=inspected();
  for (const [i,status] of ['retry','caution','success'].entries()) {
    s=update(s,'choose',i);
    assert.equal(s.status,status);
    assert.equal(ready(s),i===2);
    assert.ok(s.feedback);
  }
  assert.equal(update(s,'choose',0),s);
  assert.deepEqual(update(s,'next'),balcony());
});
test('all distinct pot orders need three flowering seasons',()=>{
  let accepted=0;
  for (let a=0;a<5;a++) for (let b=0;b<5;b++) for(let c=0;c<5;c++) {
    if (new Set([a,b,c]).size!==3) continue;
    const s=check([a,b,c]);
    assert.equal(ready(s),Math.max(a,b,c)===2);
    assert.equal(s.status,s.slots.includes(4)?'retry':s.slots.includes(3)?'caution':'success');
    if (ready(s)) accepted++;
    else assert.equal(update(s,'next'),s);
  }
  assert.equal(accepted,6);
});
test('reject duplicates, require Check, remove, replace and reset',()=>{
  let s=put(balcony(),0,1);
  assert.equal(update(s,'select',0),s);
  assert.equal(update(s,'check'),s);
  s=update(s,'place',1);
  assert.deepEqual(s.slots,[null,null,null]);
  s=put(put(check([3,4,2]),0,0),1,1);
  assert.equal(ready(s),false);
  s=update(s,'check');
  assert.ok(ready(s));
  assert.equal(update(s,'check'),s);
  assert.deepEqual(update(s,'reset'),balcony());
});
test('garden cautions are not successes, Back preserves decisions, restart clears',()=>{
  let s=garden();
  for(const i of [0,1,0,2]){
    s=update(s,'respond',i);
    assert.equal(s.status,['retry','caution','success'][i]);
    assert.equal(ready(s),i===2);
    assert.deepEqual(update(update(s,'back'),'next'),s);
  }
  const done=update(s,'next');
  assert.equal(done.stage,4);
  assert.equal(update(done,'next'),done);
  assert.deepEqual(update(done,'restart'),initial());
});
test('invalid and obsolete actions cannot advance',()=>{
  for(const s of [start(),inspected(),balcony(),garden()]) {
    for(const action of ['inspect','choose','select','place','respond','catch'])
      for(const n of [-1,8,0.1,'1',null]) assert.equal(update(s,action,n),s);
    assert.equal(update(s,'next'),s);
  }
});
