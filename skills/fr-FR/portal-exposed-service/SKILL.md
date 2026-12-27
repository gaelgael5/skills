---
name: portal-exposed-service
description: "Comment l'agent de code déclare (ou révoque) un service exposé dans l'annuaire du portail en s'authentifiant par code TOTP éphémère, avec chemin d'entrée et liste blanche des routes TOTP. À charger quand le projet expose une UI, une API ou un outil web à atteindre de l'extérieur, quand tu lances `scripts/declarer-exposition.sh`, appelles `/me/expositions` ou la primitive MCP `totp_code`, ou modifies `TOTP_METHODS` côté portail."
---
# Déclarer un service exposé au portail (annuaire, code TOTP)

S'applique dès qu'un projet expose un ou plusieurs services (UI d'administration, API, outil web) à atteindre de l'extérieur et que tu dois les déclarer au portail — l'annuaire des services exposés. Ne s'applique pas à un projet qui n'expose rien.

## Le principe : un code éphémère, jamais un secret admin partagé

Tu authentifies la déclaration par un **code TOTP** obtenu **à la demande**, pas par un secret persistant. Le portail valide le code et autorise l'appel **comme l'utilisateur propriétaire du workspace** (ses rôles, **jamais** admin). Deux raisons non négociables :

- Tu **ne dois pas détenir** le jeton d'infra global (`PORTAL_TOKEN` admin) : ce serait te donner les droits admin sur tout le portail — déclarer sous n'importe quel workspace, appeler toutes les routes `/admin`.
- L'exposition est enregistrée **sous le workspace de l'appelant authentifié** — plus de champ « workspace propriétaire » simplement déclaré et invérifiable.

## Le geste, dans l'ordre

1. **Prérequis (une fois)** : l'utilisateur active son TOTP depuis le portail — page **Gérer → APIKey agents (TOTP)** — et garde le seed (régénérable = rotation, invalide l'ancien).
2. Obtiens un **code à 8 chiffres, valable 30 s**, via la **primitive MCP `totp_code`** (réservée à l'agent de code par le profil MCP ; l'agent web ne l'a pas). Le **seed ne transite jamais par MCP** — seul le code dérivé sort.
3. Pose le code dans la variable d'environnement attendue (`PORTAL_TOKEN`) et lance le script de déploiement / déclaration. Transport : `Authorization: Bearer <login>:<code>`, **jamais** le code en argv.
4. Le portail résout l'utilisateur (`<login>`), valide le code contre son seed (RFC 6238, 8 chiffres, tolérance ±1 pas, anti-rejeu) et enregistre l'exposition **sous son workspace**.

## Le chemin d'entrée, quand la page du service ne vit pas sur `/`

Certains services n'ont **pas de page à la racine** (vmui de VictoriaMetrics vit sous `/vmui/`, Browserless n'a rien sur `/`) : sans indication, le lien de l'annuaire ouvre une page vide ou en erreur. La déclaration porte un **chemin d'entrée optionnel** :

- `scripts/declarer-exposition.sh … --path /vmui/` (champ API : `entry_path`) ;
- il est restitué dans l'**URL publique** du listing — c'est ce que le lien de l'annuaire ouvre ; le proxy, lui, relaie **tous** les chemins quoi qu'il arrive ;
- le portail le valide : chemin **absolu simple** (`/segments/`), **sans query ni fragment ni traversée** — aucun secret dans l'URL (standard « Exposer un service interne… ») ;
- l'upsert le rafraîchit comme le reste : l'omettre le remet à la racine.

**Règle** : si la page d'entrée du service n'est pas `/`, ta déclaration DOIT porter `--path`. Un lien qui tombe sur une page vide est un défaut de déclaration, pas du proxy.

## Les routes REST accessibles au code TOTP

Le code TOTP n'ouvre **qu'une liste blanche de routes**, déclarée côté portail (constante `TOTP_METHODS`) et **exposée en direct** par `GET /me/totp/methods` — c'est cette liste qu'affiche la page Gérer → TOTP. **Toute route non listée refuse le code TOTP.**

À ce jour, **deux** méthodes y sont ouvertes — le cycle complet d'un agent sur SES services :

| Méthode | Route | Rôle |
|---|---|---|
| `PUT` | `/me/expositions` | Déclarer un service exposé, **sous le workspace de l'appelant** |
| `DELETE` | `/me/expositions/{slug}` | Révoquer un de **ses** services (celui d'un autre est introuvable, 404) |

La révocation accepte **aussi** la session (IHM) : la dépendance combinée traite tout Bearer présent comme un TOTP (invalide = 401, jamais de repli silencieux vers la session).

Étendre cette liste est un **acte explicite** : ajoute la route à `TOTP_METHODS` **ET** protège son handler par la dépendance TOTP (`require_totp_user`, ou `require_user_or_totp` pour une route aussi ouverte à la session). Jamais l'un sans l'autre — sinon la liste ment (route ouverte mais non affichée, ou affichée mais non protégée). Cette table, la constante `TOTP_METHODS` et la page « méthodes » doivent rester le **miroir exact** de ce qui est réellement joignable au code.

## Invariants de sécurité

- **Code éphémère** (30 s) : jamais persisté sur la machine ni dans le workspace, **jamais journalisé** — ni le code, ni le seed.
- **Seed hors MCP** : la primitive ne rend que le code dérivé, jamais le seed ; type `Secret`.
- **Identité scopée** : l'appel vaut avec les rôles de l'utilisateur, **jamais** admin. Le réseau ou l'appel n'est pas une preuve d'identité — c'est le code qui l'est (standard réseau : « le réseau n'est jamais une preuve d'identité »).
- **Liste blanche** : seule une route inscrite dans `TOTP_METHODS` **et** protégée par la dépendance TOTP accepte le code.

## Pièges connus

- **TOTP non activé** → `401`. L'utilisateur doit d'abord activer son seed (Gérer → TOTP).
- **Horloge décalée** : tolérance ±1 pas (±30 s). Une VM à l'heure fausse fait échouer la validation — synchronise l'horloge de la machine.
- **Anti-rejeu** : un code déjà consommé est refusé dans sa fenêtre. Chaque appel est un one-shot ; un enchaînement (déclarer puis révoquer) exige **deux codes de pas différents** — régénère via MCP entre les deux.
- **Ne journalise jamais le code** : il apparaîtrait en clair dans les logs du script de déploiement ou du portail.

## Avant de déclarer terminé

- [ ] La déclaration s'authentifie par **code TOTP** (`Bearer <login>:<code>`), jamais par le `PORTAL_TOKEN` admin partagé dans un workspace utilisateur.
- [ ] Le code est obtenu via la primitive MCP `totp_code`, éphémère, **jamais journalisé** ni persisté.
- [ ] Toute route ouverte au TOTP est **inscrite dans `TOTP_METHODS`** ET protégée par la dépendance TOTP.
- [ ] L'exposition est enregistrée **sous le workspace de l'appelant authentifié**, pas sous un workspace déclaré librement.
- [ ] Tout service dont la page d'entrée n'est pas `/` est déclaré avec **`--path`** (`entry_path`).
- [ ] Un service devenu inutile est **révoqué par son agent** (`DELETE /me/expositions/<slug>` au TOTP) — les expositions mortes ne s'accumulent pas.

---
Source : docflow `globals` — « Fichier d'instructions — Déclarer un service exposé au portail (annuaire, code TOTP) » (b79f31fe), révision 3.
