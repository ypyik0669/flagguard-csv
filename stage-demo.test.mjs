import { mkdtempSync, writeFileSync, readFileSync, chmodSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { test } from 'node:test';

function fixture(fn) {
  const dir = mkdtempSync(join(tmpdir(),'flagguard-test-'));
  try {
    const fake = join(dir,'flagsmith');
    const state=join(dir,'state');
    writeFileSync(state,'false');
    writeFileSync(fake,`#!/usr/bin/env node
const fs=require('node:fs'); const a=process.argv.slice(2); const s=process.env.TEST_FLAG_STATE;
let on=fs.readFileSync(s,'utf8')==='true';
if(a[0]==='environment') console.log(JSON.stringify([{name:'Development',api_key:'dev-key'}]));
else if(a[1]==='update') {
  fs.writeFileSync(s,a.includes('--enable')?'true':'false');
  if(a.includes('--enable') && process.env.TEST_WRITE_ERROR==='yes') process.exit(1);
} else console.log(JSON.stringify({name:'csv_parser_v2',enabled:on}));
`);
    chmodSync(fake,0o700);
    const run=(extras={})=>spawnSync(process.execPath,['stage-demo.mjs','regression','--approve-disposable-development'],{encoding:'utf8',env:{...process.env,FLAGGUARD_CLI:fake,FLAGGUARD_DEV_ENVIRONMENT:'dev-key',FLAGGUARD_ORGANISATION:'fixture-org',TEST_FLAG_STATE:state,...extras}});
    fn(run,()=>readFileSync(state,'utf8'));
  } finally { rmSync(dir,{recursive:true,force:true}); }
}
test('candidate regression restores staging',()=>fixture((run,state)=>{
  const r=run();assert.equal(r.status,0,r.stderr);
  assert.match(r.stdout,/"minutes":150/);assert.match(r.stdout,/"step":"rollback-verified"/);
  assert.equal(state(),'false');
}));
test('ambiguous write failure still restores staging',()=>fixture((run,state)=>{
  const r=run({TEST_WRITE_ERROR:'yes'});assert.notEqual(r.status,0);
  assert.match(r.stdout,/"step":"rollback-verified"/);assert.equal(state(),'false');
}));
test('a mismatched environment is rejected without a write',()=>fixture((run,state)=>{
  const r=run({FLAGGUARD_DEV_ENVIRONMENT:'wrong-key'});assert.notEqual(r.status,0);
  assert.match(r.stderr,/did not verify/);assert.equal(state(),'false');
}));
