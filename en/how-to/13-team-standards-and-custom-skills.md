# Team standards and custom skills

Correcting an AI in chat only protects the current conversation; a fresh session will make the same mistake again. A new agent looks at the files it opens and copies nearby patterns, so long prompt rules fade quickly.

This guide shows how to lock repeated mistakes out of your repository with `/correct`, turn session lessons into skill updates with `/reflect`, build and blind-test custom skills with `/automate-me`, `authoring-a-skill`, and `eval`, and keep documentation crisp with `/technical-writing`, `/unslop`, and `/bro`. For setting up a webhook button page over Tailscale with `/make-bot-ui`, see [Specialized reference and glossary](../reference/04-specialized-reference-and-glossary.md).

## Lock repeated mistakes out of the repo with `/correct`

Once the same mistake happens twice in a repository, run `/correct` to fix the repository itself. It scans recent commits, reverts, PR review comments, and workaround comments to group failures, then applies the strongest guardrail layer that fits:

1. **Architecture isolation**: Keep one owner per state and one entry path per task, hide internal modules so bad imports fail, merge manual sync lists, and delete legacy patterns and dead code.
2. **Types and static checks**: Make invalid states fail to compile. If bad code still compiles, add a lint rule or CI check whose error names the exact file or function to use instead. For legacy repos, enforce on new changes first.
3. **Behavioral tests**: Fix or remove tests that still pass when real behavior breaks.
4. **Docs and rules table**: Write down only conventions that require human judgment, keep a rules-to-enforcement table, and delete a rule once code structure makes the mistake impossible.

```text
/correct Recent PRs keep bypassing the order state machine and updating database fields directly, skipping callbacks. Audit commit history and review comments for recurring errors, block them with module boundaries and lint first, and prove the new check catches past mistakes.
```

**What you will see next**:

1. The agent presents evidence per error category, explains the chosen layer and why higher layers were skipped, commits fixes per category, and proves the same local and CI command catches historical failures.
2. Any necessary exemption is annotated inline with a reason, expiration date, and approver.

## Turn session lessons into skill edits with `/reflect`

`/correct` updates your product repo; `/reflect` updates skills. Run `/reflect` before ending a session so it reads the transcript for corrections you made, CLI quirks the agent discovered, repo context you had to spell out, missed live checks, and skills that failed to trigger.

It keeps only lessons that still hold six months later, change future behavior, and belong to skills used in the session, stripping commit SHAs, version numbers, and checks better handled by a linter. When a skill should have triggered but missed, it refines the skill's `description`.

```text
/reflect Review the test commands I corrected and the checks skipped in this session, and draft durable edits for the matching skills.
```

**What you will see next**:

1. The agent presents three lists (**proposed edits**, **dropped items**, and **candidates for automation**) and waits for your approval before editing files.
2. It never modifies read-only plugin caches directly. Instead, it copies the skill into `.cursor/skills/<skill>/` or `~/.cursor/skills/<skill>/` (`.agents/skills/` or `~/.gemini/config/skills/` in Antigravity) to edit the copy, and never pushes or opens a PR automatically.

## Build custom workflow skills and blind-test them (`eval`)

### Generate a personal mode skill and author task skills

To make agents follow your response style, verification bar, and PR habits consistently, run `/automate-me`. It checks for an existing personal `-mode` skill (mining only history since the last edit when updating), spawns parallel subagents across workspace transcript slices, keeps patterns confirmed across slices, and fills gaps with multiple-choice questions. It then calls `/create-skill` to generate `<handle>-mode` (with `disable-model-invocation: true` by default), runs `/unslop`, and opens a PR from a clean worktree.

```text
/automate-me Scan my chats in this workspace from the last three weeks and turn my recurring habits for verification, PR sizing, and concise replies into a personal mode skill. Show me the draft before opening a PR.
```

To author or update a single-purpose task skill, route it through `/poteto-mode` so the `authoring-a-skill` playbook runs. It validates `name`, `description`, and path references, cuts prose that does not change decisions, references sibling skills by path instead of copying them, adds test cases for structural skills, and ships via `opening-a-pr`.

```text
/poteto-mode Write a project skill for checking database migration backward compatibility before release. Follow authoring-a-skill to validate triggers, paths, and examples, then prepare it in an isolated worktree.
```

### Blind-test skill changes with `eval`

Asking a model directly whether a new skill is better produces biased answers because it mirrors the rule names. Run the `eval` playbook under `/poteto-mode` instead:

1. **Write a private rubric**: Define 3 to 6 criteria visible only to the judge.
2. **Strip all identifiers**: Prepare isolated directories and realistic user prompts. Never include words like `eval`, `test`, `judge`, `rubric`, `score`, `compare`, `benchmark`, `candidate`, or `arena` in paths, filenames, or prompts, and never ask workers to report which skills they loaded.
3. **Run parallel blind review and check transcripts**: Run multiple models in parallel like `/arena`, have a judge from another model family score anonymized IDs, then inspect the local transcripts yourself to verify which files were opened and read the outputs before shipping.

## Keep docs crisp with `/technical-writing`, `/unslop`, and `/bro`

- **`/technical-writing`**: Audits docs and RFCs across four layers. Pick one Diátaxis mode (tutorial, how-to, reference, or explanation) without mixing, write procedures with "you" and active voice (never "simply", "easy", or "quickly"), put conditions before actions, keep one instruction per sentence, and pass through `/unslop`.
- **`/unslop`**: Strips AI filler, empty modifiers, dashes, decorative emojis, and abstract jargon, replacing vague words with concrete mechanisms or numbers.
- **`/bro`**: When an agent's last reply is buried in jargon, type `/bro` to get a shorter, plain-language restatement immediately.

```text
/technical-writing Audit docs/release.md, remove mixed-mode background chatter, rewrite steps as direct commands, and verify every file path.
```

```text
/unslop Remove AI filler, dashes, and abstract metaphors from this postmortem draft while keeping concrete facts and numbers.
```

```text
/bro
```

## Where to go next

- Understand lazy loading, cross-host adapters, and codebase memory design: [Architecture, adapters, and safe automation](../explanation/02-architecture-and-safe-automation.md)
- Learn cost boundaries, when to drop out of `/poteto-mode`, and troubleshooting FAQs: [Cost boundaries, upgrades, and troubleshooting FAQ](./14-cost-boundaries-and-troubleshooting.md)
- Look up `/make-bot-ui` Tailscale wiring details, TypeScript 16 rules, and glossary: [Specialized reference and glossary](../reference/04-specialized-reference-and-glossary.md)
