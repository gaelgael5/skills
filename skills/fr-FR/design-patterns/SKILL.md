---
name: design-patterns
description: "Catalogue agnostique de patrons de conception (création, structure, comportement, organisation du système) avec, pour chacun, le problème, la solution, quand l'utiliser et surtout quand NE PAS l'utiliser. À charger uniquement devant un vrai besoin de conception — choisir comment créer des objets, découpler des composants, introduire une abstraction, une interface ou un bus d'événements — jamais par principe."
---
# Patrons de conception

## Avant tout

Ouvre cette skill **devant un besoin de conception**, jamais par principe. Un catalogue de patrons sous les yeux pousse à en appliquer — c'est le défaut le plus courant, et il coûte plus cher que le problème qu'il prétend résoudre.

- **Le patron le plus simple qui résout le problème.** Pas le plus élégant, pas le plus général.
- **Aucun patron s'il n'y a pas de problème.** Une fonction qui suffit doit rester une fonction. Une abstraction posée « au cas où » ne se retire jamais.
- La rubrique **« Quand ne PAS l'utiliser »** de chaque patron n'est pas une note de bas de page : c'est souvent la plus utile des deux.

## Transpose l'intention, pas la syntaxe

Les illustrations d'origine sont en Python ; elles montrent une **structure**, pas un langage. Le problème, la solution et les critères d'emploi valent quelle que soit la technologie. **Transpose dans la technologie du dépôt**, et transpose l'intention : recopier littéralement une classe abstraite Python dans un langage qui a des interfaces natives produit du code qui trahit ses idiomes — exactement ce que la règle « le code ajouté se fond dans l'existant » interdit.

- Ce qui se transpose : le découpage des responsabilités, le sens des dépendances, ce qui est stable et ce qui varie.
- Ce qui ne se transpose pas : les décorateurs, les classes de base, les noms de modules.

## Création d'objets

### Factory — créer un objet dont le type dépend de la configuration
- **Problème** : le type concret dépend d'un paramètre (config, type, chaîne) ; l'appelant ne doit pas connaître les classes concrètes.
- **Solution** : une fonction ou méthode qui retourne l'objet du bon type selon le paramètre (ex. `create_llm(provider)` qui rend le bon client selon la config du fournisseur).
- **Quand** : type décidé à l'exécution ; découpler création et utilisation ; ajouter un type ne doit pas modifier les appelants.
- **Pas quand** : tu sais toujours quel type tu crées → instancie directement ; un seul type existe → pas d'abstraction.

### Abstract Factory — créer des familles d'objets liés
- **Problème** : créer des familles d'objets liés (composants UI par thème, providers par type) sans coupler l'appelant aux classes concrètes ; changer de famille imposerait de modifier chaque point d'instanciation.
- **Solution** : une interface factory qui produit tous les objets d'une famille (ex. `ChannelFactory` → sender + receiver Discord ou Email). Changer de famille = changer de factory.
- **Quand** : plusieurs familles d'objets interdépendants ; l'appelant ne doit pas dépendre des classes concrètes ; basculer de famille à chaud ; les objets d'une famille doivent être cohérents entre eux.
- **Pas quand** : une seule famille qui n'évoluera pas ; objets sans lien logique ; la factory devient plus complexe que le problème.

### Builder — construire un objet complexe étape par étape
- **Problème** : beaucoup de paramètres optionnels → constructeurs illisibles ou objets partiellement initialisés ; l'ordre de construction peut compter.
- **Solution** : méthodes chaînées pour configurer chaque aspect, puis `build()` qui produit l'objet final **validé**.
- **Quand** : nombreux paramètres optionnels ou combinaisons complexes ; ordre de construction significatif ; valider la cohérence à la construction ; plusieurs représentations du même processus.
- **Pas quand** : objet simple (quelques champs obligatoires) ; un modèle validé (type Pydantic avec validateurs) couvre déjà le besoin.

### Singleton — une seule instance partagée dans le processus
- **Problème** : une seule instance d'un objet dans tout le processus (connexion DB, bus d'événements, gestionnaire de callbacks).
- **Solution** : la forme la plus simple du langage. En Python, une variable de module (ou une fonction mise en cache), pas de classe spéciale.
- **Quand** : une seule instance doit exister (connexion, pool, bus) ; objet coûteux et réutilisable ; accès global nécessaire.
- **Pas quand** : tu peux passer l'objet en paramètre → injection de dépendance ; l'état mutable cause des bugs en concurrence → pool ou contexte par requête ; en tests, les singletons rendent les tests interdépendants → préfère l'injection.

### Prototype — créer un objet en copiant un modèle
- **Problème** : créer depuis zéro est coûteux ou complexe alors qu'un objet similaire existe ; dupliquer chaque champ à la main est fragile.
- **Solution** : cloner le prototype (copie **profonde**) puis ne modifier que les champs qui diffèrent (`clone(**overrides)`).
- **Quand** : variantes d'un objet de référence ; initialisation coûteuse (prompts, connexions) ; un registre définit des modèles à instancier ; éviter une hiérarchie de classes par variante.
- **Pas quand** : objets simples à construire ; une copie superficielle suffit ; prototype mutable partagé entre threads sans protection.

## Organisation des objets

### Proxy — un intermédiaire qui contrôle l'accès
- **Problème** : contrôler l'accès à un objet — journalisation, cache, sécurité, ou redirection vers un autre système (ex. un conteneur Docker).
- **Solution** : un objet de **même interface** que l'objet réel, qui délègue en ajoutant sa logique.
- **Quand** : objet distant (conteneur, API externe) ; cache devant un objet coûteux ; contrôle de droits avant délégation ; journalisation transparente des appels.
- **Pas quand** : accès direct sans contrainte → appel direct ; le proxy n'ajoute aucune valeur.

### Adapter — faire collaborer des interfaces incompatibles
- **Problème** : deux composants aux interfaces incompatibles ; modifier l'un ou l'autre casserait d'autres dépendances.
- **Solution** : un adaptateur enveloppe l'interface existante et la traduit vers l'interface attendue ; l'appelant ignore qu'il y a un adaptateur (ex. serveur MCP stdio exposé comme outil standard).
- **Quand** : composant externe dont tu ne contrôles pas l'interface ; unifier plusieurs implémentations sous une interface commune ; isoler le métier des changements d'API d'une bibliothèque ; migration progressive d'une ancienne API.
- **Pas quand** : tu contrôles les deux interfaces et peux les harmoniser ; l'adaptation est triviale (un simple appel).

### Facade — une interface simplifiée devant un système complexe
- **Problème** : un sous-système expose de nombreuses classes et méthodes ; l'appelant doit connaître les détails internes → couplage fort et fragile.
- **Solution** : une façade qui orchestre les appels internes ; l'appelant ne parle qu'à elle (ex. un résolveur qui cache la structure des fichiers de configuration).
- **Quand** : API large dont la plupart des appelants n'utilisent qu'une partie ; découpler le métier de la structure du système de fichiers ; simplifier l'accès à une combinaison de services (DB + cache + fichiers) ; point d'entrée stable malgré les refactors internes.
- **Pas quand** : sous-système déjà simple (2-3 méthodes) ; les appelants ont besoin d'un contrôle fin sur les composants internes.

### Decorator — ajouter un comportement sans modifier l'objet
- **Problème** : ajouter des comportements transversaux (journalisation, retry, cache, auth) sans toucher au code source ; l'héritage crée des explosions combinatoires.
- **Solution** : envelopper la fonction/l'objet et agir avant/après l'appel ; les décorateurs sont composables et indépendants (ex. retry avec backoff exponentiel sur un appel LLM).
- **Quand** : retry, journalisation, métriques, cache, throttling ; comportement optionnel et composable ; fonction d'origine non modifiable (bibliothèque externe).
- **Pas quand** : comportement propre à une seule fonction → mets-le inline ; trop de décorateurs empilés (> 3-4) rendent le débogage difficile ; besoin d'un état mutable partagé → préfère une classe.

### Composite — traiter un arbre d'objets uniformément
- **Problème** : structure arborescente (workflow > phases > groupes > agents) où feuilles et conteneurs doivent être traités pareil ; sinon chaque niveau exige un traitement spécifique.
- **Solution** : une interface commune aux feuilles et aux composites ; un composite délègue récursivement à ses enfants.
- **Quand** : arbre naturel (phases/groupes, menus, fichiers) ; le client traite feuilles et conteneurs de la même façon ; propriétés agrégées récursivement (statut, coût, durée) ; profondeur variable.
- **Pas quand** : structure plate ; opérations fondamentalement différentes entre feuilles et conteneurs.

## Comportement et communication

### Strategy — implémentations interchangeables d'une même interface
- **Problème** : plusieurs façons de faire la même chose (envoyer via Discord, Email, Telegram) ; changer d'implémentation sans toucher l'appelant.
- **Solution** : une interface commune (classe abstraite, protocole, interface native) et des implémentations interchangeables.
- **Quand** : plusieurs algorithmes pour la même opération ; choix à la config ou à l'exécution ; ajouter une implémentation sans toucher aux existantes.
- **Pas quand** : une seule implémentation existe et existera ; les implémentations n'ont pas la même interface.

### Observer — notifier plusieurs composants d'un événement
- **Problème** : quand un événement survient (agent terminé, question posée, phase changée), plusieurs composants doivent réagir sans se connaître.
- **Solution** : un bus d'événements ; les émetteurs publient, les abonnés reçoivent.
- **Quand** : plusieurs réactions au même événement ; l'émetteur ne doit pas connaître les consommateurs ; ajouter des réactions sans modifier l'émetteur.
- **Pas quand** : un seul consommateur → appel direct ; l'ordre de traitement compte → chaîne explicite.

### Mediator — un composant central coordonne les interactions
- **Problème** : des composants (agents) doivent collaborer sans se connaître ; sinon chacun connaît tous les autres → couplage explosif.
- **Solution** : un composant central (l'orchestrateur) reçoit les demandes et les redirige vers le bon destinataire.
- **Quand** : beaucoup de composants qui interagissent ; interactions qui changent souvent ; centraliser la logique de coordination.
- **Pas quand** : deux composants → appel direct ; le médiateur devient un god object → découpe-le.

### Template Method — un squelette d'algorithme aux étapes adaptables
- **Problème** : plusieurs classes suivent le même algorithme global, certaines étapes varient ; éviter de dupliquer le squelette.
- **Solution** : le parent définit le squelette et l'ordre des étapes ; les sous-classes redéfinissent les étapes variables.
- **Quand** : squelette identique, seules certaines étapes varient ; garantir l'ordre d'exécution des étapes.
- **Pas quand** : algorithmes complètement différents ; une seule classe → pas d'héritage.

### Chain of Responsibility — passer une requête le long d'une chaîne
- **Problème** : une requête traverse plusieurs étapes séquentielles ; chaque étape traite ou passe à la suivante.
- **Solution** : une chaîne de handlers ; chacun traite ou délègue, et peut court-circuiter (ex. groupes d'une phase exécutés A → B → C, arrêt si un groupe est incomplet).
- **Quand** : traitement séquentiel avec étapes conditionnelles ; court-circuit possible (échec, validation) ; ordre important.
- **Pas quand** : étapes indépendantes → exécute-les en parallèle ; une seule étape → appel direct.

### Command — encapsuler une action comme un objet
- **Problème** : découpler l'émetteur de l'exécuteur ; les actions doivent être sérialisables, mises en file, rejouées ou annulées — impossible avec un appel direct.
- **Solution** : chaque action est un objet avec `execute()`, stockable en base, mis en file, exécuté de façon asynchrone (ex. tâches de dispatch persistées avec statut).
- **Quand** : actions asynchrones persistées ; file avec retry et statut (pending/running/completed/failed) ; historique pour audit ou rejeu ; découpler la décision de l'exécution.
- **Pas quand** : action instantanée sans persistance ; un simple appel suffit (pas de file, pas de retry) ; la sérialisation coûte plus que le bénéfice.

### State — changer de comportement selon l'état interne
- **Problème** : le comportement dépend de l'état ; les cascades de if/elif sur l'état sont fragiles (ajouter un état = modifier toutes les méthodes).
- **Solution** : une classe par état avec son comportement ; l'objet délègue à l'état courant et les transitions sont explicites.
- **Quand** : états bien définis avec transitions claires ; comportement très différent selon l'état ; cycles de vie (phases, groupes, livrables) ; transitions explicites et testables.
- **Pas quand** : deux états simples (actif/inactif) → un booléen suffit ; transitions triviales et comportement peu différent.

### Visitor — appliquer une opération à une structure sans la modifier
- **Problème** : appliquer des opérations variées (indexation RAG, export, validation) sur une structure sans modifier ses classes ; les y ajouter viole le principe ouvert/fermé.
- **Solution** : un visiteur externe parcourt la structure ; chaque élément l'accepte via `accept()` et appelle la méthode propre à son type.
- **Quand** : plusieurs opérations distinctes sur la même structure ; structure stable, opérations qui évoluent ; séparer parcours et logique métier ; opérations dépendant du type concret.
- **Pas quand** : la structure change souvent (ajouter un type = modifier tous les visiteurs) ; une seule opération → une boucle suffit ; pas de types distincts significatifs.

## Organisation du système

### Inversion of Control / Dependency Injection — dépendre d'abstractions
- **Problème** : un module instancie ses dépendances → intestable en isolation, couplage fort ; changer de dépendance (ex. provider LLM) impose de modifier le module.
- **Solution** : les dépendances sont injectées de l'extérieur (constructeur, paramètre, contexte) ; le module déclare ce dont il a besoin sans savoir d'où ça vient ; un point d'assemblage unique fait le câblage.
- **Quand** : tester en isolation (doublure du LLM, de la DB) ; implémentations interchangeables ; contexte d'exécution variable (équipe, fil, utilisateur) ; un point d'assemblage unique plutôt que des imports éparpillés.
- **Pas quand** : une seule dépendance stable (bibliothèque standard) ; l'injection ajoute de l'indirection sans bénéfice de testabilité ; scripts simples ou ponctuels.

### Repository — abstraire l'accès aux données
- **Problème** : SQL direct dans le code métier → couplage au schéma ; changer de schéma ou de source impose de modifier le métier partout.
- **Solution** : l'accès aux données derrière des fonctions ou classes dédiées et nommées (`db_get_phase()`…) ; le métier ignore si ça vient de PostgreSQL, d'un cache ou d'un fichier.
- **Quand** : centraliser et réutiliser les requêtes ; tester le métier sans base réelle ; changer de source sans impact métier ; nommer explicitement les opérations.
- **Pas quand** : requête unique utilisée à un seul endroit ; ORM complet déjà en place qui fournit cette abstraction.

### Event-Driven Architecture — architecture pilotée par les événements
- **Problème** : des composants doivent réagir aux changements d'état (agent terminé, phase complète, livrable validé) ; le couplage direct crée une toile de dépendances ingérable.
- **Solution** : les composants émettent sur un bus central ; les récepteurs s'abonnent aux types qui les intéressent ; l'émetteur ignore ses récepteurs.
- **Quand** : plusieurs réactions au même événement (DB + WebSocket + traçage) ; notification temps réel vers le frontend (ex. PG NOTIFY → WebSocket) ; découpler le moteur de workflow des canaux de notification ; audit et observabilité (chaque événement est un fait immuable).
- **Pas quand** : un seul récepteur → appel direct ; l'ordre d'exécution des handlers est critique (le bus ne le garantit pas) ; le débogage est prioritaire (l'asynchrone complique le traçage).

---
Source : docflow `globals` — « Fichier d'instructions — Patrons de conception (agnostique) » (01a4dba0), révision 3.
