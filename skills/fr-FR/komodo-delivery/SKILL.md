---
name: komodo-delivery
description: "Livraison d'un projet sur Komodo en dev et en uat : les deux fichiers toml du dépôt, les Actions deploy-dev et deploy-uat, le workflow GitHub qui publie les images. À charger quand le dépôt contient `deploy/komodo/`, quand un nouveau projet doit être livré sur Komodo, quand l'utilisateur parle de livrer en dev ou en uat sur Komodo, et avant de créer ou modifier `deploy/komodo/*`, le compose de production ou `build-app.yml`."
---
# Livraison Komodo — dev et uat

Pousser sur `dev` livre la stack `<projet>-dev` ; fusionner dans `main` livre `<projet>-uat`. GitHub publie les images, puis Komodo redéploie. Cette skill dit quoi lire et ce qui ne se négocie pas ; la procédure et les fichiers complets sont dans docflow.

## À lire avant d'écrire quoi que ce soit

Dans docflow, workspace `globals`, avec `get_document` :

1. **La procédure** : `f19493ab-a131-446d-ac53-f77a04376d23` — « STANDARD — Livraison Komodo : environnements dev et uat (procédure) ».
2. **Les fichiers à recopier** : `1c7cfcff-ab39-470a-95db-38b744512ff4` — « STANDARD — Livraison Komodo : fichiers à reprendre ».

Ne réécris aucun de ces fichiers de mémoire. Document introuvable : arrête-toi et signale-le à l'utilisateur.

## Règles

- **Crée toujours les deux fichiers**, `deploy/komodo/<projet>.toml` et `deploy/komodo/<projet>-uat.toml`, avec les mêmes clés, même si seul dev est livré.
- **Les Actions Komodo sont communes à tous les projets.** Vérifie avec l'utilisateur qu'elles existent ; ne les recrée pas par projet, et ne mets pas leur script dans le dépôt.
- **Aucun secret dans le dépôt** : une référence `[[<PROJET>_NOM:HEX-32]]`, que l'Action transforme en variable Komodo.
- **Dev et uat ne partagent rien** : ni port, ni dossier du serveur, ni variable.
- **Rien ne se modifie à la main dans Komodo** : tout passe par les fichiers toml.
- **Fusionner `dev` dans `main` exige une demande explicite de l'utilisateur.**
- **Dépôt privé** : non pris en charge. Arrête-toi et préviens l'utilisateur.

## Avant de déclarer terminé

- [ ] Les deux fichiers toml existent, avec les mêmes clés, et leur test de cohérence passe.
- [ ] Aucune valeur secrète dans le diff.
- [ ] Le workflow publie les images `:dev` et `:uat`, puis prévient Komodo.
- [ ] L'utilisateur a reçu les arguments JSON complets de l'Action et la liste des secrets GitHub à créer.
- [ ] Le site répond et les journaux du service ont été lus, pas seulement la sortie de l'Action.

---
Source : docflow `globals` — « STANDARD — Livraison Komodo : environnements dev et uat (procédure) » (f19493ab), révision 1.
Source : docflow `globals` — « STANDARD — Livraison Komodo : fichiers à reprendre » (1c7cfcff), révision 1.
