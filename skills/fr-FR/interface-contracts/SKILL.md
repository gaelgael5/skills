---
name: interface-contracts
description: "Règles pour publier, chercher et modifier un contrat d'interface (route HTTP, webhook, event, format d'échange, outil MCP) : article docflow + spec OpenAPI 3.1, ordre de recherche, ruptures signalées. À charger dès que le dépôt expose ou consomme une interface avec un autre composant — ajout ou modification de route, webhook, schéma d'event, fichier `*.openapi.json`, outil MCP — et avant de coder contre une API externe."
---
# Contrats d'interface et documentation

Ces règles valent quel que soit le langage. La *façon* de produire la spec (génération par le framework, décorateurs, écriture à la main) vient de la skill de la technologie du dépôt.

**Définition** : un **contrat** est ce sur quoi un autre composant s'appuie et qu'on ne peut donc pas changer seul. Une fonction interne n'en est pas un ; une route publiée, un schéma d'event, une entête de signature, un format d'échange en sont.

## Publier un contrat

- **Un contrat se publie dans docflow, bloc `documentation` du workspace du projet** (workspace déclaré dans le fichier d'instructions du projet). Toute interface sur laquelle un autre composant s'appuie — route HTTP, webhook, event, format d'échange, outil MCP — a son article dans ce bloc wiki. Un contrat qui ne vit que dans le code ou dans un fil de discussion n'existe pas : personne ne peut le chercher, et il dérive sans que rien ne le signale.
- **Un contrat de service web est publié en OpenAPI 3.1**, machine-lisible, joint à l'article comme artefact — pas seulement décrit en prose. L'article porte l'intention, les invariants et ce qui casse la compatibilité ; le fichier OpenAPI porte la forme, et c'est lui qui est importable, comparable d'une version à l'autre et vérifiable contre le service réel.
- Si la spec est générée par le framework, l'article dit quelle version est publiée et comment la régénérer.

## Chercher un contrat, dans cet ordre

1. La **documentation du projet** — docflow, bloc `documentation`, interrogé via le RAG `<slug-workspace>-docs` (slug du workspace déclaré dans le fichier d'instructions du projet).
2. À défaut, le dépôt **`ressources`** (`contracts/<fournisseur>/<nom>.openapi.json`), où sont hébergés les contrats externes que le fournisseur ne publie pas lui-même.
3. À défaut seulement, l'artefact réel : `/openapi.json` du service en marche, `--help` du binaire, la charge utile observée — et alors, écris l'article qui manquait.

Jamais l'inverse. Coder de mémoire contre une interface, ou déduire un contrat d'un appel qui a marché une fois, produit un couplage que personne n'a écrit et que personne ne maintiendra.

## Modifier un contrat

- **C'est un acte explicite.** Changer une forme de réponse, un nom de champ, un code d'erreur ou un déclencheur d'event, c'est modifier l'article ET la spec dans le même changement. Une documentation en retard n'est pas une documentation incomplète, c'est un piège.
- **Une rupture de compatibilité se signale à l'utilisateur avant d'être écrite**, jamais livrée en silence.

## Pièges connus

- **Une spec générée n'est pas un contrat publié.** Ce que le framework produit décrit le code d'aujourd'hui, accidents compris. Le contrat est ce qu'on s'engage à tenir : l'article dit ce qui est garanti et ce qui ne l'est pas — sans quoi le premier détail d'implémentation devient une promesse par mégarde.
- **Un contrat absent de docflow est invisible au RAG.** Et le corpus muet ressemble à une réponse vide, pas à une lacune : l'agent suivant conclura qu'il n'y a pas de contrat, et en inventera un.
- **Deux copies divergent toujours.** Ne recopie pas le corps de la spec dans la prose de l'article : un seul fichier fait foi sur la forme, l'article le référence. Le jour où les deux disent des choses différentes, personne ne sait laquelle est la bonne.
- **Un contrat externe reconstruit à la main vieillit en silence.** L'article doit dire d'où il vient (prose du fournisseur, date de reconstruction), sinon il sera pris pour une spec officielle. Pour la procédure d'hébergement, cherche dans le RAG `globals-docs` : « Héberger un contrat externe dans le git ressources → URL raw publique ».
- **Les events et webhooks sont des contrats.** Ils passent souvent au travers parce qu'il n'y a pas de route à documenter — alors qu'ils portent le plus de non-dit : schéma de la charge utile, entête de signature, garantie de livraison, clef de déduplication. En OpenAPI 3.1, ils vivent dans la section racine `webhooks`.

## Avant de déclarer terminé

- [ ] Toute interface ajoutée ou modifiée a son article dans le bloc `documentation` du workspace du projet.
- [ ] Tout service web ajouté ou modifié a sa spec OpenAPI jointe et à jour ; aucune divergence entre l'article et la spec.
- [ ] Le contrat consommé a été cherché dans la documentation du projet, puis dans `ressources`, avant toute lecture de code ou supposition.
- [ ] Aucune rupture de compatibilité livrée sans l'avoir signalée explicitement.

---
Source : docflow `globals` — « Fichier d'instructions — Contrats d'interface et documentation (agnostique) » (53873008), révision 1.
