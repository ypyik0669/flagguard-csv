import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateFixture } from './consumer.mjs';
test('consumer resolves its parser from the explicit SDK boolean',()=>{
  assert.equal(evaluateFixture({enabled:true}).parser,'candidate');
  assert.equal(evaluateFixture({enabled:false}).parser,'legacy');
});
test('regression affects the candidate only, and recovery returns 165',()=>{
  assert.equal(evaluateFixture({enabled:true},'regression').minutes,150);
  assert.equal(evaluateFixture({enabled:true},'regression').pass,false);
  assert.equal(evaluateFixture({enabled:false},'regression').minutes,165);
  assert.equal(evaluateFixture({enabled:false},'regression').pass,true);
});
test('missing or ambiguous SDK data stops instead of defaulting',()=>{
  assert.throws(()=>evaluateFixture({enabled:'false'}),/explicit enabled/);
  assert.throws(()=>evaluateFixture({}),/explicit enabled/);
});
