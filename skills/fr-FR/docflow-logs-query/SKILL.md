---
name: docflow-logs-query
description: "Sélecteur de flux et pièges de labels pour interroger les journaux de l'instance docflow avec la primitive MCP `logs_query`. À charger AVANT d'interroger les journaux de docflow, et avant de conclure quoi que ce soit d'un résultat vide : ici un mauvais label ne rend pas une erreur, il rend les journaux d'un service voisin ou zéro ligne — deux réponses qui ressemblent à « l'application ne journalise rien ». Complète la skill `observability-logs`, qui traite l'émission des journaux et non leur interrogation."
---
# Interroger les journaux de l'instance docflow

La centralisation est accessible par la primitive MCP **`logs_query`**.

Cette skill ne dit pas comment *écrire* un journal — c'est la skill `observability-logs`
qui le porte. Elle dit comment **interroger** celui de cette instance sans se tromper de
flux, parce que l'erreur ne se signale pas : elle rend un résultat plausible.

## Le sélecteur

```
{host="docflow-dev", compose_service="app"}
```

C'est le sélecteur de l'instance docflow. Pas un autre.

## Quatre pièges de labels, tous vérifiés

Chacun produit une réponse **qui ressemble à une information** plutôt qu'à une erreur.
C'est ce qui les rend coûteux.

- **`compose_project="deploy"` seul ne suffit pas.** Ce label est **partagé** avec le
  portail devpod (host `dev.yoops.org`, services `caddy` / `portal`) : filtrer dessus
  rend les erreurs du portail et non les tiennes. Tu diagnostiqueras le voisin en
  croyant lire docflow.
- **`host="doc.yoops.org"` n'existe pas comme valeur de label.** C'est l'URL publique du
  service, pas son nom d'hôte de collecte. Un sélecteur bâti dessus rend zéro ligne.
- **`detected_level` n'est pas un label de flux.** `{… detected_level="error"}` rend 0
  même quand des lignes d'erreur existent — le niveau est dans le **contenu**, c'est
  donc sur le contenu qu'il faut filtrer.
- **Zéro ligne n'est pas « pas de log ».** Tant que tu n'as pas obtenu de lignes avec le
  sélecteur ci-dessus, tu n'as pas établi que l'application est muette : tu as établi que
  ta question était mal posée. Reviens au sélecteur connu avant de conclure.

## Avant de conclure d'un résultat vide

- [ ] Le sélecteur est exactement `{host="docflow-dev", compose_service="app"}`.
- [ ] Le filtrage par niveau porte sur le **contenu**, pas sur `detected_level`.
- [ ] Un résultat vide a été confronté au sélecteur nu (sans filtre de contenu) avant
      d'être rapporté comme « l'application ne journalise pas ».

---
Skill de **projet** (dépôt docflow / `doc.yoops.org`), créée en brouillon le 2026-10-03
lors de la migration de `CLAUDE.md` vers les skills. Reprend, au mot près, le fragment
`ia_instructions/logs.md` dont la skill partagée `observability-logs` ne couvrait pas le
versant interrogation.
