🇫🇷 Version française | [🇬🇧 English version](developer_guide.md)

---

# Guide développeur

## Installation locale

Voir le [README](../../README.fr.md) racine pour les prérequis et
commandes, et [docs/operations.fr.md](../operations.fr.md) pour le setup
Docker + Traefik.

## Carte des modules

Voir [docs/architecture/](../architecture/) pour le détail par composant
(engine, API, frontend, infra).

## Référence API

- REST : documentation Swagger interactive générée par FastAPI, servie sur
  `/docs` (par ex. `http://localhost:8000/docs`, ou `.../api/docs` derrière
  Traefik).
- WebSocket (`/ws/game`, non couvert par Swagger) : le serveur envoie un
  payload JSON à la connexion puis après chaque tour, de la forme
  `Simulation.to_dict()` :

  ```json
  {
    "turn": 12,
    "result": "in_progress",
    "mothership": { "row": 10, "col": 4 },
    "drones": [
      {
        "row": 8, "col": 6, "heading": [1, 0],
        "detection_state": "searching",
        "strategy": "greedy_max_probability"
      }
    ],
    "vessel": { "row": 20, "col": 30 },
    "detection_events": [],
    "probability_map": [[0.001, 0.002, "..."], "..."]
  }
  ```

  `result` vaut `in_progress`, `blue_wins`, ou `red_wins`. La connexion est
  une `Simulation` par socket ; le client n'envoie rien une fois la partie
  lancée.

- Scénario : le client règle la partie avec des paramètres de requête
  optionnels sur l'URL de connexion, par ex. `/ws/game?drone_count=4&grid_rows=30`.
  Les paramètres absents gardent leur valeur par défaut.

  | Paramètre | Défaut | Bornes |
  |---|---|---|
  | `grid_rows`, `grid_cols` | 50 | 20 à 100 |
  | `drone_count` | 2 | 1 à 6 |
  | `max_turns` | 200 | 10 à 1000 |
  | `drone_speed` | 2 | 1 à 5 |
  | `vessel_speed` | 1 | 1 à 3 |
  | `mothership_range` | 5 | 1 à 20 |
  | `sync_interval` | 10 | 1 à 50 |
  | `step_interval` (secondes par tour) | 0,2 | 0,05 à 2 |
  | `seed` | tirée au hasard | 0 à 2^53 - 1 |

  Rejeu : le premier message porte aussi `scenario`, le jeu complet de
  paramètres avec la graine utilisée. Ouvrir une partie avec les mêmes
  paramètres et la même graine la rejoue tour pour tour (une seule graine
  pilote tous les tirages : placement, changements de stratégie, détections
  sonar).

  Chaque message transporte toute la carte de probabilité : `grid_rows *
  grid_cols / step_interval` doit rester sous 50 000 cellules par seconde
  (une grille 100x100 demande au moins 0,2 s par tour). Un paramètre invalide
  ou inconnu reçoit un seul message,
  `{"error": "invalid_scenario", "details": [{"field": ..., "message": ...}]}`,
  puis le socket se ferme avec le code 1008.

## Brancher un nouvel algorithme

Le moteur est conçu pour qu'une nouvelle logique de décision puisse être
ajoutée sans toucher à la boucle de tour de `Simulation`.

### Une nouvelle stratégie de recherche (comment les drones cherchent)

Implémenter `SearchStrategy` (`engine/search_strategy.py`) :

```python
class MyStrategy(SearchStrategy):
    @property
    def name(self) -> str:
        return "my_strategy"  # identifiant stable, exposé à l'API/frontend

    def next_target(
        self,
        position: tuple[int, int],
        speed: int,
        grid: Grid,
        probability_map: ProbabilityMap,
    ) -> tuple[int, int]:
        # retourne la case (row, col) vers laquelle se déplacer ce tour
        ...
```

Ajouter une instance de cette stratégie au pool passé à
`StrategyAssignment` lors de la construction d'une `Simulation`. Chaque
drone tire indépendamment une chance de basculer vers une stratégie
choisie au hasard dans ce pool à chaque tour
(`StrategyAssignment.advance()`), donc une nouvelle stratégie n'a qu'à être
présente dans le pool pour commencer à être utilisée, aucun autre
câblage nécessaire.

### Un nouveau comportement Red (évasion, mouvement)

Le comportement de Red vit dans `engine/red_behavior.py` sous forme de
simples fonctions (`red_baseline_target`, `red_evasion_target`,
`blue_units_within_range`) plutôt qu'une interface de stratégie, Red ayant
un processus de décision unique et déterministe (pas un pool tournant).
Ajouter une nouvelle fonction suivant la même forme de signature (position
courante, positions Blue/info de menace, grille → prochaine cible) et
l'appeler depuis l'étape de mouvement Red de `Simulation`, à la place (ou en
complément, derrière une condition) de l'existante.

### Une nouvelle loi de détection sonar

`SonarModel` (`engine/sonar_model.py`) encapsule la géométrie du cône et la
loi de probabilité de détection dans une seule classe. Pour essayer une loi
différente (par ex. une fonction de décroissance différente, un demi-angle
de cône différent), soit modifier directement son intérieur, soit
introduire une deuxième implémentation avec la même surface publique
(`range_cells`, la méthode de probabilité de détection) et l'injecter
partout où `Simulation` est construite.

## Conventions de test

Miroir la structure des sources sous `tests/engine/`, `tests/api/`,
`frontend/src/**/__tests__/`. Le TDD (red-green-refactor) est le workflow
attendu pour les changements engine et API.
