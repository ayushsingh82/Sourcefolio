# Agent Baskets workflow

## Skill routing

Choose the workflow by the deliverable the user requests. An explicit skill choice in the prompt overrides these defaults. The CodeGraph guidance inherited from Codex still applies.

| Requested work | Default workflow | Agent Baskets example |
|---|---|---|
| Product direction, requirements or a feature spec | gstack `office-hours` to evaluate an idea, `spec` to turn it into a buildable feature | Decide what Copy to Desk should do and write its acceptance criteria |
| Architecture, migration design or a phase plan | gstack `plan-eng-review` | Plan the `apps/web` move, contract ABI handoff and release sequence |
| A substantial standalone guide or release documentation pass | gstack `document-generate` for a new guide, `document-release` for a release audit | Write the Agent ID holder onboarding guide or reconcile docs with a shipped release |
| Code explanation, bug fix, implementation, refactor, tests or ordinary diff review | Ponytail. Use `ponytail-review` for a focused review and `ponytail-audit` for an explicitly requested repo audit. | Move the Next.js app, fix Desk persistence, or implement and test verified basket readback |
| Implementation with a related README or configuration example | Ponytail for the whole change | Wire the draft endpoint and update its request example in the same pass |
| End-to-end QA or a QA report | gstack `qa-only` for the browser, API or wallet journey. Use Ponytail for requested fixes and regression tests, then rerun the QA checks. | Publish with one holder, open the basket signed out, copy with a second holder and reopen after reload |
| Typo, sentence rewrite or similarly small edit | Codex directly | Fix a link caption or tighten a line of the landing page |

For a mixed request, use gstack for substantial planning, Ponytail for implementation and tests, then gstack for user-journey QA. When the user asks for implementation against an accepted plan, start with implementation.

Use the repo-local gstack skills in `.agents/skills/` when they are discoverable. Run their shell helpers with `GSTACK_STATE_ROOT` set to the absolute path of this repository's `.agents/gstack-state` so preferences and run state stay project-scoped. Keep outside-model reviews and code transfers to another service subject to explicit user authorization. Use the available project-planning workflow or direct documentation and QA tools if the selected gstack skill is unavailable, and say which workflow ran.
