[🇫🇷 Version française](README.fr.md) | 🇬🇧 English version

---

# 🔱 Triton

> *Turn-based simulation of an autonomous multi-drone sonar search: Bayesian probability map, probabilistic detection model, coordinated drone coverage and an evasive target. Python (NumPy) engine, FastAPI and WebSocket, Vue.js frontend.*

![Python](https://img.shields.io/badge/Python-3.14+-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![Vue.js](https://img.shields.io/badge/Vue.js-3-4FC08D?logo=vuedotjs&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
[![CI](https://github.com/MarvinLeRouge/Triton/actions/workflows/ci.yml/badge.svg)](https://github.com/MarvinLeRouge/Triton/actions/workflows/ci.yml)
[![Backend coverage](https://img.shields.io/codecov/c/github/MarvinLeRouge/Triton?flag=backend&label=backend&logo=codecov)](https://app.codecov.io/gh/MarvinLeRouge/Triton)
[![Frontend coverage](https://img.shields.io/codecov/c/github/MarvinLeRouge/Triton?flag=frontend&label=frontend&logo=codecov)](https://app.codecov.io/gh/MarvinLeRouge/Triton)
[![License](https://img.shields.io/github/license/MarvinLeRouge/Triton?cacheSeconds=3600)](LICENSE)

## 💡 Concept

Triton (Tracking & Reconnaissance In Tactical Operations Network) is a turn-based simulation of an autonomous multi-drone sonar search operation. A fleet of search drones, guided by a Bayesian probability map, attempts to locate and track an evasive enemy vessel across a discretized grid.

---

## 🧱 Tech stack

- **Engine**: Python (NumPy)
- **API**: FastAPI + WebSocket
- **Frontend**: Vue 3 + Vite + Canvas API
- **Infra**: Docker + Traefik

---

## 🏗️ Architecture

```
engine/      # Simulation in pure Python + NumPy, no UI or transport dependency
api/         # FastAPI: one simulation per WebSocket connection, state sent every turn
frontend/    # Vue.js and Canvas: draws the received state, no game logic
```

See [docs/architecture.md](docs/architecture.md) for the overview and the detail of each component, and [docs/adr/](docs/adr/) for the design decisions.

---

## 🧠 Key concepts

- **Probability of detection (POD)**: each drone carries a cone-shaped sonar whose POD decays exponentially with distance ([ADR-0002](docs/adr/0002-cone-shaped-sonar-pod-exponential-decay.md))
- **Bayesian search map**: after each sweep, the probability map is updated with Bayes' rule, then diffused between sweeps to model target movement ([ADR-0003](docs/adr/0003-bayesian-probability-map-temporal-diffusion.md))
- **Map fusion**: each drone keeps its own map, fused periodically into a fleet consensus ([ADR-0006](docs/adr/0006-per-drone-maps-periodic-fusion.md))
- **Detection state machine**: each drone moves through searching, signaling, confirming and tracking ([ADR-0004](docs/adr/0004-search-strategies-detection-state-machine.md)); on a confirmed contact, the fleet regroups around it ([ADR-0007](docs/adr/0007-fleet-regroup-minimum-spacing.md))
- **Adaptive enemy behavior**: evasion, bypass, flight ([ADR-0005](docs/adr/0005-red-evasion-infiltration-behavior.md))

---

## 🚀 Getting started

### Prerequisites

- [uv](https://docs.astral.sh/uv/): Python package manager
- Node.js ≥ 26
- Docker with Compose v2 (`docker compose`)

### Backend

```bash
git clone https://github.com/MarvinLeRouge/Triton.git && cd Triton
uv sync
uv run pytest              # run tests
uv run ruff check .        # lint
uv run mypy engine api     # type-check
```

### Frontend

```bash
cd frontend
npm install
npm run dev                # dev server at http://localhost:5173
npm run test:unit          # unit tests
npm run lint               # ESLint + oxlint
npm run type-check         # TypeScript
```

### Full stack via Docker + Traefik (recommended)

Follow [docs/operations.md](docs/operations.md) for the one-time local Traefik setup, then:

```bash
# Add to /etc/hosts: 127.0.0.1 triton.marvinlerouge.local
docker compose up --build   # --build after changes to Dockerfile.backend, pyproject.toml or uv.lock
# Open http://triton.marvinlerouge.local
```

For direct dev without Docker, the frontend needs to reach the backend.
Set `VITE_WS_URL=ws://localhost:8000/ws/game` in `frontend/.env`
and run the backend separately:

```bash
uv run uvicorn api.main:app --reload
```

Remove or comment out that line before going back to Docker: under Docker the
backend port is not published (only Traefik routes to it), so the page would
stay on "disconnected".

---

## 🗺️ Roadmap

Phases 1 through 6 are complete (foundations, sonar model, Bayesian map, drone
intelligence, Red behavior, multi-drone coordination). Phase 7 (polish &
scenarios) is in progress. See [docs/roadmap.md](docs/roadmap.md) for the
full phase-by-phase breakdown.

---

## 📚 Documentation

- [Roadmap](docs/roadmap.md)
- [Product context](docs/product-context.md)
- [Operations / deployment](docs/operations.md)
- [Design system](docs/design-system.md)
- [Architecture](docs/architecture.md)
- [Player guide](docs/guides/user_guide.md)
- [Developer guide](docs/guides/developer_guide.md)
- [Architecture Decision Records](docs/adr/)
- [Contributing](CONTRIBUTING.md)

---

## 🤝 Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the setup, the branch and commit conventions, and the pull request process.

---

## 📋 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
