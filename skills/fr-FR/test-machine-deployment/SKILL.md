---
name: test-machine-deployment
description: "Machines de test (accès, services, ressources attribuées), procédure de livraison incontournable (push sur dev, dev-deploy.sh, journaux réels, aucune retouche manuelle), et ce que doit faire un script de déploiement (ordre des étapes, gardes, purge disque, deploy key) avec les pannes réelles qui justifient chaque garde. À charger avant de déployer ou de livrer sur une machine de test, avant d'y exécuter un test ou un diagnostic, quand une ressource t'est attribuée ou reprise, quand tu écris, corriges ou relances un script de déploiement (`dev-deploy.sh` ou équivalent), quand un déploiement échoue ou paraît vert sans l'être, quand git refuse un clone/pull sur une machine de test, ou avant de diagnostiquer une machine derrière un alias SSH."
---
# Déploiement sur machine de test — script et pièges

Ces règles décrivent **comment te servir des machines de test, comment y livrer, et ce que le script de déploiement doit faire**, indépendamment du langage et de la pile ; si tu dois écrire un script, pars de la liste « Ce que le script fait ». La branche de travail et la définition de « terminé » sont dans le fichier d'instructions du projet, qui ne garde des machines de test et de la livraison qu'une synthèse : le texte de référence est ici.

Chaque garde vient d'une panne réelle (voir « Pièges connus »). Aucune n'est décorative : les omettre produit des déploiements qui **échouent en silence**, ce qui est pire qu'un échec bruyant. **Ne retire jamais une garde** sans avoir lu la panne qui l'a motivée : chacune paraît superflue tant qu'on ignore ce qu'elle a coûté.

## Machines de test et livraison

### Machines de test
Les machines de test sont **à ta disposition** pour exécuter les tests et valider que les
livrables sont conformes à la demande. Rien à demander pour t'en servir.

**Cherche où le test sera le plus révélateur — et privilégie la machine de test.** Avant de
valider un sujet, évalue l'endroit où un test a le plus de chances de révéler un défaut
réel : c'est le plus souvent la machine de test, où le livrable tourne dans sa configuration
réelle, avec ses journaux et ses métriques. Un test local qui passe ne dispense pas de la
validation sur une machine de test dès que celle-ci peut révéler davantage.

- **Accès** : alias SSH déclarés dans la configuration SSH — `test1`, `test2`, `test…`.
  Aucun identifiant à demander, aucune adresse à retenir : lire le fichier d'alias.
- **Docker** est installé en standard. Il sert à lancer les conteneurs à tester, et aussi à
  exécuter des tests unitaires, des tests ATDD ou tout autre type de test que tu juges
  nécessaire.
- **Services en standard** : un collecteur de logs et un collecteur de métriques
  (`alloy-collector`, `alloy-metrics`), qui centralisent journaux et métriques, et un
  `browserless-chromium` pour éprouver en mode web les services livrés sur la machine.

**Un alias qui répond ne prouve rien** : les alias sont recyclés. Avant tout déploiement ou
diagnostic, vérifier ce qu'il y a DERRIÈRE — nom d'hôte réel, stack attendue, conteneurs actifs.

**Consigne les ressources qui te sont attribuées.** Chaque machine de test — et plus
généralement chaque ressource mise à ta disposition — t'est notifiée ; tu l'enregistres
dans `ia_instructions/tests_and_ressources.md` (nom d'hôte, alias SSH, à quoi elle sert),
et tu l'y retires quand elle t'est reprise. Ce fichier est ta MÉMOIRE des ressources
disponibles, distincte des règles ci-dessus : les règles disent comment t'en servir, ce
fichier dit lesquelles tu as, ici et maintenant. Le tenir à jour à chaque notification est
ce qui te permet de retrouver une machine sans redemander.

### Livrer sur une machine de test — procédure incontournable
Livrer les images du projet sur une machine de test passe TOUJOURS par cette procédure,
jamais par une construction ou un `docker run` à la main :

1. **Pousser sur `dev`.** Le déploiement récupère le code depuis git : tant que le commit
   n'y est pas, la machine déploie l'état précédent.
2. **Se connecter** à la machine de test par son alias SSH.
3. **La première fois** : cloner la branche `dev`.
4. **Les fois suivantes** : lancer `dev-deploy.sh`, exclusivement.
5. **Lire les journaux réels** du service déployé, pas la sortie de la commande.

Le **service livré** n'est jamais simulé par un conteneur lancé à la main : il n'aurait ni le
même cycle de démarrage ni la même configuration. Les **outils de test** (runner, base
jetable, doublure, outil de mesure), eux, tournent librement dans Docker.

**Aucune retouche manuelle de la cible hors de cette procédure.** Un correctif d'infra ou de
provisionnement (permission à poser, service à initialiser, migration d'un annexe) ne se joue
JAMAIS en `docker exec`/`manage.py`/édition de fichier à la main : il se met DANS le script de
déploiement (ou un script qu'il appelle), de sorte qu'un simple `dev-deploy.sh` l'applique et
que la prochaine machine en hérite. Une commande one-off tapée sur l'hôte est perdue au
redéploiement suivant et introuvable pour le prochain agent.

### Compléments d'usage

- **Les alias sont recyclés pour de bon** : le même nom a désigné trois machines différentes en un mois. La vérification de ce qu'il y a derrière n'est pas une formalité.
- **Les machines de test sont éphémères** et liées à leur workspace ; elles peuvent disparaître à tout moment, y compris en plein build. Ne pose rien à la main que tu ne saurais rejouer (une stack installée à la main n'est pas connue du portail et part avec la machine), et traite une disparition comme normale, pas comme un incident.
- **Si un incident reste silencieux** dans les journaux réels du service livré, instrumente le code, redéploie, relis — ne devine pas. Les outils de test éprouvent la stack, ils ne s'y substituent pas.

## Ce que le script fait, dans l'ordre

### 0. Survivre à la perte de la session

Le script **arrête la stack qu'il pilote**. Lancé depuis une session hébergée par cette même stack (terminal web, session dans un conteneur du projet), il se coupe la branche : la session meurt, le signal de raccrochage tue le script entre l'arrêt et le redémarrage, et la stack reste **à moitié debout**. Une connexion mobile qui tombe produit exactement le même résultat.

- **Ignore le signal de raccrochage** et **journalise tout dans un fichier** : le déploiement va au bout et reste diagnosticable même si le terminal disparaît.
- Prévois un drapeau pour désactiver ce filet en intégration continue ou en débogage pas à pas.

### 1. Vérifier les prérequis, et dire comment les installer

Privilèges, binaires requis, version de l'outillage de conteneurs. Un message d'erreur qui **contient la commande d'installation** évite un aller-retour ; un message qui dit seulement « introuvable » en impose un.

### 2. Se mettre à jour depuis le dépôt, puis se ré-exécuter

- Récupère la branche cible **avant** de déployer. Si la récupération a changé quoi que ce soit, **relance-toi dans la version fraîchement récupérée**. Sans cela, on déploie du code neuf avec un script, une configuration de conteneurs et un fichier de construction périmés — pannes incompréhensibles garanties.
- Conséquence à assumer et à documenter : **le réseau et l'accès au dépôt sont un prérequis**. Il n'existe pas de mode « déploie ce qui est déjà là ».

**Dépôt privé — bootstrap par clé de déploiement.** Un dépôt privé refuse l'accès anonyme : l'hôte de déploiement a besoin d'une **deploy key SSH en lecture seule**. Le passage d'un dépôt de public à privé casse net l'accès anonyme qui « marchait » : la récupération échoue soudain sur une authentification alors que rien n'a changé dans le code. Deux invariants :

- **Génère la clé SUR l'hôte**, jamais collée depuis ailleurs : la clé privée ne transite par aucun canal (chat, transcript, log), ne finit pas dans un historique, et ne peut pas être corrompue par un copier-coller (une clé privée recopiée à la main casse typiquement en `error in libcrypto`). L'outil de génération n'affiche **que la clé publique**.
- Offre un **mode bootstrap** (drapeau dédié) qui : génère la clé si absente, configure le client SSH pour l'utiliser sur l'hôte du dépôt, **affiche la clé publique en dernier**, puis **se met en pause** en demandant de l'enregistrer dans les *Deploy keys* du dépôt (lecture seule). À la reprise, le déploiement normal continue avec la nouvelle clé. Idempotent : relancé, il réaffiche la clé existante au lieu d'en régénérer une ; un drapeau `--force` sépare la régénération volontaire.

### 3. Initialiser l'état de façon idempotente

Dossiers, permissions, éléments cryptographiques de long terme. **Ré-exécuter ne doit jamais régénérer ce qui est durable** : une autorité de certification régénérée invalide tout ce qu'elle avait signé.

### 4. Compléter la configuration sans écraser l'existante

Génère les valeurs manquantes (identifiants, secrets de session) et **laisse intactes celles qui existent**. Un déploiement qui régénère un mot de passe à chaque passage casse ce qui s'y connectait.

### 5. Construire, arrêter, relancer

- Construis, puis arrête la stack **en retirant les conteneurs orphelins**, puis relance. Sans retrait des orphelins, un service renommé laisse son ancien conteneur tourner, et deux versions se disputent le même port.
- **Quand le projet livre une image, cette construction vaut validation de la construction** : c'est le seul endroit où l'on vérifie que l'image se bâtit vraiment. Une construction locale ne le prouve pas (cache de couches, fichiers présents mais **non versionnés**, dépendance déjà tirée) ; la machine de test part d'une copie fraîche du dépôt, ce qui manque s'y voit.
- **Ne saute jamais la construction** et ne réutilise pas une image bâtie ailleurs « pour gagner du temps » : tu déploierais autre chose que ce que le dépôt produit, et l'écart se découvrirait en production.
- Un échec de construction ici est un **défaut du dépôt**, à corriger avant tout le reste — pas un problème de machine. C'est le retour le plus utile du déploiement, car il arrive avant que quoi que ce soit ne tourne.

### 6. Détecter les conflits de ports APRÈS l'arrêt, jamais avant

Sonder un port avant d'avoir arrêté la stack fait détecter **son propre service** comme un conflit. Le repli s'applique alors à tort, se persiste dans la configuration, et l'exposition publique tombe dans le vide.

### 7. Attendre un conteneur réellement exécutable avant de migrer

Juste après le lancement, un conteneur peut encore démarrer ou redémarrer en boucle. Sans attente, la migration échoue, l'arrêt sur erreur avorte le déploiement **avant la migration**, et la stack reste servie avec un schéma en retard — **panne silencieuse**, car le contrôle de santé qui suit ne teste pas le schéma. Attends avec un plafond, et échoue explicitement en donnant la commande de diagnostic.

### 8. Vérifier que le schéma est à jour, pas seulement que la commande a réussi

Une migration peut **sortir en succès sans avoir atteint la dernière version** (typiquement si la base a été tamponnée à la main). Interroge la version courante et refuse de déclarer le déploiement bon si ce n'est pas la dernière.

### 9. Contrôle de santé final, avec plafond de temps

- Interroge le point de santé jusqu'à réponse, avec un délai maximal : sans plafond, un service qui ne démarre jamais fait attendre indéfiniment.
- **Vérifie que le contrôle vise le bon port** : un contrôle qui interroge un port que la configuration n'expose plus rend un faux négatif — ou pire, un faux positif s'il tombe sur un autre service.

### 10. Récupérer l'espace disque, au plus une fois par semaine

Chaque déploiement reconstruit les images : les couches précédentes sont détaggées mais restent décompressées sur le disque, et **rien ne les récupère**. Une machine qui déploie plusieurs fois par jour sature son disque en quelques semaines (signature : un volume de couches sans commune mesure avec celui des images servies), et une machine sans espace n'arrive plus à relancer la stack qu'elle vient d'arrêter — en plein déploiement.

Le script purge donc **le cache de construction et les images détaggées**, avec quatre bornes, toutes nécessaires :

- **Fréquence** : conditionne la purge à un témoin horodaté ; ne l'exécute que si la dernière remonte à plus d'une semaine. Témoin absent : purge, sans échouer.
- **Position** : après le contrôle de santé — une purge peut prendre plusieurs minutes et ne doit pas retarder la mise à disposition.
- **Portée** : cache de construction et images détaggées, rien d'autre. Jamais de purge globale (elle supprimerait les images de base et rallongerait tous les déploiements suivants). Jamais les volumes (ils portent des données de travail).
- **Code de retour** : un échec de purge ne fait **jamais** échouer le déploiement. Encapsule, et journalise l'espace récupéré — sans cette trace, on ne sait pas si la purge sert encore.

La purge traite le symptôme ; le remède durable est de **plafonner le cache côté démon de conteneurs** (ramasse-miettes borné, rotation des journaux), à poser dans l'image de machine de test. Les deux sont complémentaires : le plafond borne le cache en continu, la purge ramasse les images détaggées qu'aucun plafond ne couvre.

### 11. Isoler les modes destructifs

Réinitialisation de la base, suppression d'un compte : des drapeaux **explicites**, une confirmation, et un court-circuit du déploiement. Jamais un effet de bord d'un passage ordinaire.

## Pièges connus

- **Le script doit être idempotent.** On le relance après un échec partiel, souvent dans l'urgence ; s'il ne supporte pas d'être rejoué, il transforme un incident en panne.
- **Un journal de déploiement doit survivre au terminal.** Sans fichier, la seule trace d'un déploiement raté disparaît avec la fenêtre.
- **Les étapes numérotées dans les messages doivent correspondre à la réalité.** Un script qui annonce « 4/5 » alors qu'il en fait six laisse croire qu'il reste une étape quand il en reste deux.
- **Le script s'est coupé la branche.** Lancé depuis une session hébergée par la stack, il a été tué entre l'arrêt et le redémarrage : base et journaux seuls, application absente, migrations jamais jouées (→ étape 0).
- **Le port était pris… par nous-mêmes.** La sonde, lancée avant l'arrêt, a pris le reverse proxy du déploiement précédent pour un service tiers, persisté un port de repli, et le tunnel public pointait toujours sur l'ancien port : site dans le vide (→ étape 6).
- **Migrations non jouées, tout vert.** Conteneur encore en démarrage, migration en échec, déploiement avorté avant migration, contrôle de santé vert car il ne teste pas le schéma (→ étape 7).
- **Migration « réussie » sans arriver au bout**, sur une base tamponnée à la main (→ étape 8). Vérifie le **résultat**, pas le code de retour.
- **Une purge sans témoin horodaté finit par être retirée.** Purger à chaque passage ajoute des minutes ; quelqu'un la désactive « le temps de », et le disque se remplit de nouveau. La condition de fréquence rend la garde tenable.
- **Un dépôt passé en privé casse l'accès anonyme sans prévenir** : le déploiement échoue sur une authentification alors que rien n'a changé dans le code. Le mode bootstrap de deploy key rétablit l'accès sans coller de clé privée à la main.
- **Un dépôt public peut répondre « authentifie-toi » — à cause du transport.** Cause mesurée : `git 2.39.5` avec `libcurl 7.88.1` / `nghttp2 1.52.0` (pile Debian bookworm) échoue contre GitHub **en HTTP/2** : le `GET info/refs` passe en 200, le `POST git-upload-pack` qui suit **sur le même flux multiplexé** revient 401 avec `www-authenticate: Basic realm="GitHub"`, et git réclame un identifiant. Mesure sur machine de test, configuration git vide, même seconde : HTTP/2 → 6 échecs sur 6 ; HTTP/1.1 forcé → 10 succès sur 10. Le même clone réussit en `git 2.55` par la même adresse de sortie.
  - La première conclusion, « quota anonyme dépassé », était **fausse** : un quota ne se contourne pas par `-c http.version=HTTP/1.1`. Elle a tenu parce que le défaut est **intermittent** (il dépend de la réutilisation de connexion) et que `curl` seul **ne reproduit pas** (il n'enchaîne pas les deux requêtes sur le même flux).
  - **Remède** : forcer HTTP/1.1 vers github.com **au niveau système**, pas dans un script (un contournement dans le script de déploiement ne couvre que lui ; les recettes de host clonent aussi). Sur les machines de test, c'est le rôle de `harden-git-http.sh` (dépôt *ressources*, étape A.10e du provisionnement, rejouable seul sur une VM en service), qui pose `/etc/git/http2-github.inc`.
  - La correction de fond (git récent) n'est pas praticable sur bookworm : `git` n'est pas dans `bookworm-backports`, et le tirer de trixie entraînerait la libc. Elle viendra avec le passage du template à Debian 13 (git 2.47).

## Leçons transverses

- **Le vert trompeur** : un contrôle qui ne teste pas ce qu'on croit ne prouve rien. Vérifie le **résultat**, jamais le code de retour.
- **L'auto-détection** : un outil qui agit sur son propre environnement doit tenir compte de sa propre présence.
- **L'identité de la cible** : vérifie sur quoi tu agis avant d'agir.
- **Le symptôme à causes multiples** : un même 401 se lit « dépôt privé », « quota anonyme » ou « transport défaillant ». Distingue un refus de **droits**, de **débit** et de **transport** ; ne déduis jamais une cause d'un symptôme qui en admet plusieurs. Mesure en ne changeant qu'**une variable à la fois**, **dix essais, pas deux** (sur un défaut intermittent, un essai concluant ne prouve rien), et ne valide pas une hypothèse réseau avec `curl` quand le client réel est git.

## Avant de déclarer terminé

- [ ] Le script se relance sans danger après un échec partiel.
- [ ] Il échoue **bruyamment** quand la migration n'a pas atteint la dernière version.
- [ ] Il n'écrase aucun secret ni aucun élément cryptographique existant.
- [ ] Les sondes de port se font après l'arrêt de la stack, pas avant.
- [ ] L'image est construite depuis la copie fraîche du dépôt, jamais réutilisée d'ailleurs.
- [ ] Le déploiement reste diagnosticable même si la session est tombée.
- [ ] La purge d'espace disque est bornée en fréquence, limitée au cache et aux images détaggées, et ne peut pas faire échouer le déploiement.
- [ ] Sur dépôt privé, un mode bootstrap génère la deploy key **sur l'hôte**, affiche la clé publique en dernier, et se met en pause pour l'enregistrer avant de tirer.
- [ ] La machine derrière l'alias SSH a été vérifiée avant d'y déployer ou d'y diagnostiquer.
- [ ] La livraison est passée par la procédure : push sur `dev`, puis `dev-deploy.sh` sur la machine, puis lecture des journaux réels.
- [ ] Aucune retouche manuelle de la cible : tout correctif d'infra est dans le script de déploiement.
- [ ] `ia_instructions/tests_and_ressources.md` est à jour des ressources attribuées ou reprises.

---
Source : docflow `globals` — « Fichier d'instructions — Script de déploiement sur machine de test (agnostique) » (b7c55859), révision 5.
Source : docflow `globals` — « Déploiement et machines de test — leçons d'incidents réels » (57f4967c), révision 3.
Source : docflow `globals` — « STANDARD — Fichier d'instructions agent de projet » (6aec93ba), révision 42, blocs invariants « Machines de test » et « Livrer sur une machine de test » (partie 2, étape 2).
