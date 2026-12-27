---
name: postgresql
description: "Règles d'état en base PostgreSQL : migrations immuables, requêtes paramétrées, transactions, idempotence et pièges de contraintes. À charger dès que le dépôt porte des migrations (`migrations/`, `alembic/versions/`) ou dépend d'un pilote PostgreSQL, et avant d'écrire une migration, une requête SQL ou du code d'accès aux données."
---
# PostgreSQL — migrations et état en base

Si le projet n'a **pas** de base (état sur fichiers atomiques), cette skill ne s'applique pas, et ajouter une base est **hors périmètre** : c'est une décision d'architecture, pas un détail. La branche de travail, les machines de test, la livraison et la définition de « terminé » sont dans le fichier d'instructions du projet : ne les redéfinis pas ici.

## Règles

- Les migrations sont des fichiers **numérotés immuables**. Une migration appliquée ne s'édite JAMAIS : elle est déjà jouée ailleurs, la corriger fait diverger les bases.
- Réconciliation **additive** : ajouter une colonne nullable est automatique ; renommer ou supprimer exige une migration explicite, relue.
- Requêtes **toujours paramétrées**. Une f-string dans du SQL est une faute, pas un raccourci.
- Une opération de cycle de vie = **une** transaction.
- Les invariants qu'un DDL ne sait pas exprimer sont validés applicativement **et testés**.

## Pièges connus

- **Une violation de contrainte avorte la transaction entière.** Un `INSERT` en conflit ne se rattrape pas par un simple `try/except` si la transaction doit continuer : il faut un point de sauvegarde (`SAVEPOINT` / `begin_nested`). C'est décisif quand le conflit est le cas **normal** — une idempotence portée par une contrainte d'unicité, par exemple.
- **L'idempotence se joue à l'écriture, jamais par une lecture préalable.** Entre un `SELECT` et un `INSERT`, deux appels concurrents passent tous les deux. Insère, et laisse la base trancher.
- **Vérifie une migration sur une base vierge ET sur une base existante.** Une migration qui ne passe que sur l'une des deux se découvre en production.
- **Un numéro de migration se collisionne dès qu'on travaille à plusieurs.** Vérifie le dernier numéro réellement présent avant d'en créer un — pas celui dont tu crois te souvenir.
- **Une table peut déjà exister.** Avant d'en créer une, cherche son nom dans les migrations et le schéma : trouver une table écrite il y a longtemps et jamais appelée est plus fréquent qu'on ne le croit.

## Avant de déclarer terminé

- [ ] La migration ajoutée porte un numéro libre, vérifié contre l'existant.
- [ ] Elle rejoue sur base vierge **et** sur base existante.
- [ ] Aucune migration déjà appliquée n'a été modifiée.
- [ ] Aucune requête construite par concaténation ou f-string.
- [ ] Le nom de toute table ou colonne ajoutée a été cherché avant, pour ne pas doubler l'existant.

---
Source : docflow `globals` — « Fichier d'instructions — spécificités PostgreSQL » (a547fcef), révision 1.
