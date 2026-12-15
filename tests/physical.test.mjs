import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {attemptMatch,createFoodMatchState,isFoodMatchComplete} from '../src/logic/foodMatch.js';
import {createExploration} from '../src/logic/exploration.js';
import {promises} from '../src/logic/promises.js';
import {birds} from '../src/logic/arch.js';

test('bread cannot fill any slot in either order or change prior progress',()=>{
  const state = attemptMatch(createFoodMatchState(),'acorn','acorn');
  for (const item of ['bread','beetle','berries','acorn',undefined]) {
    for (const pair of [[item,'bread'],['bread',item]]) {
      const next = attemptMatch(state,...pair);
      assert.match(next.feedback,/don’t fit/);
      assert.deepEqual(next.matched,['acorn']);
      assert.equal(isFoodMatchComplete(next),false);
    }
  }
});
for (const items of [['moth','fly','gnat'],['mesh','chimney','turbine']]) {
  test(items.join(', ')+' require three unique first visits, with isolated reset',()=>{
    const progress = createExploration(items);
    const other = createExploration(items);
    assert.equal(progress.visit('unknown'),false);
    for (const item of [...items].reverse()) {
      assert.equal(progress.complete,false);
      assert.ok(progress.visit(item));
      assert.equal(progress.visit(item),false);
    }
    assert.equal(progress.complete,true);
    assert.equal(other.complete,false);
    progress.clear();
    assert.equal(progress.complete,false);
    assert.ok(progress.visit(items[1]));
  });
}
test('promise cards have five distinct local fronts and approved actions and URLs',()=>{
  const content = fs.readFileSync('v2-spec/CONTENT.md','utf8');
  assert.equal(promises.length,5);
  assert.equal(new Set(promises.map(c=>c.image)).size,5);
  promises.forEach(({title,fact,action,url,image},i)=>{
    assert.ok(content.includes('P0'+(i+1)+' '+title+' — '+fact+' '+action+' '+url));
    assert.ok(fs.existsSync('artwork/v2/'+image));
    assert.ok(image.startsWith('V2_B03_0'+(i+1)));
  });
});
test('Canadian assessments and supplied photo descriptions follow the approved copy',()=>{
  const spec = fs.readFileSync('v2-spec/PHOTOS.md','utf8');
  for(const [id,bird] of Object.entries(birds)){
    assert.ok(bird.status.startsWith(id==='swift'?'Threatened in Canada':'Endangered in Canada'));
    assert.ok(spec.includes('Alt: '+bird.alt));
    assert.ok(fs.existsSync('artwork/v2/photos/'+id+'-real.webp'));
    assert.ok(bird.identification && bird.action);
  }
});
