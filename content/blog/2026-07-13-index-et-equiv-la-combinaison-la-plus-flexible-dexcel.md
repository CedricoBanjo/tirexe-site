---
title: "INDEX et EQUIV : la combinaison la plus flexible d'Excel"
date: "2026-07-13"
updated: "2026-12-26"
slug: "index-et-equiv-la-combinaison-la-plus-flexible-dexcel"
description: "INDEX EQUIV pas à pas : recherche à gauche, tableau à double entrée, plusieurs critères, erreur #N/A. Des exemples à recopier, pour toutes les versions."
service: "application-excel-sur-mesure"
---

# INDEX et EQUIV : la combinaison la plus flexible d'Excel

EQUIV trouve à quelle ligne se trouve une valeur, INDEX renvoie le contenu de cette ligne dans la colonne de votre choix. Ensemble, elles cherchent dans n'importe quel sens, avec un ou plusieurs critères, et fonctionnent dans toutes les versions d'Excel. Voici le mode d'emploi, du cas simple au tableau à double entrée.

## Comment fonctionnent INDEX et EQUIV ?

| | A | B | C | D |
|---|---|---|---|---|
| **1** | Référence | Désignation | Dépôt | Stock |
| **2** | P-100 | Pompe | Lyon | 12 |
| **3** | P-200 | Vanne | Lyon | 40 |
| **4** | P-100 | Pompe | Nantes | 7 |
| **5** | P-300 | Capteur | Nantes | 55 |

```
=EQUIV("P-200";A2:A5;0)
=INDEX(B2:B5;2)
```

La première formule renvoie 2 : P-200 est la deuxième valeur de la liste. La seconde renvoie la deuxième désignation, « Vanne ». On imbrique les deux :

```
=INDEX(B2:B5;EQUIV("P-200";A2:A5;0))
```

Deux règles suffisent pour ne pas se tromper :

- les deux plages commencent et finissent sur les **mêmes lignes**, sinon le résultat est décalé sans erreur ;
- le `0` final demande une correspondance exacte. Sans lui, EQUIV cherche une valeur approchée dans une liste supposée triée.

## Chercher vers la gauche

RECHERCHEV ne renvoie que des colonnes situées à droite. Ici, l'ordre n'a pas d'importance :

```
=INDEX(A2:A5;EQUIV("Capteur";B2:B5;0))
```

Résultat : P-300.

## Comment chercher dans un tableau à double entrée ?

INDEX accepte deux positions, la ligne puis la colonne. Avec des transporteurs en A2:A5, des zones en B1:E1 et les délais dans B2:E5 :

```
=INDEX(B2:E5;EQUIV(H1;A2:A5;0);EQUIV(H2;B1:E1;0))
```

H1 contient le transporteur, H2 la zone. La formule renvoie le délai au croisement. C'est la solution la plus propre pour une grille de tarifs, une matrice de compétences ou un tableau de temps de cycle.

La même idée remplit un tableau entier quand les colonnes de la source ne sont pas dans le bon ordre : le second EQUIV cherche le titre de colonne au lieu de le compter.

## INDEX EQUIV avec plusieurs critères

Dans l'exemple, P-100 existe dans deux dépôts. Une recherche simple s'arrête à la première ligne et renvoie 12, sans signaler l'autre. Pour obtenir le stock de P-100 à Nantes :

```
=INDEX(D2:D5;EQUIV(1;(A2:A5="P-100")*(C2:C5="Nantes");0))
```

Résultat : 7. Chaque condition donne des 1 et des 0, leur produit ne vaut 1 que sur la bonne ligne, et EQUIV cherche ce 1. Avec Excel 2019 ou une version antérieure, validez avec Ctrl+Maj+Entrée.

L'autre solution, plus légère sur un gros fichier, est une colonne supplémentaire dans la source qui colle les deux critères : `=A2&"|"&C2`. On cherche ensuite `"P-100|Nantes"` normalement. Le séparateur `|` évite de confondre « AB » + « C » avec « A » + « BC ».

Si le résultat attendu est un nombre et que la combinaison est unique, [SOMME.SI.ENS](/blog/nbsi-et-sommesi-formules-de-comptage-et-somme-conditionnelle) donne la même réponse plus simplement.

## Pourquoi EQUIV renvoie-t-il #N/A alors que la valeur existe ?

Presque toujours pour une de ces raisons :

- **Un nombre d'un côté, du texte de l'autre.** 1024 et « 1024 » sont différents. Testez avec `=ESTNUM(A2)` sur les deux cellules.
- **Un espace invisible.** Comparez les longueurs avec `=NBCAR(A2)`. Le nettoyage est expliqué dans les [fonctions texte](/blog/les-fonctions-texte-excel-gauche-droite-stxt-concatener).
- **Un joker dans la valeur.** Pour EQUIV, `*`, `?` et `~` ont un sens particulier. Une référence comme « VIS*8 » trouvera autre chose. Il faut écrire `~*` pour chercher une vraie étoile.
- **Une date avec heure** d'un côté, sans heure de l'autre.

Ensuite seulement, on habille l'erreur. Préférez `SI.NON.DISP` à `SIERREUR`, qui masquerait aussi une vraie erreur de formule :

```
=SI.NON.DISP(INDEX(B2:B5;EQUIV(F2;A2:A5;0));"Référence inconnue")
```

## Accélérer un tableau qui répète la recherche

Si dix colonnes cherchent la même référence, Excel fait dix fois le même travail. Placez EQUIV une seule fois dans une colonne « Ligne », puis utilisez-la partout :

```
=INDEX(B$2:B$5;$E2)
```

Sur quelques dizaines de milliers de lignes, le gain est net. La comparaison de vitesse avec RECHERCHEV est détaillée dans [RECHERCHEV vs INDEX EQUIV](/blog/recherchev-vs-index-equiv-lequel-choisir-et-pourquoi).

## INDEX EQUIV avec un tableau structuré

Si vos données sont dans un [tableau structuré](/blog/les-tableaux-structures-excel-pourquoi-les-utiliser-systematiquement) nommé `tblStock`, la formule se lit toute seule et s'étend avec les données :

```
=INDEX(tblStock[Désignation];EQUIV(F2;tblStock[Référence];0))
```

C'est l'écriture à privilégier dans un fichier destiné à durer : plus de plages à vérifier, donc plus de décalage possible.

## Et RECHERCHEX ?

[RECHERCHEX](/blog/comment-utiliser-recherchex-la-nouvelle-formule-de-recherche-excel) couvre la recherche à gauche et le message « introuvable » en une seule fonction, mais n'existe qu'à partir d'Excel 2021. INDEX EQUIV garde deux avantages : la compatibilité et la possibilité de réutiliser la position trouvée.

## En résumé

INDEX et EQUIV demandent dix minutes d'apprentissage et règlent la quasi-totalité des recherches, y compris à deux critères ou à double entrée. Quand un classeur en contient des milliers, sur des données importées qu'il faut nettoyer avant chaque usage, il vaut mieux étudier une [application Excel sur mesure](/services/application-excel-sur-mesure) avec un développeur que d'ajouter une formule de plus.
