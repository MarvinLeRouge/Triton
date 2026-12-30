# Changelog

All notable changes to this project will be documented in this file.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Configure a game from websocket query parameters (FEAT-001)

- Replay a game from its seed (FEAT-002)


### Documentation

- Add Phase 7 design-decisions documentation task to the roadmap

- Add CONTRIBUTING.md and CONTRIBUTING.fr.md

- Add CODE_OF_CONDUCT.md and CODE_OF_CONDUCT.fr.md

- Add SECURITY.md and SECURITY.fr.md

- Split roadmap out into docs/roadmap.md

- Add docs/product-context.md

- Add docs/operations.md

- Add docs/design-system.md placeholder

- Add docs/architecture/ per-component notes

- Add docs/guides/ player and developer guides

- Add docs/adr/ architecture decision records

- Document changelog automation and release tagging

- Update changelog unreleased section

- Add architecture summary page

- Document codecov coverage thresholds

- Add badges block with tests, coverage and license

- Document the local post-commit changelog hook

- Move French community-health docs into docs/i18n/fr

- Align readme tagline with repository description

- Update python version references (CHORE-001)

- Tick CHORE-002

- Tick FIX-002

- Tick CHORE-003

- Correct readme and roadmap before the project sheet

- Warn about the frontend env override and stale backend image

- Split phase 7 into tasks (DOCS-003)

- Align introduction with the portfolio

- Align sections with the portfolio


### Fixed

- Trigger workflow on all pull requests, not just non-doc changes

- Add pip-audit to dev dependencies

- Replace httpx2 with httpx in dev dependencies

- Resolve critical npm audit finding (FIX-001)

- Bump vitest to 4.1.12 for @vitest/mocker advisories

- Patch the critical cross-spawn advisory (FIX-003)

- Patch the filelock advisories failing the ci pip-audit gate (FIX-004)

- Carry forward coverage of the part CI did not run


### Miscellaneous

- Remove stale generic Vite boilerplate README

- Add automated changelog generation via git-cliff

- Homogenize changelog workflow

- Standardize AI working notes folder to docs/work-in-progress

- Add issue and pull request templates

- Stop dropping chore/ci commits and freeze tagged history

- Add path-filter to skip backend/frontend jobs on unrelated changes

- Skip CI on doc-only changes

- Make Codecov upload non-blocking on failure

- Bump codecov-action to v7

- Align frontend coverage report with the rest of the fleet

- Make Codecov thresholds blocking

- Add ci-status aggregator job

- Homogenize job naming and split lint/test/security stages

- Add local post-commit hook for changelog generation

- Ignore codegraph folder

- Auto-merge the catch-up CHANGELOG.md PR

- Upgrade all locked dependencies

- Move to python 3.14

- Add dependabot configuration

- Bump node from 22-alpine to 26-alpine in /frontend

- Bump actions/checkout from 4 to 7

- Bump actions/setup-node from 4 to 7

- Bump dorny/paths-filter from 3 to 4

- Bump vitest from 4.1.9 to 4.1.11 in /frontend

- Bump @types/node from 24.13.2 to 26.6.6 in /frontend

- Bump jsdom from 29.1.1 to 31.0.0 in /frontend

- Bump pinia from 3.0.4 to 4.1.0 in /frontend

- Align node version to 26

- Update uv lockfile only

- Bump @types/jsdom from 28.0.3 to 30.0.0 in /frontend

- Group vitest packages

- Bump vitest and @vitest/coverage-v8 to 5.1.0

- Keep the python base image minor out of dependabot

- Run CI on the changelog bot PR so its auto-merge can complete

- Bump peter-evans/create-pull-request from 7 to 8

- Bump the minor-and-patch group

- Bump the minor-and-patch group with 2 updates

- Bump the minor-and-patch group

- Drop passWithNoTests from the vitest step

- Finish the node 26 alignment (CHORE-005)

- Pin actions to current majors by sha (CI-003)

- Leave the project out of the pip-audit export (CI-004)

- Raise the coverage floor to 85% (CI-005)

- Scan staged changes for secrets with gitleaks (CI-006)

- Bump astral-sh/setup-uv

- Bump the minor-and-patch group across 1 directory with 3 updates

- Bump the minor-and-patch group across 1 directory with 11 updates

- Adopt the standard pull request template (CHORE-008)

- Bump the minor-and-patch group across 1 directory with 13 updates

- Bump ruff

- Bump the actions group across 1 directory with 2 updates

- Wait 7 days before proposing new versions (CHORE-009)


## [0.6.0] - 2026-08-13

### Added

- Add Grid class with configurable size and (row, col) coordinates

- Add Faction enum and Entity hierarchy

- Add Simulation class with turn loop and win conditions

- Add FastAPI skeleton with health endpoint and WebSocket game route

- Add gameStore (Pinia) and update GameCanvas skeleton

- Add Docker and Traefik setup for dev and prod

- Fix Vite allowedHosts for Docker/Traefik and add dev landing page

- Add GameState serialization and entity properties to Simulation

- Stream simulation state over WebSocket

- Add GameState interface and simulation state tracking

- Add canvas-helpers with cell-to-pixel conversion

- Render grid and entities on GameCanvas

- Add SonarModel and BlueDrone heading tracking

- Integrate SonarModel into Simulation and stream detection events

- Render drone detection cones and flash on detection event

- Add ProbabilityMap class with informed prior initialization

- Implement Bayesian update on sonar sweep

- Implement temporal diffusion of the probability map

- Integrate ProbabilityMap into Simulation turn loop and expose it over WebSocket

- Render probability map as a heatmap overlay

- Add SearchStrategy interface with GreedyMaxProbability and FrontierCoverage implementations

- Implement per-drone independent strategy assignment and switching

- Add per-drone detection state machine

- Wire StrategyAssignment into Simulation via move_drones()

- Update per-drone detection state during advance()

- Move drones via their assigned search strategy

- Expose current search strategy name per drone

- Display current strategy and detection state per drone

- Implement Red baseline movement toward the infiltration target zone

- Implement Red evasion, bypass and flight behaviors on detection

- Implement Red's own detection range and Blue-unit awareness

- Add ProbabilityMap.replace_values() and fuse_maps()

- Give each drone its own ProbabilityMap instead of one shared map

- Implement periodic observation sync and map fusion via the mothership

- Add SonarModel.range_cells and regroup_target()

- Implement mothership-ordered fleet regroup on confirmed detection


### Fixed

- Migrate to dependency-groups, fix CI pytest guard and Node 22 lockfile

- Add pre-commit hooks and fix ruff formatting

- Refactor WsMock to module-level class to satisfy oxlint no-this-alias

- Reset vessel_moved signal after each advance() turn

- Avoid RedVessel spawning on an occupied cell

- Address final-review findings on drone de-confliction and detection-state coverage

- Harden map-fusion sync against aliasing and invalid config

- Prevent anchor collision and permanent drone freeze in fleet regroup


