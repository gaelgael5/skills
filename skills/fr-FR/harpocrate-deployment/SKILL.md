---
name: harpocrate-deployment
description: "Déploiement propre au dépôt Harpocrate. À charger AVANT d'intervenir sur test1 (ssh test1), de lancer ou modifier dev-deploy.sh, scripts/*.sh ou un docker-compose*.yml, en plus de la skill partagée test-machine-deployment."
---
# Harpocrate — chemins de déploiement, test1 et état de dev-deploy.sh

> Skill de projet : règles **propres au dépôt Harpocrate**, à charger EN PLUS de la skill partagée
> de la technologie (qui porte les règles générales). Contenu repris mot pour mot des fragments
> d'instructions du projet (docflow `harpocrate`, version du 2026-09-29), sans les parties couvertes
> par les skills partagées.

## Les trois chemins de déploiement

| Chemin | Script | Pour qui |
|---|---|---|
| Dev / test (build local) | `./dev-deploy.sh [branche] [--reset]` + `docker-compose-dev.yml` | **l'agent**, sur `test1`, librement |
| Prod (images GHCR) | `scripts/setup.sh` puis `scripts/refresh.sh` + `docker-compose.yml` | l'utilisateur, **jamais l'agent** |
| Intégration LXC Proxmox | `scripts/run-test.sh` (docflow « Procédure de test d'intégration (LXC) ») | l'utilisateur, sur demande |

Images publiées par `.github/workflows/build-images.yml` (GHCR). Multi-instances :
`docker-compose.cluster.yml` (Mosquitto). HA Postgres : `infra/patroni/`, `infra/etcd/`.

## Machine de test test1

`test1` est **à la disposition de l'agent** pour livrer, tester et valider — rien à demander
pour s'en servir. C'est là que le test est le plus révélateur : **la privilégier** pour valider.

- Ce qui a été constaté sur la machine (nom d'hôte, versions, stacks voisines, ports libres) est
  tenu dans le dépôt, fichier `ia_instructions/tests_and_ressources.md` — le lire avant d'agir,
  le mettre à jour quand l'état change.
- **Avant chaque intervention** : `ssh test1 hostname` doit rendre `host-test-23` ; sinon
  l'alias a été recyclé → s'arrêter et le signaler.
- Premier déploiement : cloner la branche `dev` dans un répertoire propre à Harpocrate, et
  isoler la stack par les variables du STANDARD « Instance de dev/test » §3 — `DATA_ROOT`
  dédié, `COMPOSE_PROJECT_NAME=harpocrate`, ports hôte choisis **parmi ceux vérifiés libres**
  au moment du déploiement (jamais devinés, jamais pris à une autre stack). Le dépôt est
  public : cloner en **HTTPS** (`REPO_URL=https://github.com/gaelgael5/harpocrate.git`), la
  machine n'a pas de clé GitHub.
- Cohabitation sur une machine partagée : n'agir que sur le projet compose `harpocrate` ;
  jamais `docker system prune`, jamais un `down`/`rm` sur un autre projet, jamais de volume
  d'autrui.

## État de dev-deploy.sh face au standard

Chaque garde vient d'une panne réelle ; lire les leçons (globals › « Déploiement et machines
de test — leçons d'incidents réels ») **avant de retirer une garde**.

| # | Garde exigée | `dev-deploy.sh` (2026-09-23) |
|---|---|---|
| 0 | Survivre à la perte de session : ignorer SIGHUP, journaliser dans un fichier (drapeau pour désactiver) | ❌ absent |
| 1 | Prérequis vérifiés, message contenant la commande d'installation | ✅ docker, compose v2 |
| 2 | Se mettre à jour depuis git **puis se ré-exécuter** dans sa version fraîche ; mode bootstrap deploy key si dépôt privé | ⚠ `git pull --ff-only` mais **pas de ré-exécution** |
| 3 | Initialisation idempotente, jamais de régénération de ce qui est durable | ✅ `data/` |
| 4 | Compléter la config sans écraser l'existante | ✅ `.env` généré si absent, `sync_new_vars_from_example` sinon |
| 5 | Construire depuis la copie fraîche, `down --remove-orphans`, relancer | ✅ |
| 6 | Sondes de port **après** l'arrêt, jamais avant | ⚠ `detect_frontend_https_port` interroge la stack **avant** l'arrêt (seulement à la création du `.env`) |
| 7 | Attendre un conteneur réellement exécutable avant de migrer | ➖ migrations au boot du backend (lifespan) |
| 8 | Vérifier que le schéma est à jour, pas seulement le code de retour | ❌ aucun contrôle de `_migrations` |
| 9 | Contrôle de santé final avec plafond, sur le bon port | ❌ se contente de `compose ps` |
| 10 | Purge hebdomadaire bornée (cache de build + images détaggées, témoin horodaté, jamais bloquante) | ❌ absent — et sur `test1` partagée, **ne purger que ses propres images** |
| 11 | Modes destructifs isolés, explicites, confirmés | ⚠ `--reset` explicite mais **sans confirmation** |

Autres points relevés : le script **affiche en clair** le mot de passe admin local généré
(à proscrire dès que la sortie est journalisée, garde 0) ; `REPO_URL` par défaut en SSH ;
Postgres publié sur `0.0.0.0:5432` dans `docker-compose-dev.yml`.

Ces écarts sont **à traiter dans une tâche dédiée** validée par l'utilisateur, pas au passage
d'un autre travail.

## Valider sur `test1` — procédure éprouvée (2026-10-03)

Faute de contrôles dans `dev-deploy.sh` (gardes 8 et 9), **vérifier le résultat soi-même**, par lecture
seule, après chaque déploiement :

- schéma : `docker exec harpocrate-postgres sh -c 'psql -U $POSTGRES_USER -d $POSTGRES_DB -tAc "SELECT max(filename) FROM _migrations"'`
  doit rendre la dernière migration du dépôt ;
- santé : `curl -sk -o /dev/null -w '%{http_code}' https://127.0.0.1:8443/v1/health` doit rendre `200`.

**Ne jamais afficher `/root/harpocrate-deploy.log` ni le `.env`** : le script y écrit le mot de passe
admin local en clair (le 2026-10-03, un filtre `grep -v` incomplet l'a laissé passer). Lire les
valeurs **sur la machine**, dans le shell distant, sans les renvoyer.

Pages protégées : l'admin local doit avoir initialisé sa crypto (`/first-login`) puis déverrouillé
(`/unlock`) ; l'état déverrouillé ne vit qu'en mémoire — naviguer **par les liens de l'application**,
jamais par un rechargement complet. Le script `/root/harpocrate-ui-check.py` (sur `test1`) pilote ce
parcours dans `browserless` (`127.0.0.1:3000`, sans jeton) : clics par le DOM (`element.click()`),
les contrôles Mantine n'étant pas cliquables par Puppeteer ; le navigateur est en anglais.

Le `.env` généré depuis `.env.example` porte des valeurs Keycloak d'exemple : l'UI affiche alors un
onglet Keycloak inopérant à côté de « Local admin ».
