---
name: oidc-authentication
description: "Règles d'authentification des humains via le fournisseur d'identité OIDC de la maison : client dédié, rôles portés par le fournisseur, fail closed, login dérivé, cookie de session, redirections. À charger quand le projet déclare un client OIDC ou dépend d'une bibliothèque OIDC, et avant de toucher au login, aux rôles, aux routes protégées, au cookie de session ou à la redirection après connexion (pas pour un service sans utilisateur humain)."
---
# Authentification OIDC

Ces règles valent quel que soit le langage, pour tout projet qui authentifie des humains via le fournisseur d'identité de la maison. Un service sans utilisateur humain (traitement de fond, outillage) n'est pas concerné.

## Règles

- Fournisseur d'identité de la maison, royaume commun, **client dédié au projet**.
- Les rôles sont portés par le fournisseur, **jamais recopiés en dur** dans le code.
- Le secret client vient du gestionnaire de secrets, jamais d'un fichier versionné.
- **Fail closed** : une route sans autorisation explicite est refusée, pas ouverte.

## Pièges connus

- **Le login se dérive, il ne se lit pas.** Un identifiant utilisateur construit depuis une revendication brute (courriel, nom d'affichage) change quand l'utilisateur change d'adresse, et deux personnes peuvent produire le même. Dérive un login normalisé, valide-le par regex, et fige-le.
- **Une revendication de rôle absente n'est pas un rôle vide** : c'est un jeton qu'on n'a pas su lire. Traiter les deux pareil ouvre l'accès à qui présente un jeton mal formé.
- **Le domaine du cookie de session décide de ce qui reste connecté.** Un sous-domaine oublié déconnecte l'utilisateur à chaque navigation ; un domaine trop large expose la session à des services voisins.
- **Une redirection après connexion est une entrée utilisateur.** Non validée, elle envoie l'utilisateur authentifié vers un site tiers.

## Avant de déclarer terminé

- [ ] Aucune route sensible atteignable sans autorisation, et le cas est **testé**.
- [ ] Aucun rôle codé en dur qui doublerait ce que porte le fournisseur.
- [ ] Le secret client n'apparaît ni dans le dépôt, ni dans un log, ni dans une image.
- [ ] Les cibles de redirection après connexion sont validées contre une liste connue.

---
Source : docflow `globals` — « Fichier d'instructions — spécificités Authentification OIDC » (39ec00d8), révision 1.
