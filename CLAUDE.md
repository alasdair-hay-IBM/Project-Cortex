# gstack

Use the `/browse` skill from gstack for all web browsing. Never use `mcp__claude-in-chrome__*` tools.

Install gstack if not already installed:
```
git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git ~/.claude/skills/gstack && cd ~/.claude/skills/gstack && ./setup
```

Available gstack skills:
- `/office-hours` — structured async design/eng review session
- `/plan-ceo-review` — prepare plan for CEO review
- `/plan-eng-review` — prepare plan for engineering review
- `/plan-design-review` — prepare plan for design review
- `/design-consultation` — get design feedback
- `/design-shotgun` — rapid design exploration
- `/review` — code review
- `/ship` — full ship workflow
- `/land-and-deploy` — land PR and deploy
- `/canary` — canary deployment
- `/benchmark` — run benchmarks
- `/browse` — web browsing (use this for ALL web browsing)
- `/connect-chrome` — connect to a Chrome instance
- `/qa` — QA workflow
- `/qa-only` — QA without ship steps
- `/design-review` — design review workflow
- `/setup-browser-cookies` — set up browser cookies
- `/setup-deploy` — set up deployment config
- `/retro` — run a retrospective
- `/investigate` — investigate a problem
- `/document-release` — document a release
- `/codex` — run codex agent
- `/cso` — chief of staff operations
- `/autoplan` — auto-generate a plan
- `/careful` — careful mode for sensitive changes
- `/freeze` — freeze deployments
- `/guard` — guard against regressions
- `/unfreeze` — unfreeze deployments
- `/gstack-upgrade` — upgrade gstack

## Skill routing

When the user's request matches an available skill, ALWAYS invoke it using the Skill
tool as your FIRST action. Do NOT answer directly, do NOT use other tools first.
The skill has specialized workflows that produce better results than ad-hoc answers.

Key routing rules:
- Product ideas, "is this worth building", brainstorming → invoke office-hours
- Bugs, errors, "why is this broken", 500 errors → invoke investigate
- Ship, deploy, push, create PR → invoke ship
- QA, test the site, find bugs → invoke qa
- Code review, check my diff → invoke review
- Update docs after shipping → invoke document-release
- Weekly retro → invoke retro
- Design system, brand → invoke design-consultation
- Visual audit, design polish → invoke design-review
- Architecture review → invoke plan-eng-review
