---
name: code-comments
description: "Exigences de commentaire indépendantes du langage : commenter le POURQUOI (raison, alternative écartée, conséquence), jamais le QUOI, et reporter en commentaire les décisions du ticket. À charger chaque fois que tu écris ou modifies du code, quel que soit le dépôt — en particulier en implémentant un ticket, une règle de sécurité, un écart de convention ou un repli volontaire."
---
# Commentaires de code — le POURQUOI, jamais le QUOI

S'applique toujours, dans tout dépôt. La syntaxe de commentaire change avec le langage, l'exigence non.

## Pourquoi c'est une règle

Une décision de conception vit à trois endroits qui ne vieillissent pas au même rythme : la **discussion** (perdue), le **ticket** (fermé, puis invisible), le **code** (relu, modifié, repris par quelqu'un d'autre — ou par un agent — des mois plus tard). Seul le code est sous les yeux de celui qui va défaire la décision. **Une règle dont la raison n'est lisible que dans le ticket sera annulée au premier refactor de bonne foi**, et personne ne fera rien de mal : le code aura eu l'air d'une maladresse.

C'est particulièrement vrai des lignes qui paraissent inefficaces ou redondantes alors qu'elles sont délibérées : un recalcul qui pourrait être mis en cache, une vérification qui semble faite deux fois, une absence de généricité. Ce sont exactement celles qu'on « simplifie ».

## Ce que tu commentes

Le code dit déjà ce qu'il fait. Un commentaire qui paraphrase la ligne suivante est du bruit : il se désynchronise au premier changement et apprend à ne plus lire les commentaires. Écris ce que le code ne peut pas porter :

- **La raison** d'un choix qui n'est pas le choix évident.
- **L'alternative écartée** et pourquoi elle l'a été.
- **La conséquence** de faire autrement — c'est ce qui arrête la main du prochain.

## Trois cas où le commentaire est OBLIGATOIRE

1. **Toute règle de sécurité, à son point d'application** : enforcement recalculé plutôt que lu d'un cache, point d'injection unique d'un secret, vérification fail-closed. Ce sont les lignes qui ressemblent le plus à de l'inefficacité.
2. **Tout écart assumé** par rapport à une convention, un standard maison, ou le comportement d'un autre module dont on s'inspire. Dis que c'est une divergence VOLONTAIRE et laquelle, sinon elle sera lue comme une erreur et « corrigée ».
3. **Tout repli volontaire** (valeur de secours, dégradation silencieuse, cas fail-safe). Un repli non commenté est indiscernable d'un bug.

## Ce que tu ne commentes pas

- **Ce que le nom dit déjà.** Si le commentaire est nécessaire pour comprendre CE que fait la fonction, corrige le nom.
- **Le contenu du ticket.** Deux ou trois lignes de raison, pas la recopie de la spécification : une duplication longue diverge comme toutes les duplications.
- **L'historique.** Qui a changé quoi et quand, c'est le rôle du gestionnaire de versions. Du code commenté « au cas où » se supprime, il est dans l'historique.

## Articulation avec le ticket

Une décision inscrite dans un ticket ne s'arrête pas au code qui l'applique : elle doit s'y **lire**.

- Le **ticket** porte la décision et sa justification complète, et exige explicitement son report en commentaire.
- Le **code** porte la version courte : la raison et l'alternative écartée.
- La **documentation** porte l'analyse longue, et le code y renvoie si le détour se justifie — jamais l'inverse : une doc ne sait pas quelles lignes elle protège.

**Critère de revue** : une décision listée dans le ticket qui n'apparaît nulle part en commentaire dans le diff n'est pas terminée. Ce n'est pas une préférence de style, c'est la condition pour que la décision survive à sa propre implémentation.

## Pièges connus

- **Le commentaire qui paraphrase entretient la méfiance.** Un dépôt où la moitié des commentaires redisent le code apprend à les survoler tous — y compris les trois qui protégeaient une règle de sécurité. La densité n'est pas la qualité.
- **Un commentaire faux est pire que pas de commentaire.** Modifier une ligne sans relire le commentaire au-dessus, c'est produire une affirmation fausse qui sera crue. Le commentaire fait partie du diff, relis-le comme le code.
- **Le commentaire au mauvais endroit ne protège rien.** En tête de fichier ou de fonction, il ne sera pas vu par qui modifie la ligne trente lignes plus bas. Pose-le **au point d'application**, collé à ce qu'il justifie.
- **« Le code doit être auto-documenté » ne s'applique qu'au QUOI.** Un nom bien choisi supprime le besoin d'expliquer ce que fait la fonction. Aucun nom, jamais, ne dit pourquoi on a écarté l'autre approche.
- **Une justification longue en commentaire diverge.** Passé quelques lignes, elle devient une seconde documentation à maintenir. Au-delà, renvoie vers la documentation par un lien stable.
- **Un agent qui génère du code produit spontanément des commentaires de paraphrase** : c'est la forme la plus fréquente dans les corpus. Surveille-toi : sans effort explicite vers le POURQUOI, c'est le QUOI que tu produiras.

## Avant de déclarer terminé

- [ ] Chaque décision du ticket apparaît en commentaire au point du code qui l'applique.
- [ ] Aucun commentaire ajouté qui paraphrase la ligne suivante.
- [ ] Toute règle de sécurité touchée porte sa raison à son point d'application.
- [ ] Tout écart assumé vis-à-vis d'une convention est signalé comme volontaire.
- [ ] Tout repli volontaire est commenté comme tel, pas laissé lisible comme un bug.
- [ ] Les commentaires des lignes modifiées ont été relus, pas seulement le code.
- [ ] Aucun code commenté laissé en place.

---
Source : docflow `globals` — « Fichier d'instructions — Commentaires de code (agnostique) » (3bd09c55), révision 1.
