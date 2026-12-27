---
name: harpocrate-contracts
description: "Contrats inter-projets d'Harpocrate. À charger AVANT de modifier docs/vault.md, app/api/v1/api_key_openapi.py, app/api/v1/connect.py, app/core/api_key_token.py, sdk-python/, cli-bash/, sync_protocol.py, webhooks_notify.py ou le format des backups, en plus de la skill partagée interface-contracts."
---
# Harpocrate — contrats exposés aux projets consommateurs

> Skill de projet : règles **propres au dépôt Harpocrate**, à charger EN PLUS de la skill partagée
> de la technologie (qui porte les règles générales). Contenu repris mot pour mot des fragments
> d'instructions du projet (docflow `harpocrate`, version du 2026-09-29), sans les parties couvertes
> par les skills partagées ; complété le 2026-10-03 (flux « Se connecter avec Harpocrate »).

## Harpocrate fournisseur de contrats

Tous les projets de la maison consomment Harpocrate (globals › « STANDARD — Sécurité :
secrets et coffres Harpocrate », révision 2026-09-20). Pour eux, **seuls font foi** :

| Contrat | Où il vit ici |
|---|---|
| Guide de consommation (API key, déchiffrement client, référence, cache, erreurs, logs) | `docs/vault.md` |
| Contrat API key | `GET /v1/openapi-api-key.json` (`app/api/v1/api_key_openapi.py`) |
| SDK distribués | `GET /v1/sdk/python-wheel`, `GET /v1/sdk/cli-bash` (`sdk-python/`, `cli-bash/`) |
| Format du token `hrpv_*` | `app/core/api_key_token.py` |
| Flux « Se connecter avec Harpocrate » | `GET /v1/openapi-connect.json` (`app/api/v1/connect.py`), `sdk-python/harpocrate/connect.py`, docflow « Contrat — « Se connecter avec Harpocrate » » |

Toute modification de l'un d'eux est une **modification de contrat inter-projets** : la
signaler à l'utilisateur **avant** de l'écrire, mettre à jour ensemble tous les éléments
concernés, et publier l'article docflow correspondant. Une rupture (champ renommé, code
d'erreur changé, format de token, algorithme du scellé) casse les consommateurs sans que
ce dépôt ne le voie.

Autres contrats internes à surveiller : protocole de réplication MQTT entre instances
(`services/sync_protocol.py`, `sync_apply.py`), `webhooks_notify.py`, format des exports
chiffrés et des backups `age`.

Documentation existante : le wiki bilingue `harpocrate.wiki/` (dépôt séparé
`gaelgael5/harpocrate.wiki`, branche `master`) porte la doc utilisateur/exploitation FR/EN.
Le bloc docflow `documentation` (workspace `harpocrate`, créé le 2026-09-23) reçoit les
**articles de contrat** et ce que les agents apprennent. Ne pas recopier un article dans les
deux : l'un référence l'autre.

## Part de checklist propre au dépôt

- [ ] Si `docs/vault.md`, un contrat OpenAPI (`openapi-api-key.json`, `openapi-connect.json`), un SDK ou le format `hrpv_*` a bougé : les éléments sont cohérents et l'utilisateur a été prévenu avant
