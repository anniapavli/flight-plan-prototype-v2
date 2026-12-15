import test from 'node:test';
import assert from 'node:assert/strict';
import {missionFor} from '../src/logic/arch.js';

import fs from 'node:fs';

test('shared arch offers promises and mobile without a second collection',()=>{
  const html=fs.readFileSync('index.html','utf8');
  const arch=html.slice(html.indexOf('<section id="arch"'),html.indexOf('<section id="handoff"'));
  assert.match(arch,/Both birds need food/);
  assert.match(arch,/arch-promise/);
  assert.match(arch,/Continue on Mobile/);
  assert.doesNotMatch(html,/data-earned|card-detail|find-cards|class="profiles"|<a\s+href=/);
});

test('mobile routes select only supported birds',()=>{
  assert.equal(missionFor('#mobile'),null);
  assert.equal(missionFor('#mobile/woodpecker'),'woodpecker');
  assert.equal(missionFor('#mobile/swift'),'swift');
  assert.equal(missionFor('#mobile/unknown'),null);
});
