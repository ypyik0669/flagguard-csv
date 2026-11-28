import { test } from "node:test";
import assert from "node:assert/strict";
import { rehearse } from "./rehearsal.mjs";
test("matches the original minutes for the new schema", () => {
  const t = rehearse();
  assert.equal(t[2].minutes, 165);
  assert.deepEqual(t.at(-1), {step:"staging-pass",flag:true});
});
test("a regression restores the original flag and total", () => {
  const t = rehearse({fail:true});
  assert.equal(t[2].minutes, 150);
  assert.deepEqual(t.at(-1), {step:"rollback-verified",flag:false,minutes:165,reason:"Candidate total mismatch"});
});
test("rejects unrecognized state and refuses any non-fixture target", () => {
  assert.throws(() => rehearse({initial:true}), /Known-good/);
  assert.throws(() => rehearse({target:"production"}), /cannot target/);
});
