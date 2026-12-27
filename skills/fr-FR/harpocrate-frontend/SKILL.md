---
name: harpocrate-frontend
description: "Règles propres au dépôt Harpocrate pour le frontend. À charger AVANT de modifier un fichier .ts, .tsx ou src/i18n/*.json sous frontend/, en plus de la skill partagée typescript-frontend."
---
# Harpocrate — frontend React / TypeScript

> Skill de projet : règles **propres au dépôt Harpocrate**, à charger EN PLUS de la skill partagée
> de la technologie (qui porte les règles générales). Contenu repris mot pour mot des fragments
> d'instructions du projet (docflow `harpocrate`, version du 2026-09-29), sans les parties couvertes
> par les skills partagées.

## Frontend — spécificités du dépôt

- UI : **Mantine** uniquement (pas de Tailwind, pas de shadcn). État global : **Zustand**
  (`src/stores/` — session, crypto). Validation des réponses API : **Zod** (`src/schemas/`).
  Client HTTP : `src/lib/` (api-client, oidc, query). Formulaires de secrets typés : **RJSF**.
- i18n : `react-i18next`, deux langues **FR et EN** (`src/i18n/fr.json`, `src/i18n/en.json`) —
  toute clef ajoutée l'est dans les deux fichiers.
- Props typées via `interface`, exports nommés.
- **Crypto client : uniquement les helpers de `src/crypto/`** (Argon2id via `hash-wasm`,
  AES-256-GCM et RSA-OAEP-SHA256 via WebCrypto natif, BIP-39). Jamais de KDF ni de primitive
  maison, jamais de valeur dérivée d'un secret envoyée au serveur hors du protocole existant.
- **Sécurité UI** : aucune valeur de secret dans un `console.*`, une notification, un titre de
  page ou une URL. Masquée par défaut, dévoilée sur action explicite de l'utilisateur.
- Tests : `frontend/src/tests/`.

## Commentaires — style du dépôt

Densité de référence : celle du code existant (docstrings de module courtes, commentaires
`# RÈGLE DE SÉCURITÉ : …` au point d'application — ex. middlewares de `app/main.py`). Langue : celle
du fichier touché (majoritairement français côté backend, anglais dans une partie du front) —
ne pas mélanger dans un même fichier.

## Formatage

prettier est déclaré (`devDependencies`, script `format`) **sans fichier de configuration** — ses
défauts (guillemets doubles, points-virgules) sont le style du dépôt. Ne formater **que les
fichiers touchés** (`npx prettier --write <fichiers>`), jamais `npm run format` sur tout `src/` au
milieu d'une tâche : le diff serait noyé. Les fichiers `src/i18n/*.json` sont mis en forme à la main :
y **insérer** les clés, ne jamais les réécrire par un `json.dump` (alignements et ordre perdus).

## Part de checklist propre au dépôt

- [ ] Toute clef i18n ajoutée l'est dans `fr.json` ET `en.json`
- [ ] Modification crypto : aller-retour chiffrement → déchiffrement testé, pas seulement le chiffrement
- [ ] La page modifiée charge sans erreur console (vérifié dans Chromium sur `test1`, voir `harpocrate-deployment`)
