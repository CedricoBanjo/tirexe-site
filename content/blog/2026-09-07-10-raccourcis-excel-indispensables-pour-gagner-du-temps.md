---
title: "10 raccourcis Excel indispensables pour gagner du temps"
date: "2026-09-07"
updated: "2026-12-26"
slug: "10-raccourcis-excel-indispensables-pour-gagner-du-temps"
description: "Les 10 raccourcis clavier Excel les plus utiles, avec les touches de la version française : Ctrl+B pour recopier vers le bas, Ctrl+L, F4, Ctrl+Maj+V."
service: "application-excel-sur-mesure"
---

# 10 raccourcis Excel indispensables pour gagner du temps

Voici les dix raccourcis qui évitent le plus de gestes à la souris, avec les touches d'un **Excel en français sous Windows**. C'est important : beaucoup de listes trouvées en ligne reprennent les touches anglaises, et certaines font autre chose chez nous. Ctrl+D, par exemple, recopie vers la droite, pas vers le bas.

## Le tableau récapitulatif

| Raccourci | Effet |
|---|---|
| Ctrl+Flèche | Aller au bord d'un bloc de données |
| Ctrl+Maj+Flèche | Sélectionner jusqu'au bord |
| Ctrl+B | Recopier vers le bas |
| Ctrl+D | Recopier vers la droite |
| Ctrl+L | Créer un tableau structuré |
| Ctrl+Maj+L | Afficher ou retirer les filtres |
| F4 | Fixer une référence avec des `$` |
| Ctrl+Maj+V | Coller les valeurs seules |
| Ctrl+E | Remplissage instantané |
| Alt+= | Somme automatique |

## 1 et 2. Se déplacer et sélectionner : Ctrl+Flèche, Ctrl+Maj+Flèche

Ctrl+Bas descend jusqu'à la dernière cellule remplie **avant un vide**. S'il y a un trou dans la colonne, le curseur s'y arrête. C'est une limite, mais aussi un test pratique : si le curseur ne va pas jusqu'au bout, il manque une valeur.

Avec Maj en plus, tout ce qui est parcouru est sélectionné. Pour revenir en haut de la feuille, Ctrl+Origine. Ctrl+Fin va à la dernière cellule utilisée : si elle est très loin de vos données, la feuille contient des mises en forme inutiles qui alourdissent le fichier.

## 3 et 4. Recopier : Ctrl+B et Ctrl+D

Sélectionnez la cellule qui contient la formule **et** les cellules à remplir en dessous, puis Ctrl+B, comme « bas ». Pour remplir vers la droite, Ctrl+D, comme « droite ».

Dans un Excel en anglais, ainsi que sur Mac, ce sont Ctrl+D et Ctrl+R. Si vous changez souvent de poste, vérifiez avant de recopier sur 10 000 lignes.

Autre méthode : sélectionnez toutes les cellules, tapez la formule, puis validez avec Ctrl+Entrée. Elle s'écrit partout d'un coup, sans copier la mise en forme.

## 5. Créer un tableau structuré : Ctrl+L

Placez-vous dans vos données et tapez Ctrl+L. La plage devient un [tableau structuré](/blog/les-tableaux-structures-excel-pourquoi-les-utiliser-systematiquement) : les filtres apparaissent, les formules se recopient seules sur les nouvelles lignes, et les graphiques branchés dessus suivent. C'est le raccourci de cette liste qui change le plus la qualité d'un fichier.

## 6. Filtrer : Ctrl+Maj+L

Une première frappe ajoute les filtres sur la ligne d'en-tête, une seconde les retire. Refaire Ctrl+Maj+L deux fois de suite est aussi la façon la plus rapide d'effacer tous les filtres actifs. Sur une cellule d'en-tête, Alt+Bas ouvre la liste du filtre.

## 7. Fixer une référence : F4

Pendant la saisie d'une formule, placez le curseur sur une référence et appuyez sur F4. Elle passe de `A1` à `$A$1`, puis `A$1`, puis `$A1`. En dehors d'une formule, F4 répète la dernière action : après avoir inséré une ligne ou colorié une cellule, sélectionnez la suivante et appuyez sur F4.

Sur certains ordinateurs portables, il faut appuyer sur Fn+F4.

## 8. Coller les valeurs : Ctrl+Maj+V

Ce raccourci colle le résultat sans la formule ni la mise en forme. Il est disponible dans Microsoft 365. Dans les versions plus anciennes, Ctrl+Alt+V ouvre le collage spécial, où la touche V choisit « Valeurs ».

Coller en valeurs évite deux problèmes fréquents : des formules qui pointent vers un autre classeur, et la mise en forme d'un export qui envahit votre fichier.

## 9. Remplissage instantané : Ctrl+E

Tapez à la main le résultat voulu pour la première ligne, par exemple le code postal extrait d'une adresse. Placez-vous dans la cellule juste en dessous et tapez Ctrl+E : Excel devine la règle et remplit la colonne. Relisez toujours le résultat, il se trompe sur les cas particuliers et ne se met pas à jour ensuite. Pour un résultat durable, utilisez les [fonctions texte](/blog/les-fonctions-texte-excel-gauche-droite-stxt-concatener).

## 10. Somme automatique : Alt+=

Placez-vous sous une colonne de nombres et tapez Alt+=. Excel propose la formule, Entrée la valide. Vérifiez la plage proposée : elle s'arrête au premier vide. Si la colonne est filtrée, Excel écrit `SOUS.TOTAL` à la place de SOMME, ce qui ne compte que les lignes visibles.

## Cinq autres à garder sous la main

| Raccourci | Effet |
|---|---|
| Ctrl+Pg suiv / Ctrl+Pg préc | Feuille suivante, feuille précédente |
| Alt+Entrée | Retour à la ligne dans une cellule |
| Ctrl+1 | Format de cellule |
| Ctrl+; | Date du jour, figée |
| F2 | Modifier la cellule et voir les références en couleur |

## Peut-on annuler une macro avec Ctrl+Z ?

Non. L'historique d'annulation d'Excel est vidé dès qu'une macro modifie le classeur. Ctrl+Z ne revient donc ni sur la macro, ni sur ce qui précède. Avant de lancer une macro sur un fichier important, enregistrez-le ou faites-en une copie.

## Et créer son propre raccourci ?

Une macro peut recevoir une combinaison de touches : Développeur > Macros > Options. Choisissez Ctrl+Maj+lettre plutôt que Ctrl+lettre, sinon vous remplacez un raccourci existant tant que le classeur est ouvert.

## En résumé

Apprenez-en deux par semaine, en commençant par Ctrl+L, Ctrl+B et F4. Mais si vous répétez la même suite de gestes tous les jours, même avec des raccourcis, le vrai gain est ailleurs : cette suite peut souvent devenir un bouton dans un [outil Excel sur mesure](/services/application-excel-sur-mesure), et un développeur peut vous dire en quelques questions si cela en vaut la peine.
