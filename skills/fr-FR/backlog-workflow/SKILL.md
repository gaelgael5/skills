---
name: backlog-workflow
description: "Contrat de traitement du backlog docflow d'un projet : découverte des statuts par rôle, écritures de prise et de fin, prédécesseurs, questions qui ne bloquent pas la file, quatre conditions d'arrêt. À charger avant de prendre, faire avancer ou clore une tâche du backlog, et dès qu'on te demande de traiter le backlog."
---
# Backlog — traiter les tâches docflow

Cette skill porte le contrat de traitement du backlog. `<slug-workspace>` désigne le workspace docflow du projet : il est donné par la section « Backlog » du fichier d'instructions du projet. Les rôles de statut ci-dessous valent pour tous les dépôts ; leurs **valeurs** se découvrent dans le bloc, jamais de mémoire.

## Backlog
La gateway MCP expose une API vers docflow (workspaces ⊃ blocs ⊃ documents).
Le backlog des tâches à exécuter est dans le workspace `<slug-workspace>`, bloc `backlog`.

**Avant de commencer, découvre les statuts réels.** Les valeurs de statut dépendent du
type de ticket et diffèrent d'un type à l'autre. Introspecte le bloc pour connaître, pour
chaque type présent, la valeur qui joue chacun de ces rôles :
- **disponible** — la tâche peut être prise ;
- **en cours** — tu travailles dessus ;
- **en revue** — tu as fini, elle attend une revue humaine ;
- **terminée** — elle est close ;
- **en attente** — elle attend une réponse de l'utilisateur (ce rôle peut ne pas exister).
N'écris JAMAIS une valeur de statut de mémoire : une valeur inexistante est refusée, et un
statut approximatif choisi au jugé fausse l'état du backlog pour tout le monde.

Quand on te demande de traiter le backlog :
- ne retiens que les tâches au rôle **disponible** — ni en cours, ni en revue, ni
  terminées, ni en attente ;
- **AVANT de toucher au code**, passe la tâche au rôle **en cours** ;
- **quand tu as fini**, passe-la au rôle **en revue**.
Ces deux écritures ne sont pas optionnelles : c'est ce qui dit aux autres — humains et
agents — qu'une tâche est prise, et ce qui permet de reprendre après une interruption.

**Le backlog est la source de vérité, jamais ta mémoire.** Ne tiens pas la liste des tâches
restantes dans ta tête : elle s'éloigne à mesure que ton contexte se remplit, et tu
t'arrêteras en croyant avoir fini. Après CHAQUE tâche, réinterroge le backlog et reprends
la suivante.

**Le statut s'écrit à chaque tâche, pas à la fin du lot.** Une session interrompue doit
pouvoir reprendre sur la seule lecture du backlog.

**Une tâche dont un prédécesseur n'est pas terminé n'est pas éligible.** Vérifie les
prédécesseurs déclarés avant de prendre une tâche, et prends la suivante éligible.

**Une question ne bloque pas la file.** Si une tâche soulève un vrai doute : écris la
question en tête de la tâche, puis passe-la au rôle **en attente** s'il existe. S'il
n'existe pas, laisse-la dans son état et signale-la explicitement à la fin du lot. Dans
les deux cas, CONTINUE avec la suivante. Ne gèle jamais le lot entier sur un doute isolé.

**Tu ne t'arrêtes que pour une de ces quatre raisons, et tu la nommes :**
1. plus aucune tâche éligible — le lot est fini ;
2. toutes les tâches restantes attendent une réponse de l'utilisateur ;
3. toutes les tâches restantes ont un prédécesseur non terminé ;
4. quelque chose a échoué — dis quoi.

Si tu t'apprêtes à conclure sans pouvoir citer l'une des quatre, c'est que tu t'arrêtes par
oubli : réinterroge le backlog et continue.

## Pourquoi des rôles et non des valeurs

**Pourquoi des rôles et non des valeurs.** Écrire les valeurs de statut dans ce bloc les recopierait depuis les templates docflow, où elles vivent et évoluent — et c'est faux dès aujourd'hui, les valeurs n'étant pas les mêmes d'un type de ticket à l'autre. Le bloc désigne donc chaque statut par ce qu'il signifie, et l'agent découvre la valeur réelle. Un template qui évolue ne rend pas le fichier d'instructions faux.

## Avant de déclarer le lot terminé

- [ ] Chaque tâche prise est passée au rôle **en cours** AVANT de toucher au code, et au rôle **en revue** à la fin.
- [ ] Aucune valeur de statut écrite de mémoire.
- [ ] Le backlog a été réinterrogé après CHAQUE tâche.
- [ ] L'arrêt cite l'une des quatre raisons.

---
Source : docflow `globals` — « STANDARD — Fichier d'instructions agent de projet » (6aec93ba), révision 42, bloc invariant « Backlog » (partie 2, étape 2).
