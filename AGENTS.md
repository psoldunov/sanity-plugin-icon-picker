<!-- fallow:agent-install v1 authored sha256=76eefba01de30557023dc5a9a3567b9d4aca8115b95d4fe16f90ec874e28c9b5 -->
# AGENTS.md

This file gives coding agents project-specific context. Keep it short and update it when workflows change.

## Project Overview

- Primary app or package: `@psoldunov/sanity-plugin-icon-picker`, a Sanity Studio plugin.
- Main entry points: `src/index.ts` (published API), `package.config.ts`.
- Important directories: `src/components`, `src/configurations` (one file per icon provider), `src/utils`, `test/` (shared mocks).

## Architecture Notes

- Module boundaries:
- Generated or vendored code: `dist/` (build output), the fallow files in `.agents/`, `.claude/`, `.codex/`, `.mcp.json`.
- Sensitive areas:

## Commands

<!-- fallow init prefilled these from package.json; confirm before relying on them -->
- Install: `bun install`
- Build: `bun run build`
- Test: `bun run test` (Vitest)
- Typecheck or lint: `bun run check-types`, `bunx biome check .`, `bun run lint:fallow`

## Fallow

- Before you edit a shared module, check architecture rules with `fallow guard <files>`. Trace callers with `fallow trace <file>:<symbol>` or import paths with `fallow trace --path <from> <to>`. Check exact TypeScript consumers with `fallow dead-code --type-aware --symbol-impact <file>:<export>`.
- Use `fallow audit --format json --quiet` as the end-of-change check before each commit, not mid-task to polish functions.
- When `fallow audit` or `fallow health` flags a function above the complexity threshold, simplify its control flow. Do not extract single-use helpers only to clear the threshold. When a change clears a finding against a base, `fallow audit` reports `cleared_complexity.functions[].expanded_cognitive` with single-use helpers inlined.
- Use `fallow dead-code --format json --quiet`, `fallow dupes --format json --quiet`, and `fallow health --format json --quiet` for targeted checks.
- Use `fallow list --entry-points --format json --quiet` and `fallow list --boundaries --format json --quiet` to inspect project shape.

<!-- generated:task-matrix:start -->
| When the agent is about to... | Run |
|---|---|
| delete an "unused" export or file | `fallow dead-code --trace <file>:<export>` |
| prove a TypeScript symbol's exact consumers before refactoring | `fallow dead-code --type-aware --symbol-impact <file>:<export-or-class.method>` |
| find how one module reaches another | `fallow trace --path <from> <to>` (Reports `reachable: false` instead of failing when no import path exists; type-only hops are reported, not skipped.) |
| delete an "unused" dependency | `fallow dead-code --trace-dependency <name>` |
| migrate a dependency | `fallow trace --dependency <name> --sites` (Counts each imported name, follows one hop through project wrappers, and counts each use that it cannot resolve.) |
| commit or open a PR | `fallow audit --base <ref>` |
| read a diff before approving it | `fallow review --base <ref> --brief` (orientation, never gates: deterministic and always exit 0, unlike the audit row) |
| prioritize refactoring | `fallow health --hotspots --targets` |
| ask who owns code | `fallow health --ownership` |
| check untested-but-reachable code | `fallow health --coverage-gaps` |
| run only the tests a change affects | `fallow list --affected-tests --base <ref>` (Advisory: stdout lists every test file when the diff needs a full run. Keep the full suite in CI.) |
| improve or check the tests of a change | `fallow mutation --plan --base <ref>` (The plan runs no code. Without `--plan`, the command runs the project tests against each mutant, so ask the user first.) |
| consolidate duplication | `fallow dupes --trace dup:<fingerprint>` |
| find feature flags | `fallow flags` |
| check which architecture rules apply to a file before changing it | `fallow guard <files>` |
| check import cycles, boundaries and policy rules after changing code | `fallow architecture` |
| surface security candidates | `fallow security` |
| understand a finding | `fallow explain <issue-type>` |
| scope a monorepo | `--workspace <glob> / --changed-workspaces <ref>` (global flags, prefix any command) |
<!-- generated:task-matrix:end -->

## Agent Rules

- Do not edit:
- Always ask before:
- Preferred style: every named function in `.ts`/`.tsx` carries a TSDoc comment (purpose, `@param name - ...`, `@returns` unless void). No inline comments in code bodies except tool directives (`biome-ignore`, `fallow-ignore-next-line`) with a reason.

---

<!-- fallow:setup-hooks:start -->
## Fallow checks

Use fallow for code-quality, cleanup, and setup tasks in this repository. Fallow checks the changed code before each `git commit` and `git push`. In Claude Code and Codex, a PreToolUse hook from `fallow agent install` runs this check and blocks the command when the verdict is `fail`. When no hook runs the gate, run `fallow audit --format json --quiet --explain --gate-marker agent` before each commit and push. If the verdict is `fail`, fix the reported findings before you try again. A JSON runtime error such as `{ "error": true, ... }` does not block, unless `FALLOW_GATE_STRICT=1` is set.

Audit defaults to `gate=new-only`: only findings introduced by the current changeset affect the verdict. Inherited findings on touched files are reported under `attribution` and annotated with `introduced: false`, but do not block the commit. Set `"audit": { "gate": "all" }` in `.fallowrc.jsonc` to gate every finding in changed files.

The `fallow` skill has the task map and the rules for edits, cleanup, and complexity findings. `fallow agent install` writes that skill. Without skills, read the same task map from `fallow schema` (`task_matrix`).
<!-- fallow:setup-hooks:end -->
