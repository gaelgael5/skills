---
name: rag-search
description: "Mode d'emploi de la recherche documentaire par le RAG (primitives rag__* : list_workspaces, rag_search, search_files), ordre de repli vers les outils locaux, et règle « le RAG muet n'est pas une réponse ». À charger avant toute recherche d'information sur le projet, ses voisins ou ses contrats."
---
# Recherche — le RAG d'abord

Cette skill porte le mode d'emploi détaillé de la recherche documentaire. L'ordre de recherche lui-même (RAG d'abord, outils locaux ensuite) est rappelé dans le fichier d'instructions du projet, qui donne aussi `<slug-workspace>`. Pour un **contrat d'interface** (route, webhook, event, format d'échange), l'ordre propre est porté par la skill `interface-contracts`.

## Recherche — le RAG d'abord

**Toute recherche documentaire passe EN PRIORITÉ par le RAG**, via les primitives `rag__*`
de la gateway MCP. Le corpus y est déjà indexé et enrichi : c'est plus rapide et plus
complet qu'un `grep` sur un dépôt, et ça couvre la doc Docflow que le système de fichiers
ne contient pas.

Méthode (namespace `rag`) :

1. **`rag__list_workspaces`** — **à appeler en premier** : donne les slugs interrogeables
   et le scope de la clef. Corpus utiles : `<slug-workspace>-docs` (ce projet),
   `globals-docs` (savoir cross-projet), et un `<voisin>-docs` par projet voisin.
2. **`rag__rag_search(workspace, query, top_k, min_score, scope)`** — recherche
   **sémantique** : question en langue naturelle, concept, intention. C'est le point
   d'entrée par défaut. `min_score` 0.3 par défaut ; monter à 0.5–0.7 pour une question
   précise. `scope='enriched_only'` pour n'interroger que les résumés, listes de fonctions
   et graphes de dépendances.
3. **`rag__search_files(workspace, pattern, mode)`** — recherche **littérale** quand on
   cherche un identifiant exact (nom de fonction, constante, chaîne) : `mode='exact'` par
   défaut (tokens entiers, ne trouve pas les sous-chaînes), `'substring'` pour un fragment,
   `'regex'` en dernier recours (lent).

Ordre de repli, jamais l'inverse : RAG → si le corpus ne répond pas (sujet non indexé, code
modifié depuis l'indexation) → outils locaux (Grep/Glob/Read) ou sous-agent Explore. Le RAG
lit le contenu **indexé**, jamais les fichiers live : pour vérifier l'état courant d'un
fichier qu'on vient de modifier, lire le fichier.

Ce que tu apprends de neuf s'écrit en article de documentation — c'est ce qui alimente le
RAG pour les prochains agents.

**Le RAG muet n'est pas une réponse.** Le corpus ne couvre que ce qu'on y a écrit : une
route d'interface, un motif d'URL, un flag de CLI peuvent en être absents sans que rien ne
le signale — l'absence ressemble à une réponse vide, pas à une lacune. Le repli n'est donc
jamais « la documentation ne le dit pas », c'est **aller lire l'artefact réel** : le bundle
du front pour une route, `--help` pour un flag, l'API pour une forme de réponse, le fichier
lui-même pour son état courant.

Rendre un identifiant brut, un chemin approximatif ou un « je ne peux pas savoir » alors que
l'artefact est joignable, c'est renvoyer le travail à l'utilisateur. Chercher d'abord,
répondre ensuite — et si la recherche échoue vraiment, dire ce qui a été tenté.

---
Source : docflow `globals` — « STANDARD — Fichier d'instructions agent de projet » (6aec93ba), révision 42, bloc invariant « Recherche — le RAG d'abord » (partie 2, étape 2).
