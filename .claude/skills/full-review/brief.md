# Task: full code review of Temporal Shorts, with every fix applied

Two modes, set by whoever launched you:

- **Delegated**, when the `cat >` command under "Final signal" targets a
  real file under `/tmp`: you run in a dedicated Casper workspace, a Git
  worktree of `temporal-shorts` on your own branch created from `{{BASE}}`.
  Work autonomously: nobody watches this session in real time. Do NOT merge
  into `main` and do NOT delete the workspace: the user reviews and merges.
- **Foreground**, when that command still shows a placeholder in double
  braces: you run in the user's own checkout, on its current branch, while
  the user follows along. Commit there.

## Scope

The whole repository: `src/` (home page, engine, shared helpers, player,
every theme and scene), `scripts/`, `Makefile`, `.casper.json`, `docs/`,
`README.md`, `CLAUDE.md` and `.claude/project-memory/`. Leave
`.claude/skills/full-review/` unchanged.

## Rules

1. **Simplify the code as much as possible and delete dead code**: unused
   functions, parameters, CSS rules, variables, files and branches, in the
   code, the docs (`README.md`, `CLAUDE.md`, `docs/<theme>/script.md`) and
   the project memory (stale, duplicated or contradicting notes and their
   `MEMORY.md` lines).
2. **Be rigorous about the accuracy of what each theme presents.** Check
   every subtitle and on-screen label against a primary source: Temporal
   documentation (context7 or the official docs site) for Temporal concepts
   (Workflows, Activities, Event History, replay, Signals, timers, retries,
   Workers, Web UI); a fresh `git clone --depth 1` of
   <https://github.com/temporal-community/temporal-agent-kit> into `/tmp`
   (README, docs, code; read only, never modify it) for the `agent-kit`
   theme.
   Fix every inaccurate, misleading or over-simplified claim, keeping the
   wording accessible to each theme's audience (see the project memory).
3. **Remove code duplicated across themes**: merge helpers, components and
   CSS that two or more themes repeat into the shared files (`src/engine.js`,
   `src/shared.js`, `src/styles.css`), with one name and one behaviour.
4. **Clean up remaining workarounds**: per-theme exceptions, hard-coded
   offsets that compensate for another bug, CSS or layer hacks, duplicated
   fixes, `TODO` / `FIXME` / "workaround" comments. Fix the root cause, then
   delete the workaround and any memory note that only documents it.
5. **Apply every recommendation** from the review. None is left as a
   "follow-up". If one truly cannot be applied (it would contradict a rule of
   `CLAUDE.md` or a user decision recorded in the project memory), say why
   in the final report.

## Constraints

- `CLAUDE.md` and the project memory are the source of truth for the
  conventions: read both in full before starting (`MEMORY.md` and every note
  it links). Keep the rendering deterministic, classic `<script src>` tags,
  relative URLs that work from `src/` and `output/`, and live-player code
  that never affects the frozen `?t=` mode.
- **Frames stay pixel-identical unless a change is intended.** Before
  touching code, capture reference frames of every theme on the base commit
  (`make preview THEME=<theme> T="..."`, several times per scene, inside the
  subtitle windows). After each refactor, capture the same frames and
  compare them (see the frame-noise memory note for the expected noise).
  Only accuracy fixes and deliberate workaround removals may change pixels;
  look at those frames and check they are right.
- Follow `CLAUDE.md`: delegate every code change to the
  **skillbox:code-writer** agent; persist and prune memory with the
  **skillbox:project-memory** skill.

## Process

1. Run `make setup` if the checkout is not set up yet, then capture the
   reference frames.
2. Review with **skillbox:code-reviewer** agents in parallel: one for the
   shared code (engine, shared helpers, player, styles, home page, scripts,
   Makefile), one per theme (code + accuracy of its content), one for
   cross-theme duplication, one for docs and memory. Give each one the rules
   above.
3. Merge the findings into one list, then apply all of them, in small
   logical commits (English messages) on this branch.
4. Verify: `make timeline`, the frame comparison, `make srt`, `make render`
   (every theme); after any text change, update `docs/<theme>/script.md`,
   run `make markdown` and commit the `src/themes/<theme>.md` files.
5. Run a last **skillbox:code-reviewer** pass on the whole branch diff and
   apply what it finds.

## Final signal

**Foreground**: report to the user in the conversation, with the content
listed below.

**Delegated** (mandatory): when everything is applied, verified and
committed, write the completion file:

```bash
cat > {{DONE_FILE}} <<'END_OF_REPORT'
DONE
<report: findings per rule and how each was fixed, accuracy corrections
 per theme with their source, lines of code removed, frames that changed
 on purpose, recommendations not applied and why, commits>
END_OF_REPORT
```

The first line of the file is `DONE`; the heredoc ends at `END_OF_REPORT`,
so never use that word alone on a line of the report.

Then run `casper notify --message "The full code review is done"`.

If you hit a blocker you cannot resolve on your own (a decision only the
user can make, a broken tool), still write that file, with `BLOCKED` on its
first line followed by the reason, run `casper notify` and
`casper status set blocked`, and ask your question in this session. Another
session waits on that file: never end without writing it.
