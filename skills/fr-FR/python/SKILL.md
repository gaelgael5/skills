---
name: python
description: "Conventions Python du projet (async, pydantic v2, structlog, nommage par source de donnée, gestion d'erreurs, pytest, ruff/mypy). À charger dès que le dépôt contient un `pyproject.toml` (ou `setup.py` / `requirements.txt`) et avant d'écrire, modifier, tester ou relire du code `.py`."
---
# Python — conventions et pièges

Cette skill donne la **forme Python** de ce qu'exigent les skills agnostiques (`tests`, `static-analysis`, `observability-logs`…) : elle s'y ajoute, elle ne les remplace pas. Un dépôt Python avec un front charge aussi la skill `typescript-frontend`. La branche de travail, les machines de test, la livraison et la définition de « terminé » sont dans le fichier d'instructions du projet : ne les redéfinis pas ici.

## Conventions

- Python 3.12+, async/await partout — **jamais** de `subprocess.run` ni d'I/O bloquant dans un chemin asynchrone.
- pydantic v2, `extra="forbid"` sur **tous** les modèles de configuration.
- Journalise avec `structlog.get_logger(__name__)` — **jamais** `print()`. Un secret ne se déballe qu'au point d'injection.
- `from __future__ import annotations` en tête de fichier, annotations de type partout.
- Fichiers de 300 lignes maximum ; une classe = une responsabilité ; méthodes de 5 à 15 lignes.
- Valide les entrées utilisateur par regex stricte AVANT tout usage en chemin, identifiant ou nom d'hôte — la concaténation de chaînes est une faute.

## Nommage

| Élément | Convention |
|---|---|
| Fichiers, fonctions, variables | `snake_case` |
| Classes | `PascalCase` |
| Constantes | `UPPER_SNAKE` |
| Privé | préfixe `_` |

**Préfixe selon la SOURCE de la donnée** — le nom seul dit alors ce qu'une méthode touche, et donc comment la tester :

| Préfixe | Ce que la méthode fait |
|---|---|
| `db_` | lit ou écrit en base |
| `file_` | lit ou écrit un fichier |
| `resolve_` | orchestre les deux, et décide |

Le nom dit ce que la fonction **fait**, pas comment : `resolve_agent_avatar()`, pas `process()` ni `handle()`.

## Erreurs

- **Aucun repli silencieux.** Une valeur par défaut qui masque une donnée manquante transforme un bug en comportement, et le symptôme apparaît loin de sa cause. `state.get("team_id", "team1")` est une faute : exige la donnée et lève sinon.
- **Aucun `except` nu ni `except: pass`.** Attrape une exception précise, journalise le contexte, et relance si l'appelant doit savoir.
- **Traite les erreurs à la frontière**, pas au milieu : la couche qui peut décider quoi faire les attrape, les autres les laissent passer.
- Aucune constante magique : une valeur qui décide se nomme.

## Tests

Cadre : **pytest** + **pytest-asyncio**. Fixtures partagées dans `conftest.py`, un fichier de test par module. Fichiers temporaires via la fixture `tmp_path`, jamais le dépôt.

Ce que tu testes obligatoirement, selon les préfixes :

- chaque `db_*` avec une doublure — **dont le cas « rien trouvé »** ;
- chaque `file_*` avec `tmp_path` ;
- chaque `resolve_*` par un test de flux complet plus ses branches d'arrêt.

Récursivité : profondeur 0, profondeur 1, profondeur maximale — l'erreur de profondeur est **rendue**, jamais un débordement de pile — et le cas des données circulaires.

```bash
uv run pytest -v
uv run pytest tests/test_module.py -v
uv run pytest --cov=src --cov-report=term-missing
uv run pytest -x -v          # arrêt au premier échec
```

## Analyse statique

Déclare la version du langage et le chemin du rapport de couverture, sinon la couverture est lue à zéro :

```properties
sonar.python.version=3.12
sonar.python.coverage.reportPaths=coverage.xml
```

Produis le rapport **avant** l'analyse : `uv run pytest --cov=src --cov-report=xml`.

## Commandes essentielles

Remplace `<pkg>` par le nom réel du paquet.

```bash
cd backend && uv sync
cd backend && uv run uvicorn <pkg>.app:app --reload
cd backend && uv run pytest -v
cd backend && uv run ruff check src/ tests/
cd backend && uv run ruff format src/ tests/
cd backend && uv run mypy src/
```

## Patrons de conception

Les patrons sont agnostiques et vivent à part : charge la skill `design-patterns`. Leurs exemples y sont écrits en Python — c'est le langage d'illustration, pas une prescription.

## Pièges connus

- **`extra="forbid"` n'est pas décoratif.** Sans lui, une clef de configuration mal orthographiée est ignorée en silence et le défaut s'applique — le symptôme apparaît en production, loin de sa cause.
- **`from __future__ import annotations` change le sens des annotations** : elles deviennent des chaînes. Ce qui les lit à l'exécution — pydantic, certains décorateurs — doit pouvoir les résoudre ; un type importé sous `if TYPE_CHECKING:` ne le sera pas.
- **`structlog` réserve la clef `event`** pour le message. `log.info("truc", event=x)` lève un `TypeError` **à l'exécution**, jamais au lint.
- **Le formateur n'est pas le linter.** `ruff check` et `ruff format` sont deux commandes ; passer l'une ne dit rien de l'autre.
- **Une violation de contrainte en base avorte la transaction entière** — ce n'est pas un piège Python mais il se manifeste ici : charge la skill `postgresql`.

## Avant de déclarer terminé

- [ ] `ruff check`, `ruff format --check` et `mypy` passent sur le périmètre modifié.
- [ ] Aucun I/O bloquant introduit dans un chemin asynchrone.
- [ ] Les modèles de configuration ajoutés portent `extra="forbid"`.
- [ ] Aucun repli silencieux, aucun `except` nu ajouté.
- [ ] Les méthodes ajoutées portent le préfixe de leur source, et sont testées en conséquence.
- [ ] Les entrées utilisateur nouvelles sont validées avant tout usage en chemin ou identifiant.

---
Source : docflow `globals` — « Fichier d'instructions — spécificités Python » (7019bc38), révision 3.
