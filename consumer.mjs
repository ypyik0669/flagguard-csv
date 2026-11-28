import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
export function evaluateFixture(snapshot, scenario = 'good') {
  if (typeof snapshot?.enabled !== 'boolean') throw new Error('SDK did not return an explicit enabled boolean');
  if (!['good','regression'].includes(scenario)) throw new Error('Unknown fixture');
  const parser = snapshot.enabled ? 'candidate' : 'legacy';
  const csv = parser === 'legacy' ? 'shift_id,minutes\n0007,165'
    : 'shift_id,worked_minutes\n0007,' + (scenario === 'regression' ? '150' : '165');
  const [[id, field], [shift, minutes]] = csv.split('\n').map(line => line.split(','));
  if (id !== 'shift_id' || shift !== '0007' || field !== (snapshot.enabled ? 'worked_minutes' : 'minutes'))
    throw new Error('Bad fixture schema');
  return { enabled:snapshot.enabled, parser, minutes:Number(minutes), expected:165, pass:Number(minutes)===165 };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = evaluateFixture(JSON.parse(readFileSync(0,'utf8')), process.argv[2]);
  console.log(JSON.stringify(result));
  process.exitCode = result.pass ? 0 : 2;
}
