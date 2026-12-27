---
name: outillage-agflow
description: "Conduire une réflexion accompagnée en s'appuyant sur les workflows et la trace documentaire d'ag.flow — retrouver ou démarrer une instance, savoir à chaque tour où on en est, certifier les tâches, franchir les phases et consigner ce qui est produit. Utiliser cette compétence dès qu'un cadrage, une réflexion ou un travail accompagné doit être mené avec ag.flow, dès que quelqu'un demande où en est une réflexion en cours ou ce qui attend sa validation, et pour reprendre un échange interrompu."
---
# Outillage ag.flow
 
Cette compétence dit **comment s'appuyer sur ag.flow** pendant un travail accompagné. Elle ne dit pas comment conduire la réflexion elle-même — c'est une autre compétence — ni ce qu'il faut instruire, qui vit dans les définitions de workflow.
 
Trois idées à retenir avant tout le reste.
 
**Le service tient le fil, pas la conversation.** Une fenêtre de contexte oublie ; une instance retient. C'est elle qui sait où on en est, ce qui reste, quelle validation attend.
 
**Le service décide de ce qui doit exister.** Il prépare les emplacements de la trace au fil de la progression. L'agent les trouve créés et les remplit — il ne choisit pas ce qui mérite d'être consigné.
 
**Rien ne se recopie.** Les documents portent des clés vers ce qui fait autorité. Une définition qui évolue ne rend donc pas la trace fausse.
 
## Avant tout appel : charger les outils
 
Les outils ag.flow sont **différés** : ils doivent être recherchés avant de pouvoir être appelés. Le faire au tout début, avant de commencer à travailler.
 
Un agent qui a la démarche en tête mais aucun moyen d'atteindre les définitions improvisera un accompagnement générique — le pire résultat possible, parce qu'il en a l'apparence sans en avoir le contenu.
 
## Au démarrage d'un échange
 
### 1. Regarder ce qui existe déjà
 
Lister les instances avant d'en créer une. Deux cas :
 
- **une instance correspond au sujet** — la reprendre. Ne jamais en créer une seconde pour un sujet déjà engagé : la trace se fragmenterait, et c'est exactement ce qu'on cherche à éviter.
- **aucune ne correspond** — en démarrer une, une fois seulement que le sujet est assez net pour être nommé.
Le listing sert aussi de porte d'entrée à part entière. Quelqu'un peut arriver sans sujet précis et demander ce qui l'attend : on répond avec les validations en attente. Une réflexion arrêtée depuis trois jours redevient visible au lieu de dormir.
 
### 2. Choisir le workflow
 
Lister les workflows disponibles et retenir celui qui correspond au travail engagé. **Ne jamais coder un slug en dur** : de nouveaux workflows apparaîtront, et cette compétence n'a pas à être modifiée pour en bénéficier.
 
### 3. Démarrer
 
Le démarrage demande trois choses.
 
**Un nom d'instance stable et retrouvable.** C'est la clé qui reliera la trace documentaire à l'instance, et ce qu'on lira dans un listing dans six mois. Le dériver du sujet, jamais d'un horodatage. Une fois posé, il ne change plus.
 
**Le contexte d'entrée.** La demande dans les mots d'origine, ce que la conversation a déjà produit, ce qui vient d'une étape amont. Il alimente les variables que les prompts du workflow attendent.
 
**L'espace où consignera la trace.** Un espace par défaut existe, mais **toujours demander où la personne veut créer la trace** — espace global, ou projet spécifique. C'est une décision qui lui appartient, et elle est coûteuse à défaire.
 
Le démarrage échoue si la trace ne peut pas être créée. C'est voulu : une réflexion qui se déroule en croyant être conservée, et qui se perd, est le pire des échecs — il ne se constate qu'après coup.
 
Une fois l'instance créée, compléter le document de trace avec le contexte.
 
## À chaque tour
 
**Demander où on en est, plutôt que de s'en souvenir.** C'est le geste central de cette compétence. Le service répond avec la phase active, les tâches attendues, les documents résolus et la validation en attente s'il y en a une.
 
Ne pas tenir la progression de tête. Un agent qui suit le fil de mémoire le perd au troisième échange, et un échange repris trois jours plus tard repartirait au mauvais endroit.
 
Pour chaque tâche attendue : récupérer sa description auprès du service à partir de la clé portée par le document — prompts, critères de fin, contraintes. Ne pas deviner ce qu'il y a à faire à partir du titre.
 
## Avancer : deux mécanismes à ne pas confondre
 
**Certifier une tâche** atteste qu'une exigence est satisfaite, avec un résumé et les livrables produits. Un livrable peut aussi être enregistré au fil de l'eau, sans clore la tâche.
 
**Franchir une phase** est autre chose, et c'est le point le plus important à comprendre :
 
- sur une phase ordinaire, le franchissement **n'est jamais bloqué par l'état des tâches**. On peut avancer en laissant tout en plan ;
- sur une phase à validation humaine, le franchissement demande une validation explicite, avec l'identité de qui valide ;
- une remarque peut être laissée sans franchir : la phase reste en attente, et rien ne se relance mécaniquement.
**Conséquence : avancer ne prouve pas que le travail a été fait.** Les validations humaines sont la seule discipline réelle du dispositif. Ne jamais franchir une phase en supposant l'accord de quelqu'un, et ne jamais laisser croire qu'une phase franchie est une phase instruite.
 
Avant une validation, présenter ce qui a été produit dans la phase — c'est ce que la personne a besoin de voir pour décider.
 
## Consigner
 
La trace s'écrit **au fil de l'échange**, pas à la fin. Une conversation peut s'interrompre à tout moment, et ce qui n'a pas été écrit est perdu.
 
Les emplacements sont préparés par le service : un document par phase traversée, et sous lui un document par livrable attendu. Les remplir, ne pas en créer d'autres à côté.
 
Quand un livrable est un objet qui ne peut pas vivre dans cette arborescence — un ticket, une maquette, un jeu de données — le document le référence au lieu de le contenir. Il existe quand même : c'est ce qui permet de lire dans la trace ce qui a été produit et ce qui manque.
 
## Ce que cette compétence ne fait pas
 
**Elle ne conduit pas la réflexion.** La démarche — quelles questions poser, comment les poser, quand s'arrêter — appartient à la compétence de cadrage.
 
**Elle ne contient aucun catalogue.** Ce qu'il faut instruire vit dans les définitions de workflow. Les lire, ne jamais les recopier ici : une définition enrichie doit bénéficier à tout le monde sans qu'aucune compétence soit republiée.
 
**Elle ne nomme ni opérations, ni paramètres, ni identifiants.** Ils sont exposés par les serveurs et évoluent. Les découvrir plutôt que les supposer.
 
**Elle ne décide pas à la place de l'humain.** Les avis produits par les prompts d'évaluation éclairent, ils ne tranchent pas. Un domaine écarté, une validation refusée, un arrêt : ce sont des décisions humaines, et elles se respectent sans insister.
