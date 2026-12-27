---
name: redaction-tickets
description: "Rédiger des tickets destinés à être traités par un agent qui n'a pas assisté à la conversation — auto-porteurs, avec leurs critères d'acceptation et la latitude laissée à celui qui les traitera. Utiliser cette compétence dès qu'il s'agit de créer des tickets, un backlog, des stories ou des issues, que ce soit à l'issue d'un cadrage ou au bout d'une conversation ordinaire, et pour reprendre ou compléter des tickets existants."
---
# Rédaction de tickets

Un ticket n'est pas un pense-bête. C'est un passage de relais vers quelqu'un — le plus souvent un agent — qui n'a pas assisté à la conversation qui l'a produit, ne la retrouvera jamais, et n'ira rien chercher ailleurs.

Cette compétence porte le geste d'écriture. Les conventions propres au contexte — types de tickets, forme exacte des critères d'acceptation, correspondance entre nature de tâche et modèle — vivent dans les documents de référence indexés, pas ici. Aller les lire (voir Outillage) plutôt que les improviser.

## Le test d'auto-portance

Avant de considérer un ticket comme écrit, poser une seule question :

> Quelqu'un qui ne lit que ce ticket peut-il le traiter sans poser de question ?

Si la réponse suppose de « regarder la note de cadrage », « demander à celui qui l'a écrit » ou « voir comment c'est fait ailleurs », le ticket n'est pas fini.

Ce test ne demande pas d'écrire long. Un ticket auto-porteur est souvent plus court qu'un ticket vague, parce qu'il dit ce qu'il faut au lieu de tourner autour.

## Ce qu'on embarque, ce qu'on référence

**Embarquer** — recopier dans le ticket, même si c'est écrit ailleurs :

- la décision et **sa raison** — sans la raison, un agent optimise contre l'intention ;
- les contraintes qui s'appliquent à ce ticket précis ;
- ce qui est explicitement hors de ce ticket, surtout ce qu'un lecteur pourrait raisonnablement croire inclus ;
- les écueils déjà identifiés, et les pistes déjà écartées avec leur motif — sinon elles seront rouvertes de bonne foi ;
- les critères d'acceptation.

**Référencer** — ce qui est volumineux et rarement nécessaire : un modèle de données complet, une spécification externe, un historique de décisions.

La règle de partage : si le lecteur en a besoin pour faire le travail, ça s'embarque. S'il en a besoin une fois sur dix, ça se référence.

## Écrire pour un agent, pas pour un collègue

Registre différent de celui d'une conversation.

- Aucun implicite, aucun « comme d'habitude », aucun renvoi à une convention que « tout le monde connaît ».
- Pas de pronom sans antécédent : nommer les choses à chaque fois, même si c'est lourd.
- Pas d'ironie, pas de sous-entendu, pas de « évidemment ».
- Une affirmation vague sera interprétée, et l'interprétation sera plausible et fausse.

## Les critères d'acceptation

Ils sont la partie la plus utile du ticket : ils disent quand c'est fini, et c'est la seule chose qu'un agent ne peut pas inventer.

Suivre la forme définie dans les conventions du contexte. Quelle que soit cette forme, couvrir au-delà du cas nominal :

- les cas limites — vide, absent, zéro, très grand, caractères inattendus ;
- les états d'erreur, et ce qui doit se produire alors ;
- le rejeu et l'idempotence quand l'opération peut être relancée ;
- les droits, quand plusieurs rôles voient la même chose différemment.

Un ticket qui n'a qu'un scénario nominal produira un code qui ne marche que dans le cas nominal.

## Quand le ticket touche un écran

Un agent qui reçoit une maquette voit une photo. Il ne sait ni ce qui se passe quand on clique, ni ce qui s'affiche quand ça échoue, et il l'inventera. Le ticket doit donc porter les réactions de l'écran, pas seulement son apparence.

Un ticket d'écran contient :

- **le lien vers la maquette** de l'écran, et de chaque état concerné quand il existe ;
- **les scénarios de ce ticket** : « Étant donné que je suis ici, quand je fais ça, alors il se passe ça ». Ils servent de critères d'acceptation : ne pas les réécrire sous une seconde forme ;
- **ce qui change sans quitter l'écran** : un compteur, un montant, un bouton qui se désactive ;
- **les états attendus** : vide, en chargement, en erreur, sans les droits, avec beaucoup de données. Écarter explicitement ceux qui n'ont pas de sens ici ;
- **ce qui se passe quand l'action échoue, est refusée ou est abandonnée** en route.

Si les scénarios sont déjà tenus à jour ailleurs, dans un parcours par exemple, citer ceux qui concernent ce ticket avec leur lien, et ne pas les recopier : deux versions divergeraient. C'est une exception à la règle d'embarquer, valable seulement si celui qui traite a accès au document lié. Sinon, les recopier.

**Vérifier avant d'écrire.** Prendre chaque élément sur lequel on peut agir et chercher sa réaction dans ce qui a été décidé. S'il en manque une :

1. **la personne est là** : lui poser la question, une à la fois, en proposant la réponse probable à corriger. Si l'écran n'a pas de maquette, en dessiner une simple d'abord : on décide mal d'un écran qu'on ne voit pas ;
2. **elle n'est pas là, ou elle assume** : écrire la question ouverte dans le ticket, et en faire un point où l'agent s'arrête et demande.

Ne jamais combler le trou soi-même. Une réaction inventée dans un ticket passe pour une décision, et sera développée comme telle.

Le cadrage a sa propre compétence. Ici, on vérifie que son résultat arrive jusqu'au ticket ; si presque rien n'a été décidé sur les écrans, le dire et proposer d'y revenir avant de créer le lot.

## Le découpage

Un ticket porte **une chose vérifiable**. Le test : peut-on dire « c'est fait » sans nuance ?

- Scinder quand deux parties peuvent être livrées et constatées séparément.
- Regrouper quand une partie seule ne produit rien d'observable.
- Créer un parent quand l'ensemble a un sens que les parties n'ont pas.

Ne pas découper selon les couches techniques — un ticket pour la base, un pour l'API, un pour l'écran. Chacun est invérifiable seul, et leur somme ne se constate qu'à la fin.

## Le ticket de fin d'epic

**Tout epic se termine par un ticket de vérification d'intention.** Il s'écrit au moment où l'on crée les autres, jamais après.

Il ne demande pas si les tickets ont été faits — c'est le contrôle de couverture, et il est mécanique. Il demande **si ce qui a été produit sert ce que la personne voulait**. Deux questions, et elles sont distinctes :

1. **Quel était l'objectif qui a conduit à écrire ces tickets ?** Pas la liste des fonctionnalités : l'intention. Ce que la personne cherchait à obtenir, dans ses mots.
2. **Ce qui a été livré donne-t-il cette fonctionnalité, telle qu'elle était attendue ?** Pas « est-ce que ça marche » — ça, c'est la recette. Mais « est-ce que ça sert ».

### Pourquoi l'écrire au début

L'intention est claire au moment où l'on crée les tickets, et floue quinze tickets plus tard. Écrire ce ticket en dernier revient à reconstituer l'objectif à partir de ce qui a été construit — ce qui garantit de le retrouver conforme, puisqu'on le déduit du résultat.

Écrit au début, il **fige l'intention** avant que la réalisation ne la déforme.

### Ce qu'il contient

- L'**objectif tel qu'il a été exprimé**, dans les mots de la personne, recopié et non reformulé.
- La **demande initiale** si elle était formulée comme une solution — point de contrôle.
- Ce qu'on avait **explicitement décidé de ne pas faire**.
- Le **critère de succès**, s'il a été défini.

### Comment il se traite

**Avec la personne, jamais seul.** Un agent qui le cocherait de lui-même constaterait simplement que ce qu'il a construit correspond à ce qu'il a construit.

**Il a les autres tickets de l'epic en prédécesseurs**, ce qui le place naturellement en dernier.

**Une issue possible est l'écart.** Si ce qui est livré ne donne pas la fonctionnalité attendue, ce ticket produit de nouveaux tickets. C'est sa finalité — pas de juger, de rattraper.

## Les prédécesseurs

Un ticket qui suppose qu'un autre soit fait avant lui doit le déclarer. Sans quoi celui qui traite le lot prendra le suivant dans la liste et construira sur du vide.

**Déclarer le lien dans une propriété dédiée, pas dans le corps.** Une propriété de référence à valeurs multiples est requêtable : celui qui traite un lot filtre les tickets éligibles sans ouvrir un seul corps. Un ticket dont tous les prédécesseurs sont terminés est éligible, et c'est mécanique plutôt que déductif.

**Le corps ne porte que ce que le lien ne dit pas.** « Attend que tel objet existe » est un simple ordonnancement, la propriété suffit. « Suppose la décision prise dans tel ticket » veut dire qu'il faut aller lire cette décision avant de coder : ça, une propriété ne le dit pas, et une phrase dans le corps est justifiée.

**Un prédécesseur est un blocage réel, pas une préférence d'ordre.** Si le ticket peut être traité sans que l'autre soit fait — même si c'est moins confortable — ce n'est pas un prédécesseur. Sans cette discipline, les listes de prérequis s'allongent par prudence et la file finit par ne plus avancer.

**Une dépendance hors backlog reste une dépendance.** Un ticket qui attend quelque chose d'un autre workspace, d'un autre service, ou d'une action humaine ne peut pas toujours l'exprimer par une référence. L'écrire alors explicitement dans le corps, avec ce qu'on attend et de qui — une dépendance non déclarée est un blocage qu'on découvre au moment de coder.

## Ce qui ne va PAS dans le ticket

**La solution technique complète.** Écrire comment faire prive celui qui traite de son travail et donne un résultat moins bon que si on avait dit quoi obtenir. Dire ce qu'on veut, les contraintes, et ce qu'on s'interdit.

**Ce qui vaut pour tout le dépôt.** Commandes de build et de test, structure, invariants d'architecture, conventions de commit, latitude par défaut : tout cela appartient au fichier d'instruction de l'agent, où c'est écrit une fois. Le ticket ne porte que les **écarts** à cette règle générale.

Répéter dans chaque ticket ce qui est déjà dans le fichier d'instruction crée deux sources de vérité qui divergeront.

## La latitude

Dire explicitement où s'arrête la marge de celui qui traite :

- ce qu'il décide seul ;
- ce sur quoi il doit s'arrêter et demander ;
- ce qui est interdit, avec la raison.

Sans cette indication, un agent tranche seul par défaut — et il tranchera sur les points les plus structurants, parce que ce sont ceux qui bloquent son avancement.

## Modèle et niveau de réflexion

Recommander une puissance de traitement, pas seulement pour le coût : une tâche sous-dimensionnée produit du code à refaire, et le coût se déplace au lieu de disparaître.

Qualifier la tâche par ses **caractéristiques**, jamais en partant d'un nom de modèle :

- quelle part d'ambiguïté reste à lever, contre l'exécution d'une consigne claire ;
- combien de fichiers ou de composants doivent être tenus ensemble ;
- la part de raisonnement contre la part mécanique ;
- le coût d'une erreur — invisible en production, ou immédiatement constatée ;
- le besoin de garder un contexte large tout au long.

Porter ensuite ces caractéristiques sur la correspondance définie dans les documents de référence du contexte, qui seule nomme les modèles disponibles. Ne jamais écrire cette correspondance ici : c'est l'information la plus périssable du dispositif.

**Au doute, monter d'un cran.**

Inscrire le résultat dans les propriétés du ticket plutôt que dans son texte, pour qu'il soit exploitable par un filtre ou un routage. C'est une recommandation issue de la rédaction, pas une contrainte d'exécution.

## Avant de clore

**La couverture.** Tout ce qui a été instruit et n'a donné lieu à aucun ticket ne sera jamais réalisé. Parcourir ce qui a été décidé et vérifier que chaque élément est couvert, ou explicitement reporté. C'est le contrôle qui justifie toute la démarche.

**Les écrans.** Chaque écran, chaque état et chaque scénario retenu est couvert par un ticket ou explicitement reporté. Annoncer à la personne la liste des réactions restées ouvertes : elle doit la voir avant que le développement commence.

**L'ordre.** Si un premier lot a été désigné en amont, marquer les tickets qui en font partie. Sinon, indiquer par quoi commencer : ce dont l'effet est constatable par quelqu'un qui vit le problème, pas le socle technique invisible.

**Les prédécesseurs.** Vérifier que l'enchaînement déclaré ne contient pas de cycle, et qu'au moins un ticket est éligible immédiatement. Un lot dont chaque ticket attend un autre ne démarrera jamais.

**Le ticket de fin d'epic.** Vérifier que chaque epic créé ou complété porte son ticket de vérification d'intention, avec l'objectif recopié dans les mots de la personne et les autres tickets en prédécesseurs. Un epic sans ce ticket se clôt sur un constat de couverture, jamais sur un constat d'utilité.

**La traçabilité.** Chaque ticket porte une référence vers ce dont il découle — le sujet instruit, l'écran, la décision. C'est ce qui permet de répondre plus tard à « pourquoi ce ticket existe ».

---

## Outillage — ag.flow

*Seule partie liée à un écosystème particulier. Le reste vaut pour n'importe quelle rédaction de tickets.*

Ne pas recopier ici de noms d'opérations, de paramètres ni d'identifiants : ils sont exposés par les serveurs et évoluent.

### Charger les outils avant de s'en servir

Les outils de l'écosystème sont différés : il faut les chercher avant de pouvoir les appeler. Le faire **avant** de commencer à rédiger — écrire des tickets puis découvrir qu'on ne peut pas les créer fait perdre le travail.

### Lire les conventions

Les conventions d'écriture et la correspondance entre nature de tâche et modèle sont des documents indexés dans le moteur de recherche documentaire. **Les interroger avant d'écrire, pas après** : être indexé rend une convention trouvable, pas appliquée.

Interroger aussi pour toute convention dont on suppose l'existence sans la connaître, plutôt que d'inventer une forme plausible.

### Découvrir les types plutôt que les supposer

Les types de tickets disponibles, leurs propriétés et leurs valeurs autorisées s'obtiennent par introspection du bloc cible. Ne jamais supposer qu'un type existe ni qu'une propriété accepte une valeur donnée.

### Regarder l'existant avant de créer

**Parcourir le backlog cible avant d'écrire quoi que ce soit.** Un sujet a souvent déjà son epic, parfois des tickets déjà livrés qui couvrent une partie du besoin. Créer sans regarder produit des doublons, et fait spécifier deux fois la même chose avec des conclusions différentes.

Trois vérifications, dans cet ordre :

- **un epic couvre-t-il déjà le sujet ?** Si oui, le nouveau ticket s'y rattache au lieu de devenir un epic de plus.
- **quelque chose est-il déjà livré ?** Lire les tickets terminés ou en revue du même epic. Ce qui existe déjà change ce qu'il reste à écrire, et parfois invalide le besoin supposé.
- **le ticket est-il une évolution d'un existant ?** Le dire en tête, nommer ce qui fonctionne déjà, et préciser qu'il ne faut pas le réécrire. Un ticket qui ne distingue pas l'ajout du remplacement fera refaire du travail qui marche.

Quand l'existant laisse un doute sur ce qui est réellement couvert, **poser la question plutôt que supposer**, et écrire la question dans le ticket si elle reste ouverte au moment de le créer.

### Où écrire

Dans le backlog du workspace du projet concerné. Un ticket transverse à l'écosystème va dans le backlog du service qu'il concerne, pas dans celui du projet en cours.

Respecter la hiérarchie des types : un epic regroupe, les features et enablers se rattachent. Ne pas créer un epic racine pour ce qui est une feature d'un epic existant.

En cas de doute sur la destination, demander plutôt que de ranger par analogie.
