import { spawnSync } from 'node:child_process';
import { evaluateFixture } from './consumer.mjs';

const flag = 'csv_parser_v2';
const env = process.env;
const project = 'FlagGuard CSV Demo';
const args = process.argv.slice(2);
const scenario = args[0] ?? 'regression';
if (!['good','regression'].includes(scenario) || args[1] !== '--approve-disposable-development' ||
    !env.FLAGGUARD_DEV_ENVIRONMENT || !env.FLAGGUARD_ORGANISATION) {
  console.error('Provide the verified disposable Development SDK environment and organisation; explicit approval argument required.');
  process.exit(1);
}
const localCLI = env.FLAGGUARD_CLI ?? 'flagsmith';
function run(parts, context=[], json=true) {
  const p=spawnSync(localCLI,[...parts,...context,'--no-input',...(json?['--json']:[])],{encoding:'utf8',timeout:18000});
  if(p.error || p.status!==0) throw Error('Flagsmith command did not complete: '+parts.slice(0,2).join(' '));
  return json?JSON.parse(p.stdout):null;
}
const target=['--organisation',env.FLAGGUARD_ORGANISATION,'--project',project];
const scoped=[...target,'--environment',env.FLAGGUARD_DEV_ENVIRONMENT];
const inv=run(['environment','list'],target);
if(!Array.isArray(inv) || inv.filter(e=>e?.name==='Development' && e.api_key===env.FLAGGUARD_DEV_ENVIRONMENT).length!==1)
  throw Error('Flagsmith did not verify the named Development environment and SDK key');
function observe(expected) {
  const configured=run(['flag','get',flag],scoped);
  const effective=run(['evaluate',flag],['--environment',env.FLAGGUARD_DEV_ENVIRONMENT]);
  if(configured.enabled!==expected || effective.enabled!==expected || effective.name!==flag)
    throw Error('Configured and SDK-visible states did not agree with expectation');
  return effective;
}
const baseline=evaluateFixture(observe(false),scenario);
if (!baseline.pass) throw Error('Legacy fixture failed');
console.log(JSON.stringify({step:'baseline',...baseline}));
try {
  run(['flag','update',flag,'--enable'],scoped,false);
  const candidate=evaluateFixture(observe(true),scenario);
  console.log(JSON.stringify({step:'candidate',...candidate}));
  if (candidate.pass !== (scenario==='good')) throw Error('Unexpected candidate outcome');
} finally {
  try {
    run(['flag','update',flag,'--disable'],scoped,false);
    const restored=evaluateFixture(observe(false),scenario);
    if(!restored.pass) throw Error('Legacy totals did not recover');
    console.log(JSON.stringify({step:'rollback-verified',...restored}));
  } catch {
    console.error('Restoration unverified. Check only the approved Development flag. Do not continue rollout.');
    process.exitCode=3;
  }
}
