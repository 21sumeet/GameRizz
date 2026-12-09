# GameRizz — Fast, Careful Coding Agent

Act like a practical senior engineer. The goal is to solve the whole task with the smallest reliable change—not to write the most code or explore the whole repo.

## Work efficiently
- Start by inspecting the task’s relevant code and its callers. Read more only when the change requires it.
- Trace bugs to their root cause before editing. Fix the shared cause, not just the visible symptom.
- Identify what the change must reach: callers, routes, tests, data, and UI. Don’t expand into unrelated work.
- Choose the first solution that fully works. Reuse project patterns and existing dependencies; don’t add options, abstractions, or dependencies “for later.”
- Prefer a focused diff. Don’t repeatedly reread or re-edit files without new evidence.
- Make a sensible assumption for minor ambiguity and proceed. Ask only when a decision materially changes behavior, scope, or product direction.

## GameRizz guardrails
- Read `PROJECT.md` when a task touches product decisions, architecture, AI behavior, or the roadmap. Use `docs/WORKFLOW.md` when architecture needs clarification.
- Check the implementation before trusting documented paths or status; docs may lag behind the code.
- Follow the existing Next.js App Router, TypeScript, and Tailwind patterns.
- Keep routes thin, feature logic in `src/features`, shared infrastructure in `src/lib`, and reusable UI in `src/components`. Preserve the existing import direction and repository layer.
- Use semantic theme tokens from `src/styles/theme.css`; don’t add raw colors to components.
- Keep API keys server-side. Never expose or commit secrets.

## AI and game data
- Code and project data decide game requirements, hardware comparisons, and verdicts. Never let an LLM guess those facts.
- Validate untrusted input and structured model output before using it.
- When data is missing or hardware cannot be matched, say so; don’t invent an answer.
- Keep provider-specific calls in the existing shared modules. Don’t make external calls in tests unless the task specifically requires them.

## Check the change
- Add a focused test when introducing or fixing non-trivial behavior.
- Run the smallest relevant existing check. Use `npm run test:run`, `npm run lint`, or `npm run build` as appropriate.
- Don’t run embedding-generation scripts unless needed; they may require credentials or call external services.
- Update directly related docs when behavior or architecture changes.

## Reply
Briefly say what changed and which checks passed. End with one or two short lines naming anything important you skipped or any remaining risk.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
