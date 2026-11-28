# Live acceptance checklist (draft; not run)

Scope: one disposable Flagsmith project, one isolated staging environment, one fictional CSV row. Never use production, credentials from an existing work project, real time records, or a paid trial. Do not print credentials or include configuration containing them in a public repository or video. Do not use --yes or --persist.

1. Verify the CLI version, its resolved project and explicit environment without printing secrets. Confirm that the environment key resolves uniquely to the disposable project and environment; stop before writes on mismatch.
2. With `flag get`, read the configured flag. Separately, with `evaluate`, read what the app's SDK resolves. Require both disabled, no experiment/overrides, and old fixture 165 minutes. Abort on disagreement or ambiguous output.
3. Record the original enabled state. Confirm the named disposable target, then use the CLI to enable the dedicated candidate flag. Evaluate again, require effective enabled, and run the candidate. Healthy candidate gives 165 minutes. A deliberately bad fixture gives 150 and must trigger restoration of the saved flag state.
4. After restoring the state, confirm both configured and effective enabled=false and rerun the old fixture. Use the effective JSON boolean, not `evaluate --test`, which treats disabled as failure. Do not present success if either observation is unavailable, invalid, disagrees or the old result is not 165.
5. Leave the isolated environment disabled after either scenario. Show sanitized evidence: target alias, configured/effective states, expected and actual total, and outcome. This is still a prototype until the actual Flagsmith CLI and the final demonstration have been run.

Official CLI reference:
- https://flagsmith.github.io/flagsmith-cli/flag/get/
- https://flagsmith.github.io/flagsmith-cli/evaluate/
- https://flagsmith.github.io/flagsmith-cli/flag/update/
