import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,ready,update} from '../src/logic/woodpecker.js';

const start = () => update(initial(),'next');
const plant = (s,item,spot) => update(update(s,'select',item),'place',spot);
const check = (a,b) => update(plant(plant(start(),a,0),b,1),'check');
const inspect = (s,i) => update(update(s,'look',i),'inspect');
const resolve = (s,i) => update(inspect(s,i),'choose',i===2?2:0);
const plans = () => update([2,0,1].reduce(resolve,update(check(0,1),'next')),'next');

test('only two different food plants pass in either order after checking',()=>{
  for (let a=0;a<4;a++) for (let b=0;b<4;b++) {
    const s=check(a,b);
    assert.equal(ready(s),a+b===1);
    assert.equal(update(s,'next').stage,a+b===1?2:1);
    if(a===b) assert.equal(s.slots[1],null);
    else if(!ready(s)) assert.equal(s.status,'retry');
  }
});
test('remove, replace, retry and reset both slots',()=>{
  let s=check(2,3);
  s=update(s,'place',1);
  assert.deepEqual(s.slots,[2,null]);
  assert.equal(update(s,'check').restored,false);
  s=plant(plant(s,1,0),0,1);
  assert.equal(ready(s),false);
  s=update(s,'check');
  assert.equal(s.restored,true);
  assert.deepEqual(update(s,'reset'),start());
});
test('each tree requires inspection and an appropriate independent decision',()=>{
  let s=update(check(1,0),'next');
  for (const i of [2,1,0]) {
    s=update(s,'look',i);
    assert.equal(update(s,'choose',0),s);
    s=update(s,'inspect');
    for (const n of [0,1,2]) {
      const r=update(s,'choose',n);
      assert.equal(r.resolved[i],n===(i===2?2:0));
      assert.ok(r.feedback);
    }
    assert.equal(update(s,'next'),s);
    s=resolve(s,i);
    assert.equal(update(s,'choose',1),s);
  }
  assert.ok(ready(s));
});
test('plans need all inspections and retry after original or partial footprint',()=>{
  let s=inspect(plans(),2);
  assert.equal(update(s,'respond',2),s);
  s=inspect(inspect(s,0),1);
  assert.equal(update(s,'respond',2),s);
  for (const i of [0,1,2]) {
    assert.equal(update(s,'next'),s);
    s=update(update(s,'look',i),'respond',i);
    assert.equal(s.status,['retry','caution','success'][i]);
  }
  assert.equal(update(s,'respond',2),s);
  s=update(s,'next');
  assert.equal(s.stage,4);
  for(let i=0;i<4;i++) s=update(s,'back');
  for(let i=0;i<4;i++) s=update(s,'next');
  assert.equal(s.stage,4);
  assert.deepEqual(update(s,'restart'),initial());
});
test('out of range and unrelated actions cannot progress',()=>{
  for(const s of [start(),update(check(0,1),'next'),plans()])
    for(const key of ['look','choose','select','place','respond'])
      for(const n of [-1,9,'0',null]) assert.equal(update(s,key,n),s);
});
