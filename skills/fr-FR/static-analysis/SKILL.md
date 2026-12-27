---
name: static-analysis
description: "Exigences d'analyse statique indépendantes du langage : ce qui est mesuré, seuils sur le code neuf, quand et comment mener une session de correction. À charger dès que le dépôt contient `sonar-project.properties` (ou équivalent) ou que son organisation déclenche une analyse à chaque poussée, avant d'écrire du code et avant de corriger un rapport d'analyse."
---
# Analyse statique et qualité

Une analyse qui tourne **à chaque poussée** décide de ce qui passe ou non. Si tu l'ignores, tu découvres le refus après coup, sur une branche déjà poussée, et tu corriges à l'aveugle : sache ce qui sera mesuré **avant** d'écrire.

Ces règles valent quel que soit le langage. La version du langage et le chemin des rapports de couverture se déclarent par technologie : charge la skill de la technologie du dépôt (`python`, `typescript-frontend`…). La branche de travail, les machines de test, la livraison et la définition de « terminé » sont dans le fichier d'instructions du projet : ne les redéfinis pas ici.

## Quand elle se déclenche

Le rythme est un **choix de l'utilisateur**, déclaré dans le fichier d'instructions du projet. Un seul mode est actif :

- **relax** — l'utilisateur décide quand lancer. Aucune initiative de ta part.
- **classic** — un lancement par jour.
- **strict** — un lancement par heure.

Quel que soit le mode, une règle prime : **ne mène une session de correction que lorsque tu n'es occupé par aucune demande utilisateur.** Elle ne s'intercale jamais dans une tâche en cours, ne la retarde pas, et s'interrompt dès qu'une demande arrive — le travail demandé passe toujours avant le travail d'entretien.

Une échéance manquée parce que tu étais occupé n'est pas un incident : reprends-la au créneau libre suivant, ne la rattrape pas en volant du temps à l'utilisateur.

## Ce qui est mesuré

- **Bugs** : variables non initialisées, conditions toujours vraies, déréférencement nul.
- **Vulnérabilités** : injection, script inter-site, secret dans le code, chemin non validé.
- **Défauts de conception** : fonction trop longue, complexité excessive, code dupliqué.
- **Couverture** : lignes non couvertes, lue depuis le rapport produit par les tests.
- **Duplication** et **dette** : estimation du temps de correction.

Le seuil de qualité porte sur le **code NEUF**, pas sur le projet entier :

| Métrique | Seuil sur le nouveau code |
|---|---|
| Nouveaux bugs | 0 |
| Nouvelles vulnérabilités | 0 |
| Ratio de défauts de conception | < 5 % |
| Couverture | ≥ 85 % — le seuil normal de la skill `tests`, pas redéfini ici |
| Duplication | < 3 % |

Le seuil de couverture appartient aux règles de test : la quality gate de l'outil d'analyse se configure à cette valeur, elle ne la fixe pas.

Seuil rouge sur une demande de fusion → corrige **avant** de fusionner.

## Session de correction

1. Consulte le rapport ; ne corrige jamais de mémoire.
2. **Trie par sévérité** : bloquant et critique d'abord, majeur ensuite, mineur noté pour plus tard.
3. **Corrige par lot**, regroupé par module — un commit par type de correction, pas un commit fourre-tout.
4. Pousse : l'analyse se relance et confirme.

Ordre de priorité, sans exception :

1. **Vulnérabilités** — toujours.
2. **Bugs** — toujours.
3. **Défauts de conception critiques** — dans la session.
4. **Duplication** — si elle dépasse 5 % sur un module.
5. **Couverture** — si elle passe sous les seuils définis par les règles de test (charge la skill `tests`).

Ce que tu ignores délibérément :

- Les **faux positifs** : marque-les comme ignorés **avec une justification écrite**, jamais en silence.
- Le **code généré** et les artefacts de construction.
- Les avertissements de style **qui contredisent les conventions du projet** — la convention maison prime sur l'outil, et c'est l'outil qu'on configure.

## Pièges connus

- **Sans historique complet, les métriques « nouveau code » sont fausses.** L'outil ne sait plus distinguer ce qui a changé de ce qui existait : il faut une copie du dépôt avec tout son historique, pas une copie superficielle.
- **Le rapport de couverture doit être produit AVANT l'analyse**, au chemin déclaré. Sinon la couverture est lue à zéro et le seuil échoue sans que le code y soit pour quelque chose.
- **Les branches surveillées doivent être celles où l'on travaille.** Une configuration héritée qui surveille des branches inutilisées ne déclenche jamais rien, et l'absence de résultat se confond avec l'absence de problème.
- **L'analyse voit le code, pas l'intention.** Elle signalera de la duplication là où elle est délibérée — deux implémentations qu'on veut voir diverger. C'est un cas à justifier, pas à factoriser pour faire taire l'outil.
- **Un secret détecté est publié dans le rapport.** Le rapport se consulte sans être auteur du dépôt : le secret y reste visible même après correction du code. La réponse est la rotation, pas l'effacement.
- **Un seuil sur le code neuf n'est pas un seuil sur le projet.** Un dépôt ancien peut passer sur le neuf et rester bas globalement — c'est le comportement voulu, pas un défaut de configuration.
- **L'exclusion des fichiers de test se déclare séparément** de celle des sources, et les chemins sont relatifs à la racine du dépôt. Une exclusion mal ancrée n'exclut rien, et personne ne le remarque.

## Avant de déclarer terminé

- [ ] Le mode de déclenchement est déclaré dans le fichier d'instructions du projet.
- [ ] Aucune session de correction lancée pendant qu'une demande utilisateur est en cours.
- [ ] Le rapport de couverture est généré avant l'analyse, au chemin déclaré.
- [ ] La quality gate de couverture est configurée au seuil de la skill `tests` (85 %).
- [ ] Les branches surveillées sont celles où le code se fait réellement.
- [ ] Aucune règle contournée sans justification écrite.
- [ ] Aucun secret dans le diff — l'analyse le publierait dans un rapport lisible.

---
Source : docflow `globals` — « Fichier d'instructions — Analyse statique et qualité (agnostique) » (f8149686), révision 3.
