---
name: harpocrate-backend
description: "Règles propres au dépôt Harpocrate pour le backend. À charger AVANT de modifier un fichier .py de backend/ ou un fichier SQL de backend/migrations/, en plus des skills partagées python et postgresql."
---
# Harpocrate — backend Python et base PostgreSQL

> Skill de projet : règles **propres au dépôt Harpocrate**, à charger EN PLUS de la skill partagée
> de la technologie (qui porte les règles générales). Contenu repris mot pour mot des fragments
> d'instructions du projet (docflow `harpocrate`, version du 2026-09-29), sans les parties couvertes
> par les skills partagées.

## Python — spécificités du dépôt

- **Paquet = `app`** (pas `src/<pkg>`) : `backend/app/`. Point d'entrée `app.main:app`.
- **asyncpg direct, jamais d'ORM.** Accès base dans `app/db/repositories/` (un module par
  agrégat) ; pool via `app/db/pool.py`. Dans ce dépôt, **le module de repository tient le
  rôle du préfixe `db_`** : une nouvelle lecture/écriture en base va dans le repository de
  l'agrégat, pas dans un service.
- **Toujours `settings.effective_db_dsn`**, jamais `settings.db_dsn`, pour toute connexion
  hors pool (LISTEN, `pg_dump`, `psql`…) — cf. `LESSONS.md` [db].
- **Ne jamais capturer le pool** dans une classe ou une closure longue durée :
  `pool = await db_pool.get_pool()` à chaque tick (le pool est recréé après un pairing).
- Processus externes : **uniquement `asyncio.create_subprocess_exec`**, exception assumée
  faute d'API Python équivalente — `pg_dump`, `age`, `age-keygen` (`services/backup.py`,
  `services/age_keygen.py`, `services/snapshot_scheduler.py`). Jamais `subprocess.run`,
  jamais `shell=True`.
- Endpoints : dépendance `require_api_key` pour les routes API key (ne lit **jamais**
  `caller.decryption_key_b64`), `require_admin` pour les routes admin. Rate limiting via
  `Depends(rate_limit_dep(...))` (`app/core/rate_limit.py`), **jamais** `@limiter.limit`
  de slowapi (casse les forward-refs sous `from __future__ import annotations`).
- Tout champ ajouté à une réponse doit être déclaré dans le DTO `response_model`
  (FastAPI filtre en silence le reste) et asserté dans un test sur `r.json()`.
- Dépendances : `cd backend && uv add <pkg>` puis commit de `pyproject.toml` + `uv.lock`.
  Le `Dockerfile` installe via `uv sync --frozen` : **jamais** de dépendance déclarée dans
  le Dockerfile.

### Écarts constatés avec le standard (à signaler, pas à propager ni à « corriger » d'office)

- `app/core/config.py` : `Settings` porte `extra="ignore"` (le standard exige `forbid`).
  Passer à `forbid` avec `env_file=".env"` ferait échouer le boot sur toute variable non
  préfixée du `.env` — décision à prendre par l'utilisateur, pas au passage.
- `mypy` est une dépendance dev mais **aucune configuration mypy** n'existe et la base n'a
  jamais été typée-vérifiée : ne pas présenter `mypy` comme une porte de validation tant que
  ce n'est pas décidé.
- Quelques `except Exception:` larges existent (`core/replication.py`, `api_key_auth.py`,
  `admin_pairing_exec.py`…) : ne pas en ajouter ; les réduire seulement dans une tâche dédiée.

## PostgreSQL — spécificités du dépôt

- PostgreSQL 16, extensions `pgcrypto` et `uuid-ossp` (`db/init/01-extensions.sql`).
  **Source de vérité unique** ; coordination de cluster par `LISTEN/NOTIFY` et advisory locks.
  Pas de Redis, pas de cache distribué.
- Migrations : `backend/migrations/NNN_<nom>.sql` (dernière au 2026-10-03 : `033_connect_clients.sql` — **relire
  `ls backend/migrations` avant d'en créer une**). Appliquées au boot par le lifespan FastAPI
  (`migrations/apply_migrations.py`), chacune dans sa transaction, tracées dans `_migrations`
  **avec leur SHA-256** : éditer une migration déjà appliquée fait **échouer le boot**
  (`checksum mismatch`). Pas de CLI dédiée.
- `SELECT … FOR UPDATE` pour les opérations critiques concurrentes ;
  `async with conn.transaction():` pour tout ce qui touche plusieurs tables.
- Existant à ne pas reproduire : quelques repositories construisent une **liste de colonnes**
  par f-string (`wallets.py`, `remote_backup_connections.py`, `pairing_sessions.py`,
  `scheduled_backups.py`) à partir de constantes ou de champs validés, les valeurs restant
  paramétrées. Ne pas étendre ce motif ; ne jamais y faire entrer une donnée utilisateur.
- `apply_migrations.py` se connecte avec `settings.db_dsn` et journalise via `logging`
  (écarts connus vis-à-vis de `LESSONS.md` [db] et de la règle structlog) — à traiter dans
  une tâche dédiée, pas au passage.
- Test de migration : `backend/tests/test_apply_migrations.py` (runner) ; les tests
  d'intégration sur une vraie base ne tournent que si `HARPOCRATE_DB_DSN_TEST` est défini
  (sinon ils sont **skippés**, ce qui n'est pas un succès — le dire dans le compte rendu). Base jetable disponible sur `test1` : voir `ia_instructions/tests_and_ressources.md`.

## Patrons déjà en place — les réutiliser avant d'en créer

- **Repository** : `backend/app/db/repositories/` (asyncpg, un module par agrégat).
- **Strategy / Adapter** : fournisseurs de backup distants `services/remote_backup_providers/`
  (S3-compatible, SFTP, FTPS, Google Drive ; base `base.py`), exécuteurs de pairing `services/pairing_exec/` (Docker / SSH natif).
- **Observer / Event-driven** : `LISTEN/NOTIFY` (`core/cluster_sync.py`, `services/cluster_notify.py`)
  et MQTT (`core/sync_publisher.py`, `core/sync_consumer.py`).
- **Singleton de module** : `settings` (`core/config.py`), pool (`db/pool.py`) — jamais capturé
  dans un objet longue durée (cf. section « Python — spécificités du dépôt » ci-dessus).

## Commentaires — style du dépôt

Densité de référence : celle du code existant (docstrings de module courtes, commentaires
`# RÈGLE DE SÉCURITÉ : …` au point d'application — ex. middlewares de `app/main.py`). Langue : celle
du fichier touché (majoritairement français côté backend, anglais dans une partie du front) —
ne pas mélanger dans un même fichier.

## Part de checklist propre au dépôt

- [ ] Les accès base ajoutés vivent dans un repository (`app/db/repositories/`), sans SQL construit par f-string
- [ ] Tout champ de réponse ajouté est déclaré dans le DTO `response_model` et asserté dans un test sur `r.json()`
- [ ] Toute connexion hors pool utilise `settings.effective_db_dsn` ; aucun pool capturé dans un objet longue durée
