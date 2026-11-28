import { pathToFileURL } from "node:url";

// Fictional simple CSV schema: one shift, one validated total.
const rows = {
  old: "shift_id,minutes\n0007,165",
  next: "shift_id,worked_minutes\n0007,165",
  broken: "shift_id,worked_minutes\n0007,150",
};
export function rehearse({ fail = false, initial = false, target = "local-fixture" } = {}) {
  if (target !== "local-fixture") throw new Error("This rehearsal cannot target a live environment");
  let flag = initial;
  const original = flag;
  const trail = [];
  const parse = (csv, expectedColumn) => {
    const [header, data] = csv.split("\n").map(s => s.split(","));
    if (header.join(",") !== "shift_id," + expectedColumn || data[0] !== "0007" || !/^\d+$/.test(data[1])) {
      throw new Error("Unexpected fixture");
    }
    return Number(data[1]);
  };
  if (initial) throw new Error("Known-good staging fixture must start on the old parser");
  const baseline = parse(rows.old,"minutes");
  if (baseline !== 165) throw new Error("Baseline total mismatch");
  trail.push({ step: "baseline", minutes: baseline, flag });
  flag = true;
  trail.push({ step: "staging-enable", flag });
  try {
    const minutes = parse(fail ? rows.broken : rows.next, "worked_minutes");
    trail.push({ step: "candidate", minutes, flag });
    if (minutes !== baseline) throw new Error("Candidate total mismatch");
    trail.push({ step: "staging-pass", flag });
  } catch (err) {
    flag = original;
    const minutes = parse(rows.old,"minutes");
    trail.push({ step: "rollback-verified", flag, minutes, reason: err.message });
  }
  return trail;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(rehearse({fail:process.argv.includes("--fail")}),null,2));
}
