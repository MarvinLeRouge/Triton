[🇫🇷 Version française](roadmap.fr.md) | 🇬🇧 English version

---

# Roadmap

## ✅ Planning

- [x] Project scoping & phase planning: architecture, naming conventions (Blue/Red factions), default simulation parameters, tooling (uv, ruff, mypy, ESLint, Prettier, Vitest, Codecov)

## ✅ Done

- [x] **Phase 1 - Foundations**: grid, entities, initial placement, end-to-end pipeline (engine, API, frontend, Docker/Traefik)
- [x] **Phase 2 - Sonar model**: cone-shaped POD, detection probability
- [x] **Phase 3 - Bayesian map**: probability map, Bayesian update, temporal diffusion
- [x] **Phase 4 - Drone intelligence**: search strategies, detection state machine
- [x] **Phase 5 - Red behavior**: evasion, infiltration objective
- [x] **Phase 6 - Multi-drone coordination**: map fusion, fleet regroup

## 🚧 In progress

- [ ] **Phase 7 - Polish & scenarios**: split into tasks in Section 4

## Section 1 - Maintenance

- [x] FIX-001 - Fix the critical npm audit finding in the frontend (shell-quote)
- [x] CHORE-001 - Upgrade dependencies, move to Python 3.14, set up Dependabot
- [x] CHORE-002 - Align Node 26 across CI and dev, lockfile-only Dependabot updates for uv
- [x] FIX-002 - Fix the vitest dev advisories in the frontend (@vitest/mocker)
- [x] CHORE-003 - Migrate the frontend to vitest 5
- [x] CHORE-004 - Keep the Python base image on its current minor in Dependabot
- [x] CHORE-005 - Finish the Node 26 alignment (engines, @tsconfig/node26, architecture docs)
- [x] CI-001 - Run CI on the changelog bot PR so its auto-merge can complete
- [x] CI-002 - Drop `--passWithNoTests` from the frontend CI test step
- [x] FIX-003 - Patch the critical cross-spawn advisory (GHSA-ghv9-86vm-4v8m, command injection on Windows) in the frontend lockfile: cross-spawn 7.0.6 -> 7.1.2, lockfile only, the CI audit gate would fail every PR
- [x] FIX-004 - Patch the filelock advisories failing the CI pip-audit gate (dev dependency via pre-commit): filelock 4.2.10 -> 4.6.0, lockfile only
- [x] CHORE-008 - Standard pull request template and PR title rule in CONTRIBUTING
- [x] CHORE-009 - Dependabot waits 7 days before proposing a newly published version (`cooldown` on every ecosystem), against malicious or unstable releases pulled in on day one; security updates are not delayed
- [x] FIX-005 - Carry forward the coverage of the part that CI did not run (Codecov flags), so its README badge no longer shows "unknown"

## Section 2 - Documentation

- [x] DOCS-001 - Correct the README and roadmap before the project sheet (stale badge, headings, domain vocabulary, em dashes)
- [x] DOCS-002 - Warn about the frontend .env override and stale backend image in the README and operations docs
- [x] DOCS-005 - Align the README introduction with the other portfolio projects (language menu, title, tagline, stack and quality badges, Concept)
- [x] DOCS-006 - Align the README sections with the other portfolio projects (names, order, one pictogram per section) and correct the required Node.js version (26)

## Section 3 - Testing

- [x] TEST-001 - Close per-file frontend coverage gaps (branches in the game store and canvas)
- [x] TEST-002 - Enforce an 80% per-file coverage threshold in the frontend vitest config
- [x] CI-003 - Pin every GitHub Action to its current major by commit SHA, changelog workflow on Node 26, align the Dependabot config (single actions group)
- [x] CI-004 - Leave the project itself out of the pip-audit export (--no-emit-project)
- [x] CI-005 - Raise the coverage floor from 80% to 85% (gates and docs)
- [x] CI-006 - Scan staged changes for secrets with gitleaks in the pre-commit hook

## Section 4 - Phase 7: polish and scenarios

### 7a - Configuration and replayability

- [x] DOCS-003 - Split Phase 7 into tasks
- [x] FEAT-001 - Configurable scenario: validated parameters (grid, drone count, turn limit, speeds, ranges, sync interval, step interval) sent when the game opens, defaults unchanged, settings form in the frontend
- [x] FEAT-002 - Replay from a seed: one seed drives every random draw of a game, seed and scenario sent to the client and shown, "Replay" button, determinism test

### 7b - Security

- [ ] CHORE-006 - OWASP Top 10 audit of the API and the WebSocket (input validation, resource limits, headers), findings turned into FIX tasks

### 7c - Design

- [ ] FEAT-003 - Design pass on the frontend (layout, legend, readability of the probability map and of the entities)

### 7d - Demo deployment

- [ ] CHORE-007 - Remote demo deployment behind Traefik (deploy workflow, production environment files, operations docs)

### 7e - Documentation

- [ ] DOCS-004 - Design decisions document (sonar model, Bayesian map, search strategies, coordination), linked from the README
