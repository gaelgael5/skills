---
name: tests
description: "Exigences de test indépendantes du langage : quoi tester, quand, comment nommer, où valider. À charger AVANT d'écrire ou modifier du code de production ou de test, de corriger un bug, de refactoriser, et avant de déclarer une tâche terminée."
---
# Tests — discipline agnostique

Ces règles valent quel que soit le langage. Leur forme concrète (cadre de test, fixtures, commandes) vient de la skill de la technologie du dépôt (`python`, `typescript-frontend`…). La branche de travail, les machines de test, la procédure de livraison et la définition de « terminé » sont dans le fichier d'instructions du projet : ne les redéfinis pas ici.

## Philosophie

- La couverture sert à **trouver ce qui n'est pas testé**, jamais à faire un score.
- Un bon test prouve un comportement, **casse quand ce comportement change**, s'exécute vite et se lit sans effort. Un test qui ne casse jamais ne prouve rien.
- **Une tâche est finie quand les tests passent.**

## Ce qui est exigé

- **Règle du delta** : le code ajouté ou modifié est couvert à **85 %** sur les lignes qui ont bougé. C'est le **seuil normal** et la seule valeur de référence : l'analyse statique s'y aligne (skill `static-analysis`), elle ne la redéfinit pas. Tu juges le changement, pas le projet entier.
- **Seuils par zone**, pas de seuil global : cœur partagé et logique métier critique haut, interface d'administration bas.
- Sous 50 % sur une zone → alerte. **Au-dessus de 90 % → probablement du test inutile**, écrit pour le score.
- Les **cas de rejet sécurité** sont des tests, jamais une revue manuelle : traversée de chemin, isolation entre comptes, jeton rejoué, entrée malformée.

## Ce que tu testes obligatoirement (par nature d'unité)

- **Accès aux données** : chaque lecture et écriture, avec une doublure — y compris le cas « rien trouvé », celui qu'on oublie.
- **Accès aux fichiers** : avec des fichiers temporaires, jamais le dépôt lui-même.
- **Orchestration** : un test de bout en bout du flux, plus les branches qui s'arrêtent.
- **Points d'entrée outillés** (routes, commandes, tools) : le cas nominal ET les erreurs.
- **Récursivité** : profondeur 0, profondeur 1, profondeur maximale (l'erreur de profondeur est rendue, jamais un débordement de pile), données manquantes ou circulaires.

## Ce que tu ne testes pas

Les journaux, les imports différés et le code d'infrastructure, le code de glue qui ne décide rien, le contenu des gabarits et textes, la configuration statique (constantes, tables de correspondance).

## Quand

- **Nouveau module** : tests écrits avant ou avec le code. Pas de fusion sans tests.
- **Correction de bug** : d'abord un test qui REPRODUIT le bug et qui ÉCHOUE, puis la correction ; le test reste pour toujours.
- **Refactorisation** : les tests existants passent **sans modification**. Si un test casse, c'est un changement de comportement, pas une refactorisation.
- **Modification d'un module** : lance ses tests AVANT de toucher au code. S'ils échouent déjà, répare-les d'abord, sinon tu ne sauras pas ce que tu as cassé.

## Nommage et structure

- Nom : `test_<ce_qui_est_testé>_<condition>_<résultat_attendu>`. Un nom qui ne dit pas le résultat attendu oblige à lire le corps.
- Un fichier de test par module ; les fixtures partagées dans le fichier de configuration commun du cadre de test.

## Où et comment exécuter

- **Avant de valider, évalue où le test sera le plus révélateur, et privilégie les machines de test** : le livrable y tourne dans sa configuration réelle, avec journaux et métriques. Un test local vert ne dispense pas de la validation sur machine de test dès que celle-ci peut en révéler davantage.
- Le Docker des machines de test sert autant à lancer les conteneurs livrés qu'à exécuter tests unitaires, ATDD ou tout autre test utile.
- Le **service testé** est livré par la procédure de livraison du projet, jamais simulé par un conteneur lancé à la main.
- Les **outils de test** (runner, base jetable, doublure, mesure) tournent librement dans Docker. **Une base jetable par exécution**, jamais partagée.
- Pour éprouver une page réelle, utilise le `browserless-chromium` de la machine.
- Devant un échec, lis **les vrais logs du service** dans la stack centralisée : ne devine pas depuis un message tronqué, ne réinvente pas une instrumentation locale.
- Pas de script de déploiement dans le dépôt, ou un script à corriger : charge la skill `test-machine-deployment`.

## Pièges connus

- **Le script de déploiement se met à jour depuis git avant de déployer.** Réseau et accès au dépôt sont un prérequis ; il n'existe pas de mode « déploie ce qui est déjà là ». Un dépôt public qui répond « authentifie-toi » n'est pas forcément privé ni en quota : sur la pile git de Debian bookworm (`git 2.39.5`), le transport **HTTP/2** vers GitHub rend le même 401, par intermittence. Le quota anonyme d'abord soupçonné était une fausse piste. Ne conclus qu'après avoir mesuré en ne changeant qu'une variable, sur dix essais ; le détail est dans la skill `test-machine-deployment`.
- **Un test local vert n'est pas une validation** : il passe grâce à un cache, un fichier non versionné, une configuration qui n'est pas celle de la cible. La machine de test part d'une copie fraîche.
- **Un test écrit après le code n'a pas prouvé qu'il mord.** La seule preuve est de l'avoir vu rouge ; à défaut, casse volontairement le code et vérifie qu'il échoue.
- **Un jeu d'essai qui porte déjà la valeur attendue rend le test inutile.** Choisis des valeurs **discriminantes**.
- **Comparer un nombre d'échecs ne prouve pas l'absence de régression.** Compare l'**ensemble** des tests en échec, pas leur compte.
- **Deux exécutions concurrentes sur la même base jetable se détruisent mutuellement** : une base par exécution.
- **Un test qui dépend de l'horloge ou de l'aléatoire échoue un jour sur cent.** Injecte l'instant et la graine.

## Avant de déclarer terminé

- [ ] Les tests passent.
- [ ] La validation a eu lieu là où elle est la plus révélatrice — sur machine de test dès qu'elle peut révéler davantage que le local.
- [ ] Les lignes ajoutées ou modifiées sont couvertes à 85 %.
- [ ] Chaque correction de bug est accompagnée du test qui la reproduisait.
- [ ] Les tests écrits après le code ont été éprouvés en cassant le code.
- [ ] Les cas de rejet sécurité sont des tests.
- [ ] La suite complète passe, et l'ensemble des échecs préexistants est inchangé.
- [ ] Tout diagnostic s'appuie sur les journaux réels du service.
- [ ] La machine derrière l'alias SSH a été vérifiée avant d'y déployer ou d'y conclure.
- [ ] Le commit est poussé sur `dev` AVANT le déploiement, et le déploiement passe par `dev-deploy.sh`.

---
Source : docflow `globals` — « Fichier d'instructions — Tests (agnostique) » (3f25d238), révision 8.
