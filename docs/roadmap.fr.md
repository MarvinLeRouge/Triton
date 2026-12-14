🇫🇷 Version française | [🇬🇧 English version](roadmap.md)

---

# Feuille de route

## ✅ Planification

- [x] Cadrage du projet & planification par phases : architecture, conventions de nommage (factions Blue/Red), paramètres par défaut de la simulation, outillage (uv, ruff, mypy, ESLint, Prettier, Vitest, Codecov)

## ✅ Terminé

- [x] **Phase 1 - Fondations** : grille, entités, placement initial, pipeline complet (engine, API, frontend, Docker/Traefik)
- [x] **Phase 2 - Modèle sonar** : cône de détection (POD), probabilité de détection
- [x] **Phase 3 - Carte bayésienne** : carte de probabilité, mise à jour bayésienne, diffusion temporelle
- [x] **Phase 4 - Intelligence des drones** : stratégies de recherche, machine à états de détection
- [x] **Phase 5 - Comportement Red** : évasion, objectif d'infiltration
- [x] **Phase 6 - Coordination multi-drones** : fusion de cartes, regroupement de la flotte

## 🚧 En cours

- [ ] **Phase 7 - Finalisation & scénarios** : configuration, rejouabilité, audit sécurité OWASP, passe design, déploiement de démo local/distant, documentation des choix de conception

## Section 1 - Maintenance

- [x] FIX-001 - Corriger la vulnérabilité critique npm audit du frontend (shell-quote)
- [x] CHORE-001 - Mise à jour des dépendances, passage à Python 3.14, mise en place de Dependabot
- [x] CHORE-002 - Aligner Node 26 sur la CI et le dev, mises à jour Dependabot uv limitées au lockfile
- [x] FIX-002 - Corriger les vulnérabilités vitest du frontend (@vitest/mocker)
- [x] CHORE-003 - Migrer le frontend vers vitest 5
- [x] CHORE-004 - Bloquer les montées de version mineure de l'image Python dans Dependabot
- [x] CHORE-005 - Terminer l'alignement sur Node 26 (engines, @tsconfig/node26, docs d'architecture)
- [x] CI-001 - Lancer la CI sur la PR du bot changelog pour que son auto-merge aboutisse
- [x] CI-002 - Retirer `--passWithNoTests` de l'étape de test frontend de la CI
- [x] FIX-003 - Corriger l'avis critique cross-spawn (GHSA-ghv9-86vm-4v8m, injection de commande sous Windows) dans le lockfile frontend : cross-spawn 7.0.6 -> 7.1.2, lockfile seulement, la porte d'audit de la CI allait faire échouer chaque PR
- [x] FIX-004 - Corriger les alertes filelock qui font échouer le contrôle pip-audit de la CI (dépendance de dev via pre-commit) : filelock 4.2.10 -> 4.6.0, lockfile uniquement

## Section 2 - Documentation

- [x] DOCS-001 - Corriger le README et la feuille de route avant la fiche projet (badge figé, titres, vocabulaire du domaine, tirets cadratins)
- [x] DOCS-002 - Signaler le piège du .env frontend et de l'image backend périmée dans le README et la doc d'exploitation

## Section 3 - Tests

- [x] TEST-001 - Combler les trous de couverture par fichier du frontend (branches du store de jeu et du canvas)
- [x] TEST-002 - Imposer un seuil de couverture de 80 % par fichier dans la config vitest du frontend
- [x] CI-003 - Épingler chaque GitHub Action sur sa majeure actuelle par SHA de commit, workflow changelog sur Node 26, aligner la config Dependabot (groupe actions unique)
- [x] CI-004 - Exclure le projet lui-même de l'export pip-audit (--no-emit-project)
- [x] CI-005 - Relever le seuil de couverture de 80 % à 85 % (seuils et docs)
- [x] CI-006 - Analyser les modifications indexées avec gitleaks dans le hook pre-commit
