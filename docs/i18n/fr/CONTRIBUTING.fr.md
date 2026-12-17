🇫🇷 Version française | [🇬🇧 English version](../../../CONTRIBUTING.md)

---

# Contribuer à Triton

Il s'agit avant tout d'un projet personnel. Les contributions externes
(signalements de bugs, corrections, petites améliorations) sont les
bienvenues mais restent limitées en portée.

## Prérequis

- [uv](https://docs.astral.sh/uv/) : gestionnaire de paquets Python
- Node.js ≥ 22
- Docker avec Compose v2 (`docker compose`), pour la stack complète via Traefik
- [gitleaks](https://github.com/gitleaks/gitleaks) : le hook pre-commit analyse les modifications indexées à la recherche de secrets et refuse de committer s'il est absent

## Installation locale

```bash
git clone https://github.com/MarvinLeRouge/Triton.git
cd Triton
uv sync
cd frontend && npm install
```

## Lancer les tests

```bash
uv run pytest              # backend
cd frontend && npm run test:unit   # frontend
```

Seuils de couverture (`codecov.yml`, bloquants) : projet 85 % (±2 %), patch 90 % (±5 %, backend et frontend).

## Déroulement

1. Forker le dépôt et créer une branche à partir de `main`.
2. Faire la modification, avec des tests qui la couvrent.
3. Commiter en suivant la convention ci-dessous.
4. Pousser et ouvrir une pull request vers `main`.
5. La CI doit passer avant la revue.

## Nommage des branches

| Type | Préfixe |
|---|---|
| Fonctionnalité de phase (roadmap) | `phase-{n}-{nom-phase}/feat/{nom-feature}` |
| Fonctionnalité (hors phase roadmap) | `feat/description-courte` |
| Correction | `fix/description-courte` |
| Maintenance | `chore/description-courte` |
| Documentation | `docs/description-courte` |
| Refactoring | `refactor/description-courte` |
| Tests | `test/description-courte` |

Minuscules, kebab-case, sans caractères spéciaux.

## Convention de commit

Suivre [Conventional Commits](https://www.conventionalcommits.org/), impératif,
minuscules, sans point final, avec une section `Modified files:` obligatoire :

```
type(scope/module): résumé court

Modified files:
- chemin/vers/fichier-a.ext - ce qui a été modifié
- chemin/vers/fichier-b.ext - ce qui a été modifié
```

Le scope doit toujours préciser `backend/<module>`, `frontend/<module>`,
`infra`, ou `root`, jamais un simple `type: ...`.

Types : `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `style`, `perf`, `ci`.

Exemples :

```
feat(backend/engine): add grid initialization
fix(frontend/canvas): correct heatmap color scale
docs(root): add CONTRIBUTING.md
```

## Pull requests

- Titre : `type(scope): summary (TYPE-NNN)`, le résumé Conventional Commits suivi de l'ID de tâche de la roadmap, 72 caractères maximum.
- Description : les sections de `.github/pull_request_template.md`, dans l'ordre : `Summary`, `After merge` (seulement s'il y a des étapes manuelles), `Test plan`.
- Une tâche par pull request.

## Style de code

Backend (Python) :

```bash
uv run ruff check .        # lint
uv run ruff format --check .
uv run mypy engine api     # vérification de types stricte
```

Frontend (TypeScript/Vue) :

```bash
cd frontend
npm run lint               # ESLint + oxlint
npm run type-check         # vue-tsc
```

La CI rejettera toute pull request qui ne passe pas ces vérifications.

## Releases et changelog

La section `[Unreleased]` de `CHANGELOG.md` est maintenue automatiquement.
Principalement par un hook local `post-commit`, intégré au framework
`pre-commit` en tant que hook local à l'étape `post-commit`
(`scripts/changelog-post-commit.sh`), qui exécute
[git-cliff](https://git-cliff.org/) après chaque commit et réintègre la
section régénérée dans ce même commit, en préservant l'historique figé
antérieur à `v0.6.0` via un script strip-then-prepend. En secours, un
workflow CI (`.github/workflows/changelog.yml`, config dans `cliff.toml`)
exécute toujours git-cliff à chaque push sur `main` et ouvre ou met à jour
une pull request avec la section régénérée, au cas où un commit atterrirait
sur `main` sans passer par le hook local. Ne jamais modifier à la main la
section `[Unreleased]` de `CHANGELOG.md` ni ce qui est au-dessus ; les
entrées antérieures à `v0.6.0` sont un historique rédigé à la main, figé.

Pour sortir une vraie release, une fois que `main` reflète l'état à
publier :

1. Créer un tag annoté : `git tag -a vX.Y.Z -m "Phase N: Titre"`.
2. Le pousser : `git push origin vX.Y.Z`.
3. Régénérer localement le changelog avec le titre de version :
   `npx git-cliff --config cliff.toml --tag vX.Y.Z --prepend CHANGELOG.md`
   (après avoir retiré tout bloc `[Unreleased]` obsolète), puis commiter
   le résultat.

## Code de conduite

Ce projet suit un [Code de conduite](CODE_OF_CONDUCT.fr.md). En participant,
vous vous engagez à le respecter.

## Licence

En contribuant, vous acceptez que vos contributions soient distribuées sous la
licence du projet (voir [LICENSE](../../../LICENSE)).
