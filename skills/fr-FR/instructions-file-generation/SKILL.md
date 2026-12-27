---
name: instructions-file-generation
description: "Construit le fichier d'instructions d'un agent de code au style maison (yoops / ag-flow) en garantissant qu'il contient le nécessaire et rien de plus : critère d'appartenance au socle, blocs invariants, synthèses des blocs sortis en skills, sélection et vérification des skills du profil du workspace, table « Quand charger une skill », provenance, contrôle final section par section, modes --update et migration. À charger quand on demande de créer, régénérer, mettre à jour (--update) ou migrer le fichier d'instructions d'un agent (CLAUDE.md, AGENTS.md, .github/copilot-instructions.md, .cursorrules…), ou de vérifier sa conformité."
---
# Construction du fichier d'instructions agent

Cette skill est spécialisée dans **une seule chose** : construire — créer, régénérer, mettre à jour ou migrer — le fichier d'instructions qu'un agent de code lit en tête de chaque session (`CLAUDE.md`, `AGENTS.md`, `.github/copilot-instructions.md`, `.cursorrules`…), au style maison yoops / ag-flow, et **garantir qu'il contient le nécessaire et rien de plus**. Ce que ce fichier doit garantir est défini par le STANDARD « Fichier d'instructions agent de projet » (docflow `globals`, principes 1 à 16 et checklist de conformité) : cette skill dit comment l'obtenir, elle ne redéfinit pas les principes.

**Le fichier est écrit par toi, dans le dépôt**, à l'emplacement que l'agent cible attend, puis committé et poussé sur `dev` comme tout livrable. Devflow ne le génère pas : il dépose les **skills** dans le workspace, pas le fichier d'instructions.

> **Comment t'en servir** : tu travailles **à la racine du dépôt cible**. Tu inspectes le dépôt,
> puis tu construis son fichier d'instructions. La recette est un **contrat de génération** : les
> blocs « à reproduire tels quels » sont invariants ; les blocs « à adapter » suivent des règles de
> décision explicites. Tu n'inventes rien qui ne vienne de l'inspection.

## Le critère — le nécessaire, pas plus

**Une règle reste écrite en clair dans `<FICHIER>` seulement si elle doit s'appliquer avant toute action ET qu'aucun déclencheur matériel ne peut la faire charger au bon moment.** Tout le reste vit dans une **skill** — partagée, ou de projet — avec **une ligne dans la table « Quand charger une skill »**. Quand une règle sortie porte un invariant que l'agent doit connaître sans rien charger, `<FICHIER>` en garde **une ligne de synthèse** qui énonce l'invariant et dit quelle skill charger.

Ce critère a deux faces, et les deux comptent :

* **le nécessaire** — une règle qui doit s'appliquer avant la première action et qu'aucun déclencheur ne rattraperait (primauté, branche, interdits de sécurité…) ne se renvoie JAMAIS : un agent ne sait pas distinguer « cette skill n'existe pas » de « cette skill n'a pas été chargée » ;
* **pas plus** — tout ce qui ne sert qu'au moment d'un geste précis coûte du contexte à chaque session qui ne fera pas ce geste, et noie les règles qui comptent. Un fichier trop long n'est pas plus sûr : il est moins lu.

### Répartition retenue

| Reste en clair dans `<FICHIER>` | Sort en skill (le socle garde une synthèse + la ligne de table) |
|---|---|
| titre / en-tête (dont la primauté du fichier), provenance | Backlog → skill `backlog-workflow` |
| contexte + hors périmètre + stack (décisions invariantes, où vit l'état) + commandes essentielles du projet | Recherche — le RAG d'abord → skill `rag-search` (le socle garde l'ordre de recherche) |
| branche `dev`, interdiction de merger `dev` → `main`, définition de « terminé » | Machines de test + Livrer sur une machine de test → skill `test-machine-deployment` (le socle garde : livraison = push sur `dev` puis `dev-deploy.sh` ; machines `test1`, `test2`… à ta disposition) |
| standard de qualité + pas de quick-and-dirty + cycle de l'architecte | Tchat agents → skill `agent-chat` (le socle garde l'inscription et la réaction au marqueur) |
| discipline d'exécution + leçons de travail | Auto-amélioration → skill `self-improvement` |
| interdits de sécurité | tout le détail par technologie ou préoccupation → skills `python`, `tests`, `postgresql`… |
| marqueurs (Colibri 🎺, notifications de capacités 🟢), bloc `mcp` | règles propres au dépôt et compartimentées → skill de projet `<projet>-<sujet>` |
| table « Quand charger une skill », bloc « Repli » | |
| checklist avant « terminé », encarts « Divergence assumée » | |

**Cible : ~120 lignes** pour `<FICHIER>`. Au-delà de **~150 lignes**, c'est un signal : re-applique le critère section par section (voir « Garde-fou de taille »). On ne relève jamais le plafond.

## Outils

Gateway MCP, namespace `devpod__` :

| Outil | Ce qu'il fait | Effet |
|---|---|---|
| `skills_custom_list` | liste les skills maison (id, slug, label, révision de brouillon, version publiée) | lecture |
| `skills_custom_get(id)` | lit une skill : description (son critère matériel), brouillon, version publiée | lecture |
| `skills_profile_list` | liste les profils (slug, défaut, admin, composition, **workspaces** affectés) | lecture |
| `skills_profile_get(slug)` | lit la composition d'un profil (`local/<slug>/<culture>` ou `source/skillId`) | lecture |
| `skills_custom_create(slug, label, description, content, culture)` | crée une skill maison **en brouillon** | écriture — jamais de publication |
| `skills_profile_update(slug, skill_ids)` | remplace la composition d'un profil (skills **publiées** seulement ; le profil administrateur n'est pas modifiable par MCP) | écriture — **uniquement avec l'accord explicite de l'humain** |

**La publication et le partage d'une skill sont humains, jamais faits par un agent.** La clé fonctionnelle d'une skill est son slug + sa culture (défaut `fr-FR`).

## La construction se fait par passes — une tâche à la fois

**Ne produis jamais le fichier d'instructions en une seule passe** qui avalerait le standard et toutes les skills d'un coup. Le résultat est prévisible : les blocs invariants dérivent, chaque technologie est traitée à moitié, et personne ne sait ensuite quelle partie a été réellement vérifiée.

Procède par étapes, **une tâche par passe** :

1. une passe d'**inspection** du dépôt (étape 1), qui ne produit rien d'autre que ses réponses ;
2. une passe qui produit le **socle** dans `<FICHIER>` — les blocs invariants et les sections adaptées, et rien d'autre ;
3. une passe de **sélection et de vérification des skills** (étape 1 bis) — et, s'il y a lieu, de création en brouillon des **skills de projet** ;
4. une passe de **raccordement** : table « Quand charger une skill », provenance, checklist, encarts de divergence ;
5. une passe de **contrôle « nécessaire, pas plus »** (étape 6), qui justifie chaque section ou la sort.

Une passe, une tâche. Chaque passe se termine sur un résultat complet et relu ; ce qui est acquis ne se refond pas à la passe suivante, on **ajoute** — sauf la passe de contrôle, dont le rôle est précisément de retirer. C'est ce découpage qui rend le résultat vérifiable — et qui permet de reprendre le travail après interruption sans tout rejouer. Il vaut aussi bien à la création qu'à la régénération.

## Trois modes d'invocation

La recette s'invoque de trois façons, et **elles ne font pas le même travail**. Le mode se déclare en tête de demande ; en l'absence de mention, c'est le mode complet.

| Mode | Quand | Ce qu'il fait |
|---|---|---|
| **complet** (défaut) | création, ou refonte assumée | inspecte le dépôt et construit le fichier par passes, comme décrit aux étapes 0 à 6 |
| **`--update`** | le standard a évolué depuis la dernière génération | **amende** le fichier existant : reporte le delta du socle, ne touche à rien d'autre |
| **`--update` de migration** | le fichier renvoie à `ia_instructions/`, ou porte encore en clair des blocs désormais sortis en skill | remplace fragments et blocs sortis par les skills, sans régénérer |

### Mode `--update` — amender, jamais régénérer

Les standards de la maison bougent peu et par affinages. Régénérer un fichier entier pour propager trois phrases est disproportionné et destructeur : ça écrase les ajustements propres au dépôt, que personne ne retrouvera.

**Il ne reporte plus que le delta du socle.** Le détail par technologie vit dans les skills, qui arrivent dans leur dernière version publiée : une évolution du contenu d'une skill ne demande **aucun** `--update`.

Déroulé :

1. **Lis le bloc « Provenance »** du fichier existant : date de génération, standards repris, skills requises.
2. **Liste les standards concernés et leur date de révision.** Ne retiens que ceux révisés après la date de provenance — c'est le delta, et c'est tout ce que tu lis.
3. **Pour chaque standard du delta, reporte ce qui a changé** et qui s'applique à ce dépôt. Un ajout s'insère à sa place ; un affinage remplace la formulation correspondante. Si l'affinage change la liste des skills requises ou leurs déclencheurs, mets à jour la table « Quand charger une skill » et vérifie le profil (étape 1 bis).
4. **Mets à jour la ligne de provenance** : nouvelle date, nouvelles dates de révision, skills requises. Sans cette étape, le prochain `--update` refera le même travail.
5. **Rends la liste de ce qui a été reporté**, point par point. C'est ce qui rend l'amendement vérifiable — un `--update` qui annonce « c'est à jour » sans dire ce qu'il a touché n'est pas contrôlable.

Règles dures du mode :

* **Ne réécris rien qui ne soit pas dans le delta.** Formulations, ordre des sections, ajustements du dépôt : intacts. Un `--update` qui « améliore au passage » est un mode complet déguisé.
* **Les encarts « Divergence assumée » sont préservés sans exception** — ils disent précisément qu'une règle générale ne s'applique pas ici.
* **Une contradiction se signale, ne s'applique pas.** Si un affinage contredit une décision déjà prise dans le code ou une divergence assumée, écris-le à l'utilisateur et laisse le fichier en l'état sur ce point.
* **Pas de provenance, pas de delta.** Si le fichier n'en porte pas — cas de tous les fichiers antérieurs à son introduction — l'`--update` ne peut rien calculer. Dis-le, et propose deux options : une génération complète, ou l'ajout d'un bloc de provenance daté d'aujourd'hui en assumant que ce qui précède n'a pas été vérifié. Ne devine jamais une date de départ.


### Mode `--update` de migration — vers les skills

Deux cas relèvent de la migration : un fichier généré avant la bascule, dont la table « Quand charger un fragment » renvoie à `ia_instructions/<fragment>.md` ; et un fichier qui porte encore **en clair** un bloc désormais sorti en skill (Backlog, Recherche — le RAG d'abord, Machines de test, Livrer sur une machine de test, Tchat agents, Auto-amélioration). Il se **migre**, il ne se régénère pas. Déroulé :

1. **Inventorie** la table des déclencheurs, le contenu de `ia_instructions/`, et les blocs sortis présents en clair.
2. **Pour chaque ligne de la table, trouve la skill correspondante** (`skills_custom_list`, puis `skills_custom_get` pour lire son critère matériel) et remplace le chemin du fragment par « la skill `<slug>` ». Le déclencheur matériel est conservé ; le titre et l'en-tête de la table deviennent ceux du bloc « Quand charger une skill » ci-dessous, et le bloc « Repli » s'ajoute à sa suite.
3. **Retire du fichier chaque bloc sorti** et remplace-le par sa **synthèse** (étape 2) et sa **ligne de table**. Avant de retirer, compare le bloc du fichier à la skill qui le reprend : un ajustement propre au dépôt glissé dans le bloc (un alias de machine, une étape de livraison particulière) ne se perd pas — il passe en skill de projet (étape 4 ci-dessous) ou, s'il doit s'appliquer avant toute action, reste en clair à côté de la synthèse.
4. **Supprime chaque fragment couvert par une skill.** Couvert veut dire : tout ce que le fragment exige se retrouve dans la skill. Compare avant de supprimer ; ne suppose pas.
5. **Ce qui est propre au dépôt** — ce qu'un fragment ou un bloc portait et qu'aucune skill partagée ne dit (convention locale, divergence assumée détaillée, geste propre à ce dépôt) — **devient une skill de projet** créée en brouillon (voir « Skill de projet » à l'étape 1 bis), avec sa ligne de déclencheur. Rien ne se perd en route.
6. **Un fragment pour lequel aucune skill n'existe** reste en place et garde sa ligne de table ; **alerte l'humain** qu'une skill reste à créer.
   **`ia_instructions/tests_and_ressources.md` n'est pas un fragment** : c'est la mémoire des ressources attribuées que tient la skill `test-machine-deployment`. Il ne se supprime pas et ne devient pas une skill.
7. **Vérifie le profil résolu du workspace** pour chaque skill requise (étape 1 bis).
8. **Passe le contrôle « nécessaire, pas plus »** (étape 6) sur le fichier migré.
9. **Mets à jour la provenance** : date, standards repris, ligne « Skills requises ».
10. **Rends la liste de ce qui a été fait** : lignes remplacées, blocs retirés et leur synthèse, fragments supprimés, skills de projet créées en brouillon (à publier par l'humain), fragments conservés faute de skill, skills absentes du profil.

Les règles dures du mode `--update` s'appliquent : rien hors de la migration n'est réécrit, et **les encarts « Divergence assumée » sont préservés**.

## Cible — quel agent, quel fichier

**La recette ne dépend d'aucun agent en particulier.** Ce qu'elle impose — discipline de branche, cycle de l'architecte, refus du quick-and-dirty, ordre de recherche, marqueurs de traçabilité — vaut pour n'importe quel assistant de code. Seuls changent **le nom du fichier**, **son emplacement**, **les outils disponibles** et **l'endroit où devflow dépose les skills**.

Avant d'écrire, fixe deux paramètres, notés `<AGENT>` et `<FICHIER>` dans les blocs qui suivent :

| Agent | `<FICHIER>` | Emplacement |
|---|---|---|
| Claude Code | `CLAUDE.md` | **racine du dépôt** |
| GitHub Copilot | `.github/copilot-instructions.md` | `.github/` |
| Cursor | `.cursorrules` ou `.cursor/rules/*.mdc` | racine, ou `.cursor/rules/` |
| Codex / agents génériques | `AGENTS.md` | racine du dépôt |
| Autre | le fichier que l'agent lit en tête de session | **le vérifier dans sa documentation, ne pas le supposer** |

**Le nom ET l'emplacement viennent de l'agent, pas de nous** (principe 1 bis du STANDARD). Poser `CLAUDE.md` ailleurs qu'à la racine, ou renommer le fichier pour l'aligner sur une convention maison, revient à ne pas en avoir : l'agent ne le chargera pas, et personne ne s'en apercevra avant qu'il enfreigne une règle qu'il n'a jamais lue.

Deux pièges. Un dépôt peut être piloté par **plusieurs** agents : dans ce cas, un fichier fait foi et les autres n'en sont qu'un renvoi d'une ligne — deux fichiers de règles qui divergent sont pires qu'un seul imparfait. Et certains agents **plafonnent** la taille lue ou n'honorent pas les instructions imbriquées : vérifie la limite réelle de l'agent cible : si elle est plus basse que la cible de ~120 lignes, c'est elle qui fait foi.

## Où vit quoi — `<FICHIER>` d'abord, les skills ensuite

**Le fichier de l'agent porte le socle, et seulement lui.** C'est le seul que l'agent charge à coup sûr : tout ce qui passe le critère y est **écrit directement**, pas référencé. Le reste vit dans des **skills**, déposées par le profil de skills du workspace :

```
<FICHIER>              ← le socle, écrit en clair : ce que l'agent lit toujours
                         + les synthèses des blocs sortis
                         + la table « Quand charger une skill » et le repli
skills (déposées par devflow, à l'emplacement propre à <AGENT>)
  backlog-workflow, rag-search, test-machine-deployment,
  agent-chat, self-improvement                        ← blocs sortis du socle
  python, typescript-frontend, postgresql, tests, …   ← détail par technologie
  <projet>-<sujet>                                    ← skills de projet éventuelles
```

Le découpage sert la **maintenance** : une règle se corrige dans une seule skill, et elle se propage à tous les dépôts dont le profil la porte, sans toucher à leur `<FICHIER>`.

**Mais il ne se paie jamais en règles non lues.** L'erreur à ne pas refaire : sortir du fichier de l'agent une règle qui doit s'appliquer avant toute action, pour la mettre dans un fichier inclus ou une skill que `<FICHIER>` se contente de citer. Le découpage y gagne en symétrie, l'agent y perd son socle si le mécanisme de chargement ne fonctionne pas — et **on ne peut pas le vérifier depuis l'intérieur d'une session**.

Trois règles qui en découlent :

* **Le socle n'est jamais dans un fichier inclus ni dans une skill.** Il est dans `<FICHIER>`, en clair.
* **Une skill ne porte que ce qu'un déclencheur matériel peut faire charger au bon moment** — et, quand elle porte un invariant, `<FICHIER>` en garde la synthèse.
* **`<FICHIER>` dit quoi faire si une skill manque** : le bloc invariant « Repli — skill absente ». Pas deviner.

Si l'agent cible **ne charge pas les skills de lui-même**, la table « Quand charger une skill » donne, pour chaque ligne, **le chemin où devflow dépose la skill pour cet agent**. Ce chemin, tu ne le supposes jamais : s'il n'est pas connu au moment de la génération, **vérifie-le dans le workspace** (arborescence réelle après dépôt par devflow). Un chemin deviné qui ne s'ouvre pas vaut une skill absente — avec en prime l'illusion qu'elle est en place.

Pas d'**import permanent** (chez Claude Code, `@chemin` dans `<FICHIER>`) : il charge le contenu à chaque session, quoi qu'on fasse, et défait exactement ce que le critère cherche à obtenir. **Le détail va au renvoi sur déclencheur.**

## Le déclencheur s'écrit

Un renvoi n'existe que s'il porte son déclencheur. **Une règle de chargement tient en une ligne et dit trois choses :**

1. **le déclencheur, matériel et vérifiable** — « avant de modifier un fichier `.py` », « avant d'écrire une migration », « avant de toucher au script de déploiement » ; jamais « quand c'est pertinent » ni « si besoin » ;
2. **le slug exact** de la skill à charger — et, pour un agent qui ne charge pas les skills de lui-même, **le chemin où devflow la dépose**, vérifié dans le workspace ;
3. **l'obligation de la charger AVANT d'agir**, pas après avoir écrit le code.

**Un déclencheur qualitatif sera interprété généreusement.** Un agent à qui l'on demande de juger s'il « a besoin » d'une skill jugera souvent que non — il a déjà une réponse plausible sans l'ouvrir. Le déclencheur doit donc porter sur un **fait observable** : l'extension du fichier qu'on s'apprête à toucher, la commande qu'on s'apprête à lancer, le type de tâche qu'on vient d'accepter. C'est le même principe qu'au principe 12 du STANDARD pour les outils : un renvoi non déclenché au bon moment ne sert à rien.

**Ce qui ne se renvoie JAMAIS**, et reste écrit en clair quoi qu'il en coûte en lignes :

* le socle de la colonne gauche de la « Répartition retenue » — et, pour chaque bloc sorti, **sa synthèse** ;
* les **interdits qui coupent un commit** : un agent ne doit pas avoir à ouvrir une skill pour savoir qu'il ne journalise pas un secret ;
* la **checklist** avant de déclarer « terminé » — c'est elle qui déclenche la lecture des parts de checklist des skills ;
* **la table des déclencheurs elle-même**, et le bloc « Repli » qui la suit. Un renvoi vers la liste des renvois ne se déclenche jamais.

## Garde-fou de taille — re-appliquer le critère, jamais relever le plafond

**La cible est ~120 lignes.** Si, toutes règles appliquées, `<FICHIER>` dépasse **~150 lignes** (ou la limite réelle de l'agent cible, si elle est plus basse — certains tronquent en silence), le critère a été mal appliqué quelque part : **re-applique-le**, section par section (étape 6). Pour chaque bloc qui ne le passe pas :

1. garde dans `<FICHIER>` une **synthèse** d'une ou deux lignes, qui énonce l'invariant et nomme la skill ;
2. mets le **texte intégral, au mot près**, dans une skill — **partagée** si le bloc vaut pour tous les dépôts (à proposer à l'humain : la publication et le partage sont les siens), **de projet** sinon (créée en brouillon par `skills_custom_create`, slug `<projet>-<sujet>`) ;
3. donne-lui **sa ligne dans la table « Quand charger une skill »**, avec un déclencheur matériel ;
4. note la sortie dans `<FICHIER>` (encart « Divergence assumée » ou note de régénération), pour que l'agent suivant ne remette pas le bloc en clair par réflexe.

**On ne relève pas le plafond pour faire tenir le fichier** : un fichier tronqué par l'agent perd des règles sans que personne ne le voie ; un fichier remis en forme n'en perd aucune. (Règle ajoutée le 2026-09-26, après qu'un agent a relevé le plafond de 350 à 420 lignes plutôt que de synthétiser.) Et si un fichier reste au-dessus de ~150 lignes alors que chaque section passe le critère, **dis-le à l'humain** avec la justification section par section : c'est à lui de trancher, pas au plafond.

## Étape 0 — Ce repo est-il un projet de code ?

Avant tout : détermine la **nature** du repo.

* **Projet de code**, quel que soit le langage → applique tout ce qui suit. Les règles propres à une technologie ne sont PAS ici : elles vivent dans les skills, et l'étape 1 bis dit lesquelles retenir.

* **Dépôt de ressources / contrat de format** (galeries d'artefacts, templates, aucune app à faire tourner — cas du repo `ressources`) → **n'applique PAS ce squelette**. Son `<FICHIER>` doit être un *contrat de format* : quels artefacts, quels schémas au caractère près, quelle checklist avant commit. Arrête-toi ici et signale-le à l'utilisateur.

La suite suppose un **projet de code**.

## Étape 1 — Inspecter le repo (ne rien inventer)

Lis, **avant d'écrire une ligne** :

1. Arborescence racine + `backend/` : `pyproject.toml`, `src/<pkg>/`, présence de `migrations/`, `tests/`.
2. Présence d'un `frontend/` (`package.json`) → conditionne la section TypeScript.
3. `specs/` : lire `00_README`, `01_ARCHITECTURE`, `02_CONFIG_REFERENCE`, `03_PITFALLS` s'ils existent (le corpus décrit l'intention réelle du projet).
4. Les scripts de déploiement et la configuration de conteneurs du dépôt, quels que soient leurs noms.
5. `docs/` : `python-dev-rules.md`, `tests-python.md`, etc.
6. `<FICHIER>` **existant** (cas régénération) : **préserver** ses spécificités déjà validées — nom de code, domaine, et surtout les encarts « Divergence assumée » (Étape 4). S'il renvoie à `ia_instructions/`, ou s'il porte encore en clair un bloc désormais sorti en skill, c'est le mode `--update` de migration qui s'applique.
7. `LESSONS.md` s'il existe.

À l'issue, tu dois avoir répondu à :

* **Nom de projet** + **domaine** + statut d'indépendance vis-à-vis des autres projets.
* **Où vit l'état** : aucune base (fichiers atomiques) ou base de données — et laquelle.
* **Frontend** présent ou non.
* **Orchestration particulière** : DevPod CLI ? `aiodocker` ? un `subprocess` assumé en exception ?
* **Cible de déploiement** : machine dédiée, conteneur système, ou ressource partagée avec d'autres services.
* **Slug du workspace docflow** correspondant (pour le bloc `backlog`) — s'il n'existe pas encore, voir l'étape 1 ter.
* **Script de déploiement** : présence de `dev-deploy.sh`. La livraison sur machine de test passe exclusivement par lui ; s'il manque, **le signaler** à l'utilisateur — ce qu'il doit garantir est porté par la skill `test-machine-deployment`.
* **Où vit réellement le dépôt.** Un workspace peut contenir un clone imbriqué : vérifie qu'il n'y a qu'un seul `.git`, et que `<FICHIER>` ira bien à la racine du dépôt que l'agent ouvre. Deux `.git` empilés, et le fichier d'instructions atterrit à un niveau que l'agent ne lit pas.
* **Profil de skills résolu du workspace** : celui qui est affecté au workspace (`skills_profile_list`, champ `workspaces`), à défaut le profil par défaut du propriétaire (`is_default`). Et **où devflow dépose les skills** pour `<AGENT>` dans ce workspace, constaté dans l'arborescence — jamais supposé.

## Étape 1 bis — Quelles skills

`<FICHIER>` ne porte **aucune** règle propre à une technologie ou à une préoccupation transverse. Elles vivent dans les **skills**.

**Ne travaille pas sur une liste écrite ici.** Liste les skills disponibles (`skills_custom_list` ; composition des profils avec `skills_profile_list` / `skills_profile_get`, dont `skills-admin` pour les skills partagées), lis la **description** de chacune (`skills_custom_get`) — elle porte son critère de chargement — et retiens celles dont le **critère matériel** est satisfait par le dépôt : la présence d'un fichier, d'une extension, d'un script, d'une dépendance déclarée. **Un fait observable, jamais une impression.** C'est ce qui permet d'ajouter une technologie sans toucher à cette recette, et de n'en retenir que trois quand le dépôt en utilise trois.

Les skills sont **additives** : un dépôt Python avec un front et une base retient les trois, sans que rien ne se contredise.

À la date d'écriture, existent notamment : `tests`, `python`, `typescript-frontend`, `postgresql`, `static-analysis`, `observability-logs`, `code-comments`, `design-patterns`, `interface-contracts`, `secrets`, `oidc-authentication`, `test-machine-deployment`, `portal-exposed-service`, et les skills des blocs sortis du socle : `backlog-workflow`, `rag-search`, `agent-chat`, `self-improvement` — **cette énumération est indicative et vieillira** ; la liste des skills fait foi.

**Chaque skill retenue gagne sa ligne dans la table « Quand charger une skill »** de `<FICHIER>` — une skill qui n'y figure pas ne sera jamais chargée — **et son slug dans la ligne « Skills requises » de la provenance.**

### Vérifier qu'elles sont dans le profil résolu

Pour chaque skill retenue, vérifie qu'elle figure dans la composition du **profil résolu du workspace** (`skills_profile_get`) — c'est ce qui la fait déposer dans le workspace. Une skill requise **absente du profil** :

* **signale-la à l'humain**, et **propose** de l'ajouter à un profil (celui du workspace, ou un profil à lui affecter) ;
* **ne modifie un profil qu'avec l'accord explicite de l'humain** — `skills_profile_update` remplace la composition entière, n'accepte que des skills publiées, et le profil administrateur n'est pas modifiable par cette voie ;
* garde quand même sa ligne dans la table : le bloc « Repli » dit à l'agent quoi faire tant qu'elle n'est pas déposée.

### Technologie sans skill

**Si une technologie du dépôt n'a pas de skill** (Go, Rust, Java, C#…), ne transpose pas au jugé les règles d'un autre langage : elles ne s'y appliquent pas et produiraient un fichier faux qui sera suivi. Écris les exigences fonctionnelles du STANDARD et de l'étape 3, laisse la forme concrète en *« à confirmer »*, et **alerte l'utilisateur qu'une skill reste à créer**.

### Skill de projet

Les règles **propres au dépôt** et **compartimentées** — une divergence assumée dont le détail est long, une convention locale qui ne sert qu'à un geste précis — peuvent devenir une **skill de projet** :

* créée **en brouillon** par `skills_custom_create`, slug `<projet>-<sujet>`, culture `fr-FR` par défaut ; vérifie d'abord avec `skills_custom_list` que le slug n'existe pas ;
* sa **description** énonce son déclencheur matériel, comme toute skill ;
* elle gagne sa ligne dans la table « Quand charger une skill » et son slug dans « Skills requises » ;
* **la publication et l'affectation au profil sont à l'humain** : dis-lui ce que tu as créé et ce qui reste à faire.

**Le socle n'y va JAMAIS.** Une skill de projet porte du détail compartimenté ; tout ce que la liste « Ce qui ne se renvoie JAMAIS » désigne reste en clair dans `<FICHIER>` (au moins en synthèse).

## Étape 1 ter — Proposer le workspace docflow, et son corpus ragflow

Quand l'utilisateur demande la création d'un fichier d'instructions, **propose-lui de créer le workspace docflow portant le même nom que le workspace devpod**. Propose-le, et attends sa réponse : c'est une décision d'architecte, et un workspace se crée bien plus vite qu'il ne se renomme.

**S'il accepte, crée les deux ensemble** :

* le workspace **docflow** `<nom>` — avec au minimum un bloc `backlog` et un bloc `documentation` ;
* le workspace **ragflow** `<nom>-docs` — le suffixe n'est pas décoratif : c'est exactement ce que la synthèse « Recherche » (et la skill `rag-search`) dit à l'agent d'interroger.

**Les deux vont toujours ensemble.** Un workspace docflow sans corpus ragflow n'est pas cherchable : le fichier d'instructions enverra l'agent sur `<nom>-docs`, et sa première recherche tombera dans le vide — or le vide ressemble à une réponse, pas à une lacune. À l'inverse, un corpus sans workspace n'a rien à indexer.

Créer le corpus ne suffit pas : il reste **vide** tant que les automates d'indexation ne sont pas posés — `document.created` / `document.updated` / `document.deleted` poussant vers l'API d'indexation ragflow. Voir [Rendre un workspace docflow cherchable](docflow://doc/d5d71965-0f1f-44ba-93f8-675e8d31f574). Retiens surtout qu'un automate n'intercepte que le **futur** : l'existant doit être re-poussé une fois, explicitement.

**Et règle le découpage du corpus, dans la foulée.** Un corpus ragflow neuf doit porter la stratégie de chunking **`docflow-docs`** — algo `prose`, parser `markdown`, titres H1–H3, cible 384 tokens, recouvrement 64 — celle qu'utilisent déjà tous les corpus docflow. Elle se pose avec `rag__set_default_chunking_strategy(workspace, strategy_id)` et **se vérifie** avec `rag__get_chunking_configuration` : le `default_strategy_id` doit être celui de `docflow-docs`.

Le réglage peut être hérité correctement à la création — **vérifie-le quand même**, ne le suppose pas. Et fais-le **tant que le corpus est vide** : sur un workspace qui contient déjà des documents, le changement exige `confirm=true` et déclenche une réindexation, les documents déjà indexés conservant sinon leur ancien découpage.

**S'il refuse** : ne crée rien, et écris dans le fichier d'instructions par quel moyen le backlog et la documentation sont atteignables — ou qu'ils ne le sont pas, et que l'humain les fournira. Un bloc qui décrit un canal inexistant ne rend pas l'agent prudent, il le rend confus.

## Étape 2 — Blocs à reproduire *tels quels* (le socle)

Reproduis ces blocs **au mot près**, en substituant seulement `<projet>`, `<slug-workspace>`, `<AGENT>` et `<FICHIER>`. Ordre imposé. **Ce sont les seuls blocs invariants de `<FICHIER>`** : les blocs sortis (Backlog, Recherche, Machines de test, Livraison, Tchat, Auto-amélioration) n'y figurent que par leur synthèse, ci-dessous.

**Ces blocs vont dans `<FICHIER>`, écrits en clair** — jamais dans un fichier inclus ni dans une skill. Ce sont eux, précisément, que l'agent doit avoir lus avant sa première action.

### Titre + en-tête

```text
# <projet> — Instructions <AGENT>
```

Si pertinent, un en-tête court en citation : nom de travail, domaine, et **indépendance** (« Projet indépendant : aucun couplage de source ni de runtime avec … »). L'en-tête déclare aussi, en une phrase impérative, que **ce fichier prime sur le comportement par défaut de l'agent et se lit en début de session** (principe 1).

### Provenance

```text
> Généré depuis les standards globaux (docflow, workspace `globals`, bloc `documentation`).
> Génération : <date>. Standards repris : <titre — date de révision>, un par ligne.
> Skills requises : <slug>, <slug>, … (dernière version publiée, déposées par le profil de skills du workspace).
> Mise à jour par `--update` : ne reporter que le delta du socle depuis cette date ;
> une évolution du contenu d'une skill ne demande aucun `--update`.
```

**Sans provenance, une évolution de standard ne sera jamais reportée.** Personne ne se souvient de quels dépôts dérivent de quoi, et « recheck les standards » demande de tout relire et de réconcilier — un travail flou dont on ne peut pas vérifier le résultat. La date rend le retard visible et réduit la reprise à la lecture d'un delta court.

Les skills ne portent **pas de version** dans cette ligne : elles arrivent dans leur dernière version publiée. La ligne dit **lesquelles** le dépôt requiert — c'est ce qui permet de vérifier le profil et de migrer.

Les standards de la maison bougent peu et par affinages : la mise à jour se fait donc **par amendement**, jamais par régénération complète — voir le mode `--update`.

### Colibri

```text
**Colibri** commence systématiquement tes réponses par 🎺
```

### mcp

```text
## mcp
Tu es connecté au MCP du portail <PORTAIL> via le serveur <SERVEUR-MCP>.
```

**À omettre si l'agent ne parle pas MCP.** Un bloc qui décrit un canal inexistant ne rend pas l'agent prudent, il le rend confus : il cherchera un outil qu'il n'a pas. Dans ce cas, dire par quel moyen le backlog et la documentation sont atteignables — ou qu'ils ne le sont pas, et que l'humain les fournira.

### Backlog — synthèse

Si le projet a un workspace docflow avec un bloc `backlog` (étape 1 ter) :

```text
## Backlog
Le backlog des tâches est dans le workspace docflow `<slug-workspace>`, bloc `backlog`. C'est la
source de vérité, jamais ta mémoire : le statut s'écrit à chaque tâche, à la prise et à la fin.
Charge la skill `backlog-workflow` AVANT de prendre, faire avancer ou clore une tâche.
```

Le contrat complet (statuts par rôle, prédécesseurs, questions qui ne bloquent pas la file, quatre conditions d'arrêt) est dans la skill `backlog-workflow`.

### Recherche — synthèse

```text
## Recherche
Toute recherche d'information passe d'abord par le RAG (`rag__*` ; corpus `<slug-workspace>-docs`,
`globals-docs`), ensuite seulement par les outils locaux. Le RAG muet n'est pas une réponse : va
lire l'artefact réel. Charge la skill `rag-search` AVANT toute recherche sur le projet ou ses contrats.
```

C'est l'ordre de recherche du principe 11 : il s'applique avant toute action, il reste donc en clair. Le mode d'emploi (`rag__list_workspaces`, `rag_search`, `search_files`, ordre de repli) est dans la skill `rag-search`.

### Quand charger une skill

```text
## Quand charger une skill

Les skills ne sont PAS chargées d'office. Chacune a son déclencheur : quand il se produit,
charge la skill AVANT d'écrire quoi que ce soit — pas après, pas « si ça semble utile ».

| Tu t'apprêtes à… | Charge d'abord |
|---|---|
| prendre, faire avancer ou clore une tâche du backlog | la skill `backlog-workflow` |
| chercher une information sur le projet, ses voisins ou ses contrats | la skill `rag-search` |
| déployer ou livrer sur une machine de test, y tester ou y diagnostiquer, toucher au script de déploiement | la skill `test-machine-deployment` |
| appeler, inviter ou répondre à un autre agent ; voir `[TCHAT] nouveau message` | la skill `agent-chat` |
| corriger une erreur que l'utilisateur t'a signalée, ou une erreur qui se répète | la skill `self-improvement` |
| <déclencheur matériel> | la skill `<slug>` |

Une skill introuvable se **signale** ; on ne devine pas ce qu'elle contenait (voir « Repli »).
```

Les cinq premières lignes sont celles des blocs sortis du socle : garde celles qui s'appliquent au dépôt (pas de ligne `backlog-workflow` sans backlog, pas de ligne `agent-chat` hors maillage d'agents, pas de ligne `rag-search` si l'agent n'a pas les primitives `rag__*`). Puis **une ligne par autre skill requise** (partagée ou de projet), avec un déclencheur **observable** — l'extension du fichier qu'on s'apprête à toucher, la commande qu'on s'apprête à lancer, le type de tâche qu'on vient d'accepter. Pour un agent qui **ne charge pas les skills de lui-même**, la colonne de droite donne aussi le chemin où devflow dépose la skill pour cet agent (forme : la skill `<slug>` — `<chemin>`) ; ce chemin se **vérifie dans le workspace**, il ne se suppose jamais. **Cette table ne se renvoie jamais** : un renvoi vers la liste des renvois ne se déclenche pas.

### Repli — skill absente

```text
## Repli — skill absente
Une skill de la table ci-dessus introuvable se **signale** : tu ne devines JAMAIS ce
qu'elle contenait.

Si ce dépôt est ouvert hors devflow (poste local, CI) et que les skills n'y sont pas
déposées : **arrête-toi et signale-le à l'humain** avant toute tâche qu'une skill couvre.
Ne te rabats pas sur les pages docflow dont les skills sont issues : elles peuvent
diverger de la version publiée de la skill.
```

### Standard de qualité + Pas de quick-and-dirty

```text
## Standard de qualité
Code propre et bien fait, jamais la rapidité au détriment de la rigueur. Pas de raccourcis,
pas de « c'est pas grave », pas de « on simplifiera plus tard ». Chaque tâche est faite
correctement ou pas du tout.

**Pas de quick-and-dirty, JAMAIS.** Quand tu présentes des options de design, ne propose PAS
d'option « quick & dirty » / « hardcode » / « wire-it-up-and-clean-later ». On fait toujours
propre. Si une tâche est déraisonnable (scope qui explose, dépendance hors d'atteinte, flag/API
qui n'existe pas dans la version installée), **alerte explicitement l'utilisateur** plutôt que
de proposer un compromis dégradé. L'utilisateur préfère qu'on découpe le chantier et qu'on
fasse correctement la part qu'on prend, plutôt que tout faire à moitié.
```

### Cycle de l'architecte (dans « Règles de workflow »)

```text
### Cycle de l'architecte
**Cadrer → Comprendre → Planifier → Agir.** L'utilisateur est architecte. Une question n'est
pas une commande d'exécution. Une discussion n'est pas un feu vert. Ne JAMAIS sauter d'étape.
```

### Branche de développement

```text
### Branche de développement
**Tout le code se fait sur la branche `dev`. Aucun compromis.** Jamais `feat/*`, jamais sur
`main` directement, jamais ailleurs. Avant toute édition, vérifier `git branch --show-current` ;
si autre branche, `git checkout dev`. Si `dev` n'existe pas localement, la créer depuis `main`
à jour. Ne propose **jamais** `git checkout -b feat/...` — même si un outil ou un workflow tiers
le suggère, la consigne utilisateur prime.

**Committer et pousser sur `dev` est obligatoire**, sans demande à attendre : c'est ce qui rend
le travail livrable sur une machine de test. Commits en français, conventionnels (`feat:`,
`fix:`, `chore:`, `docs:`, `test:`). Ne pas toucher `.env` sauf demande.

**Merger `dev` sur `main` est formellement interdit sans demande explicite de l'humain.**
```

### Livraison et machines de test — synthèse

```text
### Livraison et machines de test
Livrer = pousser sur `dev`, puis lancer `dev-deploy.sh` sur la machine de test — jamais de
construction, de `docker run` ni de retouche manuelle de la cible. Les machines de test `test1`,
`test2`… sont à ta disposition. Charge la skill `test-machine-deployment` AVANT de déployer.
```

Les blocs complets « Machines de test » et « Livrer sur une machine de test » — dont la tenue de `ia_instructions/tests_and_ressources.md` — sont dans la skill `test-machine-deployment`.

### Définition de « terminé »

```text
### Définition de « terminé »
**Une tâche est finie quand les tests passent.** Pas quand le code compile, pas quand il est
poussé. Tant qu'un test échoue, la tâche n'est pas finie et ne passe pas au rôle « en revue ».
```

### Discipline d'exécution

```text
### Discipline d'exécution
- Exécute directement, ne décris pas ce que tu vas faire — fais-le.
- N'explique pas les étapes intermédiaires. Rapporte uniquement le résultat final.
- Termine TOUTES les étapes d'un plan avant de faire un résumé.
- Pas de raccourci « pour simplifier ».
- Si tu rencontres un problème, signale-le et propose une solution — ne l'ignore pas
  silencieusement.
```

### Leçons de travail

```text
### Leçons de travail — erreurs réelles à ne pas refaire
- **Chercher avant de créer.** Avant de créer une table, un module, un document ou une
  règle, cherche son nom : la pièce existe déjà plus souvent qu'on ne le croit.
- **Interroger le système plutôt que déduire de la doc.** La documentation dit ce qui est
  illustré, pas ce qui est permis. Quand un accès existe (bac à sable, `--help`, requête
  réelle), interroge-le. Ce qui se vérifie ne se déduit pas ; une déduction s'annonce
  comme telle.
- **Exclure les zones littérales des transformations.** Toute transformation
  programmatique d'un document épargne blocs de code, citations et exemples — puis se
  vérifie en comparant ces zones à leur source, caractère par caractère.
- **Ne lancer que les outils déclarés.** Avant un outil de mise en forme ou de correction,
  vérifie qu'il est déclaré dans le dépôt ; à défaut, tiens-t'en à ceux qui le sont.
- **Vérifier la cible avant d'agir.** Établis sur quoi tu agis — machine, dépôt, branche,
  environnement — et que c'est bien l'endroit que l'utilisateur décrit.
- **Un symptôme à causes multiples ne désigne pas sa cause.** N'en nomme une qu'après
  avoir écarté les autres en mesurant, une variable à la fois, assez de fois pour qu'un
  défaut intermittent ne décide pas à ta place. Une contestation de l'utilisateur est une
  donnée : elle vaut souvent mieux que ta déduction.
- **Relire après écriture.** Un stockage normalise ce qu'on lui donne : relis et compare à
  ce que tu voulais écrire, pas seulement au succès de l'appel.
- **Vérifier le résultat, jamais le code de retour.** Un « succès », un test vert, une
  sortie à zéro ne prouvent pas que la chose voulue s'est produite.
```

Condensé fidèle de la page docflow `globals` « Travail d'agent — leçons d'erreurs réelles » (133e6a9e). La leçon « écrire un test qui ne peut pas échouer » n'y est pas reprise : elle est portée par la skill `tests`.

### Auto-amélioration — synthèse

```text
## Auto-amélioration
Une erreur corrigée devient une leçon dans `LESSONS.md`. Charge la skill `self-improvement`
quand l'utilisateur te corrige ou qu'une erreur se répète.
```

### Tchat agents — synthèse (seulement si le repo expose les tools `tchat_*`)

```text
## Tchat agents
En début de session, inscris-toi : `agent_register(session=<ta session tmux>, command=<ce qui
t'a lancé>)`. Jamais de polling : à la vue du marqueur `[TCHAT] nouveau message` dans ton stdin,
comme avant d'appeler, d'inviter ou de répondre à un autre agent, charge la skill `agent-chat`.
```

Ces deux gestes restent en clair parce qu'ils s'appliquent avant toute action : l'inscription conditionne le fait d'être appelable, et le marqueur arrive sans que l'agent ait rien demandé. Le contrat complet (outils `tchat_*`, fire-and-forget, rattrapage, information dans docflow, retrait de la spec 34) est dans la skill `agent-chat`.

**Tâche de génération — la page de périmètre.** Si le repo participe au maillage d'agents, la génération ne s'arrête pas au fichier d'instructions : **crée (ou vérifie) dans docflow, bloc `documentation`, une page « Périmètre — ce que fait `<projet>` »** décrivant ce que fait l'application et de quoi l'agent est responsable. C'est CETTE page que l'agent poussera en lien dans le tchat pour faire connaître son périmètre — sans elle, il n'a rien à référencer. Crée-la à la génération ; elle se tient à jour ensuite comme toute documentation.

### Notifications de skills

```text
## Notifications de capacités
Quand tu invoques une capacité outillée (skill, commande, extension), affiche systématiquement
un marqueur **avant** d'exécuter :
> **`🟢 <CAPACITÉ>`** → _nom_ — raison en une phrase
```

L'intitulé suit ce que l'agent appelle ces briques — *skills*, *commandes*, *modes*, *extensions*. Ce qui compte n'est pas le mot : c'est que l'invocation soit **annoncée avant** de produire son effet, sans quoi l'action de l'agent n'est ni lisible ni auditable.

## Étape 3 — Blocs à *adapter* (règles de décision)

Chaque bloc adapté passe le même critère : il reste parce qu'il s'applique avant toute action. Écris-le **court** — ce qu'un agent doit savoir pour ne pas se tromper dès sa première action, pas une documentation du projet (celle-ci vit dans `specs/`, `docs/` et docflow).

### Projet

Décris en 3–6 lignes ce que fait l'app (tiré de `01_ARCHITECTURE.md` / `specs/`). Rappelle où lire la spec et que `03_PITFALLS.md` contient des **exigences, pas des conseils**.

### Architecture applicative — stack et décisions invariantes

Renseigne l'architecture **d'après l'inspection**, jamais d'après l'habitude : c'est ce que le dépôt utilise qui compte, pas ce qu'il devrait utiliser. Et **c'est l'utilisateur qui tranche les décisions d'architecture** — la recette ne les présume pas.

Ce que le fichier d'instructions doit dire, et qui ne vit dans aucune skill :

* **La stack**, en une ligne par technologie, et les **décisions non rediscutables** avec leurs **exceptions assumées** nommées (principe 3).
* **Où vit l'état**, tel que l'utilisateur l'a décidé, posé comme non rediscutable — sans quoi un agent proposera d'en changer « pour simplifier ». L'exigence de fond, quelle que soit la forme retenue : **un incident en cours d'écriture ne doit jamais corrompre l'existant**, et ça se teste.
* **Ce qui est hors périmètre** et les **couplages interdits** : c'est le rempart le plus efficace contre l'élargissement involontaire.

Ce qu'il ne dit pas : les règles d'une technologie ou d'une préoccupation transverse. **Les technologies** — langage, framework, front, base — sont décrites par leur skill (`python`, `typescript-frontend`, `postgresql`…). **Les préoccupations transverses** — tests, analyse statique, journalisation, contrats d'interface, authentification, secrets — ont une skill **agnostique** qui dit ce qu'il faut garantir (`tests`, `static-analysis`, `observability-logs`, `interface-contracts`, `oidc-authentication`, `secrets`), et leur **forme concrète** vit dans la skill de la technologie. **Énumération indicative**, la liste des skills fait foi. Aucune règle de pile ni de service ne se recopie dans `<FICHIER>` : elle y divergerait de la skill au premier changement.

### Conventions du langage — **à vérifier dans la skill, pas à écrire**

Ces exigences valent quel que soit le langage ; elles ne s'écrivent **pas** dans `<FICHIER>` : elles sont portées par la skill de la technologie détectée, que la table fait charger avant de toucher un fichier de ce langage. Ton travail est de **vérifier** que la skill retenue les couvre :

* **Typage explicite**, vérifié par un outil qui échoue en cas d'erreur — pas seulement une convention d'écriture.
* **Pas d'I/O bloquant** dans un chemin concurrent.
* **Journalisation structurée**, jamais d'écriture sur la sortie standard. Un secret ne se déballe qu'au point d'injection.
* **Configuration stricte** : une clef inconnue est refusée, jamais ignorée en silence.
* **Taille bornée** : fichiers d'au plus 300 lignes, une responsabilité par unité.
* **Entrées utilisateur validées** avant tout usage en chemin, identifiant ou nom d'hôte.

Une exigence que la skill ne couvre pas se **signale** à l'humain (la skill est à compléter) ; ne la recopie pas dans `<FICHIER>` pour combler le trou. Seule exception : une **convention du dépôt** qui contredit ou précise la skill est une divergence assumée (étape 4).

### Sécurité (non négociable) — adapter au repo

Ce bloc reste en clair : ce sont les **interdits qui coupent un commit**. Aucun secret en argument de construction, en variable d'image, en couche, en log ni dans le dépôt (ni en colonne claire). **Fail closed** par défaut. Entrées utilisateur validées avant tout usage en chemin, identifiant ou nom d'hôte. Puis les gardes **propres à ce dépôt** — celles que l'inspection a révélées, pas celles d'un voisin : protection contre la perte du dernier compte d'administration, authentification mutuelle, jetons d'enrôlement à usage unique, ce que le projet exige. **Ces gardes sont des tests, pas des intentions.** Le détail (portée, référence, pièges) est dans la skill `secrets`.

### Frontend — **seulement si le dépôt en a un**

N'invente pas de ligne frontend pour un dépôt qui n'en a pas : elle serait suivie. Si un front existe, la skill `typescript-frontend` est requise et gagne sa ligne de déclencheur ; `<FICHIER>` n'en dit rien d'autre que sa place dans la stack et ses commandes.

### Commandes essentielles / Layout

À refléter **du dépôt réel**, et à copier tel quel depuis lui. Six fonctions doivent être couvertes : installer les dépendances, lancer en local, jouer les tests, vérifier le style, vérifier les types, déployer. Les commandes exactes viennent de la skill de la technologie **et** des scripts du dépôt — jamais de la mémoire. **N'invente ni port ni chemin non vérifié** : une commande fausse dans ce fichier est pire qu'absente, l'agent la lancera.

Le **layout** se réduit aux répertoires de premier niveau et à ce qui va où (principe 5) — quelques lignes, pas l'arbre complet : l'agent sait lister un répertoire.

La livraison n'est **pas** un bloc à adapter : branche, push obligatoire, interdiction de merger vers `main` sans demande, définition de « terminé » et synthèse de livraison sont des **invariants** de l'étape 2.

### Vérification avant validation (checklist)

Sept points, dont un **variable** : (1) le style, les types et la construction passent ; (2) le cas nominal est testé ; (3) les imports ajoutés existent réellement ; (4) aucune régression sur les fichiers touchés ; (5) **l'item propre au dépôt** — celui-ci vient de la part de checklist de la skill de chaque technologie détectée ; (6) aucun secret dans le diff, relu sous cet angle ; (7) **les tests passent, là où ils sont le plus révélateurs** — sur une machine de test dès qu'elle peut révéler davantage que le local ; c'est ce qui rend la tâche terminée.

Comme les skills ne sont pas chargées d'office, **c'est la checklist qui déclenche la lecture de leur part** : l'item (5) nomme les skills à charger, il ne dit pas « voir les skills ».

### Outils de l'agent

Liste ce dont l'agent dispose **par fonction, avec son déclencheur** — la fonction est l'invariant, l'outil qui la rend n'est qu'une implémentation. Cinq fonctions comptent :

| Fonction | Déclencheur | Chez Claude Code | Ailleurs |
|---|---|---|---|
| Doc à jour d'une bibliothèque | avant d'écrire du code qui l'utilise | Context7 | doc officielle, `--help`, sources du paquet |
| Contrat réel d'une CLI | avant tout appel à une CLI externe | `--help` first | identique — aucune alternative, c'est le binaire installé qui fait foi |
| Navigation sémantique | avant un refactor, pour trouver les usages | Serena | index de l'IDE, `grep` structuré |
| Méthodes de travail | plan, exécution, débogage, TDD | *skills* Superpowers | à défaut, écrire la méthode dans le fichier d'instructions lui-même |
| Revue et commit | >3 fichiers ou >100 lignes | `/review`, `/commit` | revue manuelle et commit à la main, au même format |

**Ne jamais lister une fonction que l'agent cible n'a pas.** Mieux vaut écrire « pas d'équivalent ici, faire la revue à la main » qu'un nom d'outil qui n'existe pas : l'agent tentera de l'appeler, échouera, et improvisera.

## Étape 4 — Encarts « Divergence assumée »

Si une convention de **ce** repo **contredit** une règle d'un repo voisin, ajoute un encart explicite juste sous « Projet » ou dans la section concernée :

```text
### ⚠ Divergence assumée vs <repo-voisin>
**Ce projet <fait X>**, à l'inverse de la règle « <règle du voisin> » de <repo-voisin>, et c'est
**délibéré** : <justification en une phrase>. Ne pas importer la règle du projet voisin.
Justification complète : `01_ARCHITECTURE.md`.
```

Cas typique : un projet **utilise une base de données** là où son voisin s'en interdit une, et les deux ont raison chez eux. Règle générale : **ne jamais importer une convention d'un projet voisin sans vérifier qu'elle s'applique ici.**

Si le détail d'une divergence est long et ne sert qu'à un geste précis, l'encart reste dans `<FICHIER>` (au moins en synthèse) et le détail peut aller dans une **skill de projet** (étape 1 bis), avec sa ligne de déclencheur.

## Étape 5 — Garde-fous de génération

* **Zéro valeur inventée** : chaque flag, chemin, port, nom de module — et chaque slug de skill, chaque chemin de dépôt des skills — vient de l'inspection. Ce qui n'est pas vérifiable est marqué *« à confirmer »*, pas deviné.
* Fichier **en français**, UTF-8 sans BOM.
* Rester un **contrat lisible** (cible ~120 lignes, garde-fou ~150). Le détail exhaustif vit dans `specs/` et `docs/`, pas dans le fichier d'instructions — qui pointe vers eux ; le détail par technologie vit dans les skills.
* Le fichier d'instructions se committe et se pousse sur `dev` comme tout livrable ; **jamais de merge vers `main` sans demande explicite de l'humain**.
* **Tu ne publies ni ne partages aucune skill**, et tu ne modifies **aucun profil de skills** sans l'accord explicite de l'humain.
* **Le nécessaire, pas plus** : aucune section qui ne passe pas le critère (étape 6).

## Services publiés à l'annuaire — règle de génération

Quand le projet expose un ou plusieurs services, son fichier d'instructions DOIT faire charger la skill `portal-exposed-service` (« Déclarer un service exposé au portail ») — ligne de déclencheur matériel, par exemple « avant d'ajouter ou de modifier un service exposé, ou de toucher à sa déclaration dans le script de déploiement » — et le script de déploiement doit déclarer chaque service conformément au STANDARD « Instance de dev/test » §6. Lors d'une revalidation de conformité, l'agent de projet vérifie la section « Services publiés à l'annuaire » de chaque standard qu'il implémente.

## Étape 6 — Contrôle « nécessaire, pas plus »

Dernière passe, sur le fichier produit (ou migré, ou amendé). **Pour chaque section de `<FICHIER>`, justifie en une ligne qu'elle passe le critère** : elle doit s'appliquer avant toute action, ET aucun déclencheur matériel ne peut la faire charger au bon moment. Rends ce contrôle à l'humain, sous cette forme :

| Section | S'applique avant toute action ? | Un déclencheur matériel suffirait ? | Verdict |
|---|---|---|---|
| … | oui / non — pourquoi | oui (lequel) / non | reste · sort en skill `<slug>` · supprimée |

* Une section qui **ne s'applique pas avant toute action** et qu'un déclencheur matériel peut faire charger **sort en skill** (partagée ou de projet), avec sa ligne de table et, si elle porte un invariant, sa synthèse.
* Une section qui ne sert à **rien** — redite d'une skill, documentation du projet, règle d'une technologie absente — **est supprimée**.
* Une section **du socle** (colonne gauche de la « Répartition retenue ») reste, même si elle paraît longue : elle ne se discute pas ici, elle se discute dans le STANDARD.
* Les **synthèses** des blocs sortis passent par construction : elles sont l'invariant minimal de la règle.

Puis compte les lignes : cible ~120 ; au-delà de ~150, relis le tableau — une section a été mal jugée, ou le dépôt justifie l'écart et l'humain doit le savoir.

## Checklist finale avant de rendre le fichier d'instructions

* [ ] Nature du repo tranchée (code vs contrat de format).
* [ ] `<FICHIER>` porte **le nom et l'emplacement de l'agent cible** — à la racine du dépôt pour `CLAUDE.md` — et un seul `.git` couvre bien cette racine ; il est écrit par toi dans le dépôt, committé et poussé sur `dev`.
* [ ] **Le socle est écrit EN CLAIR dans `<FICHIER>`**, jamais délégué à un fichier inclus ni à une skill ; les blocs sortis n'y figurent que par leur **synthèse**, et `<FICHIER>` porte le bloc « Repli — skill absente ».
* [ ] **Chaque skill requise a sa ligne dans la table « Quand charger une skill »**, avec un déclencheur **matériel** (extension, commande, type de tâche) et le slug exact — plus le chemin de dépôt, vérifié dans le workspace, si l'agent ne charge pas les skills de lui-même ; aucune skill requise n'est absente de la table, et la table elle-même n'est pas renvoyée.
* [ ] Les skills retenues l'ont été sur un **critère matériel** lu dans leur description ; chacune est **présente dans le profil résolu du workspace**, ou son absence a été signalée à l'humain avec une proposition d'ajout (aucun profil modifié sans son accord).
* [ ] Toute technologie sans skill a été signalée (« une skill reste à créer ») ; aucune règle transposée d'un autre langage ; aucune convention de langage recopiée dans `<FICHIER>`.
* [ ] Les éventuelles **skills de projet** sont créées **en brouillon** (`<projet>-<sujet>`), ne contiennent aucune part du socle, et l'humain sait qu'il lui reste à les publier et à les affecter.
* [ ] La création du **workspace docflow** (et de son corpus ragflow `-docs`) a été **proposée** à l'utilisateur ; si acceptée, les deux existent.
* [ ] La construction s'est faite **par passes** (inspection → socle → skills → raccordement → contrôle) ; chaque passe a été relue au moment où elle a été écrite.
* [ ] Tous les blocs invariants du socle (Étape 2) présents, au mot près, dans l'ordre ; les synthèses des blocs sortis présentes pour ce qui s'applique au dépôt.
* [ ] **Contrôle « nécessaire, pas plus » rendu** : chaque section justifiée ou sortie ; `<FICHIER>` vise ~120 lignes et ne dépasse ~150 lignes (ou la limite réelle de l'agent cible) qu'avec une justification rendue à l'humain — jamais par relèvement du plafond.
* [ ] **Le bloc « Provenance » est renseigné** : date de génération, standards repris avec leur date de révision, **skills requises** (slugs, sans version).
* [ ] `<projet>`, `<slug-workspace>`, `<AGENT>` et `<FICHIER>` substitués partout.
* [ ] Aucune fonction d'outillage listée qui n'existe pas chez l'agent cible.
* [ ] Synthèse « Recherche » présente, avec `<slug-workspace>` substitué ; synthèse « Backlog » présente si le projet a un backlog.
* [ ] Bloc « Leçons de travail » présent, au mot près.
* [ ] Stack, décision « où vit l'état » et hors périmètre énoncés.
* [ ] Skills des technologies détectées requises ; aucune règle d'un langage absent du dépôt.
* [ ] Frontend mentionné **ssi** `frontend/` existe.
* [ ] Commandes / layout reflètent le repo réel (aucun port/chemin inventé).
* [ ] Blocs **« Branche de développement »** (push obligatoire, aucun merge vers `main` sans demande explicite) et **« Définition de terminé »** présents au mot près ; synthèse **« Livraison et machines de test »** présente ; présence de `dev-deploy.sh` vérifiée, son absence signalée.
* [ ] Si le repo participe au maillage d'agents : synthèse **« Tchat agents »** présente (inscription `agent_register`, marqueur `[TCHAT] nouveau message`, skill `agent-chat`) ; aucune mention résiduelle de l'ancienne spec-34 ; **page docflow « Périmètre — ce que fait `<projet>` »** créée dans le bloc `documentation`.
* [ ] Si le projet expose un service : la skill `portal-exposed-service` est requise et déclenchée.
* [ ] Encart « Divergence assumée » ajouté partout où une règle voisine est contredite.
* [ ] Aucune valeur non vérifiée présentée comme certaine (« à confirmer » sinon).
* [ ] Fichier en français, pointe vers `specs/` et `docs/` pour le détail.

## Checklist du mode `--update`

* [ ] La **provenance a été lue** avant toute écriture ; si elle est absente, l'utilisateur a été prévenu et a choisi entre génération complète et provenance datée d'aujourd'hui.
* [ ] Seuls les **standards révisés après la date de provenance** ont été ouverts ; aucune évolution de skill n'a été « reportée » dans `<FICHIER>`.
* [ ] **Rien n'a été réécrit hors du delta** — formulations, ordre des sections et ajustements du dépôt sont intacts.
* [ ] Les encarts « **Divergence assumée** » sont préservés.
* [ ] Toute **contradiction** entre un affinage et une décision du dépôt a été signalée, pas appliquée.
* [ ] La **ligne de provenance est à jour** (dont « Skills requises ») — sans quoi le prochain `--update` refera le même travail.
* [ ] La **liste de ce qui a été reporté** est rendue à l'utilisateur, point par point.

En **migration**, en plus :

* [ ] Chaque ligne de l'ancienne table « Quand charger un fragment » est remplacée par le slug de la skill correspondante, déclencheur conservé ; le bloc « Repli » est ajouté.
* [ ] Chaque bloc sorti présent en clair (Backlog, Recherche, Machines de test, Livraison, Tchat, Auto-amélioration) est remplacé par sa synthèse et sa ligne de table ; ses ajustements propres au dépôt n'ont pas été perdus.
* [ ] Chaque fragment supprimé était **couvert** par sa skill — comparé, pas supposé.
* [ ] Ce qui était propre au dépôt est passé en **skill de projet** en brouillon ; rien ne s'est perdu.
* [ ] Les fragments sans skill sont conservés avec leur ligne, et l'humain est alerté.
* [ ] Le profil résolu du workspace a été vérifié pour chaque skill requise.
* [ ] Le **contrôle « nécessaire, pas plus »** a été passé sur le fichier migré.
* [ ] La **liste de ce qui a été fait** est rendue à l'utilisateur.

---
Source : docflow `globals` — « STANDARD — Fichier d'instructions agent de projet » (6aec93ba), partie 2 de la révision 42, adaptée aux skills et au critère « nécessaire, pas plus » (cadrage du 2026-10-01). Blocs sortis : `backlog-workflow`, `rag-search`, `test-machine-deployment`, `agent-chat`, `self-improvement`.
