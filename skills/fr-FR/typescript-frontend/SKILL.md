---
name: typescript-frontend
description: "Conventions du front TypeScript/React (strict, TanStack Query, i18n, Vitest) et ses pièges. À charger dès que le dépôt contient un `package.json` avec une application front (typiquement `frontend/`) et avant d'écrire, modifier, tester ou relire des fichiers `.ts` / `.tsx`."
---
# TypeScript / frontend — conventions et pièges

Cette skill ne concerne que les dépôts qui portent une application front. Elle s'ajoute aux autres : un dépôt Python + TypeScript charge aussi la skill `python`. La branche de travail, les machines de test, la livraison et la définition de « terminé » sont dans le fichier d'instructions du projet : ne les redéfinis pas ici.

## Conventions

- TypeScript strict : `strict: true`, `noUncheckedIndexedAccess: true`.
- Composants fonctionnels et hooks ; pas de classe.
- **Tout appel API passe par TanStack Query** — jamais `useEffect` + `fetch` : un effet qui appelle sans annuler laisse une réponse tardive écraser un état courant.
- i18n sur **tous** les libellés visibles — une chaîne en dur ne se traduit jamais après coup.
- Fichiers de 300 lignes maximum.
- Tests avec Vitest + React Testing Library ; `describe` / `it`, jamais `test`.

## Commandes essentielles

```bash
cd frontend && npm install
cd frontend && npm run dev
cd frontend && npx tsc --noEmit -p tsconfig.json
cd frontend && npx eslint src/
cd frontend && npx vitest run
```

## Pièges connus

- **N'invoque pas un formateur que le dépôt n'utilise pas.** `npx prettier --write` sur un dépôt sans configuration prettier télécharge l'outil et applique ses défauts — guillemets doubles, points-virgules — et reformate des fichiers entiers pour un ajout de trois lignes. Vérifie la présence d'une configuration avant ; sinon, tiens-t'en à l'`eslint` du dépôt.
- **Un état semé depuis les props ne se recopie pas dans un effet.** `useEffect(() => setX(props.x))` fait écraser une saisie en cours par une réponse tardive ; dérive la valeur au rendu.
- **Les tests qui montent un routeur ont besoin du chemin, pas seulement de l'élément.** Une route attrape-tout rend `useParams()` vide, et les tests échouent pour une raison sans rapport avec ce qu'ils vérifient.
- **Un jeu d'essai qui porte déjà la valeur attendue rend le test aveugle.** Si la doublure a un champ vide et que le test vérifie qu'il est vide, il restera vert même si le code le recopie. Éprouve le test en cassant le code.

## Avant de déclarer terminé

- [ ] `tsc --noEmit` et `eslint` passent.
- [ ] La suite Vitest passe en entier, pas seulement les fichiers touchés.
- [ ] Aucun libellé en dur : tout passe par i18n, dans **toutes** les langues du dépôt.
- [ ] Aucun appel API hors TanStack Query.
- [ ] Aucun reformatage massif hors périmètre dans le diff.

---
Source : docflow `globals` — « Fichier d'instructions — spécificités TypeScript / frontend » (20b15382), révision 1.
