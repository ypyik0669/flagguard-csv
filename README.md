# FlagGuard CSV

A Flagsmith Agent Skill for a testable CSV-parser release: establish the known total, enable the candidate in a disposable staging environment, compare results, restore, and verify what the consumer actually sees. The fictional shift lasts 165 minutes; an intentionally faulty candidate returns 150.

## Offline rehearsal
Requirements: Node.js 22+; no packages or accounts.
```sh
node --test rehearsal.test.mjs
node rehearsal.mjs --fail
```
The rehearsal uses only an in-memory flag and never touches Flagsmith. Do not present it as a live run.

## Actual Flagsmith demo
Use the [skill](flagsmith-csv-rollout/SKILL.md) and its [live checklist](flagsmith-csv-rollout/references/live-acceptance.md) for a disposable project. Record the CLI version and the observed token count from the same agent run shown in the demo, not an estimate. A live test and the recorded demo are still pending.

## Verified hosted run (28 November 2026)

In a disposable Flagsmith Cloud Development environment, the dashboard performed the scoped on/off changes. The official Flagsmith CLI v2.0.0 evaluated each live state, and the consumer selected its parser from that effective result:

| SDK enabled | Parser | Fictional total | Verdict |
| --- | --- | ---: | --- |
| true | candidate | 150 minutes | regression |
| false, after restoration | legacy | 165 minutes | recovered |

The headless build machine had no supported credential keychain for CLI login, so the hosted run did not exercise the CLI write path. Production was not changed. See the [sanitized evidence](evidence/hosted-development.json).

The optional `stage-demo.mjs` runner uses the CLI for both reads and writes, with a disposable environment guard and an explicit approval argument. The runner's write failure and rollback behaviors were tested against a fake CLI, not live management credentials. Never run it against production or add credentials to this repository.
