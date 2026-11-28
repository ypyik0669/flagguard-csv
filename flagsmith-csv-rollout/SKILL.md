---
name: flagsmith-csv-rollout
description: Rehearse a CSV schema migration behind a Flagsmith CLI flag. Use when validating a candidate parser against a known total in disposable staging and proving rollback at the SDK boundary.
---

Use only a dedicated disposable staging project. Never touch production, change segments, or persist identities. For the live checklist and evidence format, read [references/live-acceptance.md](references/live-acceptance.md).

1. Confirm the intended project, environment and flag. Read both the configured state (`flagsmith flag get`) and effective state (`flagsmith evaluate`). Abort if either is ambiguous or already enabled. Confirm the legacy fixture yields 165 minutes.
2. Explain the target and expected changes; obtain approval for the disposable staging write. With the documented Flagsmith CLI, enable only the candidate flag. Verify the effective state before testing the candidate. Keep output to the total, flag state and verdict.
3. If the result differs from 165 minutes, the CLI fails, or the outcome is unclear after enabling, attempt to restore the saved state. Always restore after the rehearsal, including a passing run. Never use `evaluate --test` to assert the disabled state.
4. Report rollback only when both reads say disabled and the legacy fixture returns 165 minutes. If any check cannot complete, report restoration as unverified. Do not output keys or use a production target to diagnose discrepancies.
