---
name: docflow-deployment
description: "Répertoire de déploiement, commande exacte et référence unique de procédure pour livrer docflow sur une machine de test. À charger AVANT de déployer docflow, de toucher à `dev-deploy.sh`, ou de lire les journaux du service déployé. Complète la skill `test-machine-deployment`, qui porte la doctrine (procédure incontournable, alias recyclés, aucune retouche manuelle de la cible) sans connaître les chemins de ce dépôt."
---
# Déployer docflow sur une machine de test — ce qui est propre à ce dépôt

La **doctrine** est dans la skill `test-machine-deployment` : livrer passe toujours par la
procédure, un alias qui répond ne prouve rien, aucune retouche manuelle de la cible hors
du script. Charge-la aussi — cette skill ne la répète pas, elle l'ancre.

## Les valeurs de ce dépôt

- **Répertoire de déploiement** : `/opt/docflow`
- **Script** : `dev-deploy.sh`, à la racine du dépôt, lancé avec l'argument de branche
- **Commande** :

```bash
ssh test1 && cd /opt/docflow && sudo ./dev-deploy.sh dev
```

- **Procédure complète, première installation incluse** : `deploy/DEPLOY.md`,
  § *Déploiement dev (VM de test)*. C'est la **référence unique** — ne la duplique pas
  ici ni ailleurs : deux procédures qui divergent sont pires qu'une seule imparfaite.

## Le correctif d'infra va DANS le script

Une permission à poser, un service à initialiser, la migration d'un annexe : jamais en
`docker exec` ni en édition de fichier sur l'hôte. Ça se met dans `dev-deploy.sh`, de
sorte qu'un simple relancement l'applique et que la prochaine machine en hérite. Une
commande one-off tapée sur l'hôte est **perdue au redéploiement suivant et introuvable
pour le prochain agent**.

## Déclaration à l'annuaire

Le service `docflow` se déclare au portail à la fin du déploiement, après le smoke test —
**déjà implémenté dans `dev-deploy.sh`**. L'authentification se fait par **code TOTP**
(primitive MCP `totp_code`), jamais par le jeton admin partagé, et le code ne se
journalise ni ne passe en argument de commande. Le geste est porté par la skill
`portal-exposed-service`.

## État des machines — vérifié le 2026-10-03

`test1` n'a **aucune entrée** dans `~/.ssh/config` et ne résout pas. `test2` y est déclaré
(`100.74.119.10`) mais le saut échoue en `No route to host`. **Les deux machines sont donc
injoignables depuis l'environnement de travail courant** : tant que c'est le cas, le
déploiement est lancé par l'humain — **ne prétends pas l'avoir fait**. L'état courant des
ressources attribuées se tient dans `ia_instructions/tests_and_ressources.md`.

---
Skill de **projet** (dépôt docflow / `doc.yoops.org`), créée en brouillon le 2026-10-03
lors de la migration de `CLAUDE.md` vers les skills. Reprend ce que le fragment
`ia_instructions/livraison.md` portait et que la skill partagée `test-machine-deployment`
ne pouvait pas connaître : chemin, commande exacte, référence de procédure.
