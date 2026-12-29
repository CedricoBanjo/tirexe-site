---
title: "Les fonctions texte Excel : GAUCHE, DROITE, STXT, CONCATENER"
date: "2026-06-29"
updated: "2026-12-26"
slug: "les-fonctions-texte-excel-gauche-droite-stxt-concatener"
description: "Extraire, nettoyer et assembler du texte dans Excel : GAUCHE, DROITE, STXT, TROUVE, SUPPRESPACE, JOINDRE.TEXTE, avec les pièges des espaces invisibles."
service: "controle-donnees-excel-vba"
---

# Les fonctions texte Excel : GAUCHE, DROITE, STXT, CONCATENER

GAUCHE prend les premiers caractères d'une cellule, DROITE les derniers, STXT ceux du milieu, et `&` ou JOINDRE.TEXTE recollent le tout. Avec TROUVE pour repérer un séparateur et SUPPRESPACE pour nettoyer, elles suffisent à remettre d'aplomb la plupart des exports mal formatés.

## Extraire une partie d'un texte

Prenons la référence `PMP-450-2024-B` en A1 :

| Formule | Résultat |
|---|---|
| `=GAUCHE(A1;3)` | PMP |
| `=DROITE(A1;1)` | B |
| `=STXT(A1;5;3)` | 450 |
| `=NBCAR(A1)` | 14 |

STXT prend trois arguments : le texte, la position de départ, le nombre de caractères. La position commence à 1, pas à 0.

## Comment extraire quand la longueur varie ?

Compter les caractères à la main ne marche que si toutes les références ont le même format. Dès que la longueur change, il faut repérer le séparateur avec TROUVE :

```
=GAUCHE(A1;TROUVE("-";A1)-1)
```

Cette formule renvoie tout ce qui précède le premier tiret, que le code fasse deux ou six lettres.

Pour ce qui se trouve entre le premier et le deuxième tiret :

```
=STXT(A1;TROUVE("-";A1)+1;TROUVE("-";A1;TROUVE("-";A1)+1)-TROUVE("-";A1)-1)
```

Résultat : 450. TROUVE accepte un troisième argument, la position à partir de laquelle chercher, ce qui permet d'atteindre le deuxième tiret. TROUVE distingue les majuscules, CHERCHE ne les distingue pas. Si le séparateur est absent, les deux renvoient `#VALEUR!`.

**Avec Excel 2024 ou Microsoft 365**, c'est beaucoup plus simple :

```
=TEXTE.AVANT(A1;"-")
=TEXTE.APRES(A1;"-";-1)
=FRACTIONNER.TEXTE(A1;"-")
```

La première renvoie PMP, la deuxième B (le `-1` compte à partir de la fin), la troisième répartit les quatre morceaux dans quatre cellules.

## Pourquoi mon calcul échoue-t-il après une extraction ?

Parce que GAUCHE, DROITE et STXT renvoient toujours du texte, même quand on voit un nombre. `=STXT(A1;5;3)` donne le texte « 450 », que SOMME ignore et que RECHERCHEV ne trouvera pas dans une colonne de nombres.

```
=CNUM(STXT(A1;5;3))
```

CNUM convertit en vrai nombre. Pour un nombre écrit avec un point décimal dans un fichier américain, CNUM échoue sur un poste français. VALEURNOMBRE permet de préciser les séparateurs :

```
=VALEURNOMBRE("1,234.50";".";",")
```

À l'inverse, pour garder les zéros de tête d'un code, il faut du texte : `=TEXTE(B1;"00000")` transforme 123 en « 00123 ».

## Nettoyer : espaces, retours à la ligne, caractères invisibles

C'est la première cause de recherche qui échoue alors que les deux valeurs semblent identiques.

- `=SUPPRESPACE(A1)` retire les espaces au début et à la fin, et réduit les doubles espaces.
- `=EPURAGE(A1)` retire les caractères non imprimables, dont les retours à la ligne.
- L'**espace insécable**, fréquent dans les textes copiés depuis un site web ou un logiciel, résiste aux deux. Il faut le remplacer d'abord :

```
=SUPPRESPACE(SUBSTITUE(A1;CAR(160);" "))
```

Pour savoir ce qui se cache dans une cellule, comparez `=NBCAR(A1)` avec le nombre de caractères que vous voyez. Un caractère de trop trahit un espace invisible.

## Assembler des textes : & ou CONCATENER ?

Les deux font la même chose, `&` est plus court :

```
=B2&" "&MAJUSCULE(C2)
```

CONCATENER existe toujours pour les anciens fichiers, mais Microsoft recommande CONCAT depuis Excel 2019. Le vrai progrès est JOINDRE.TEXTE, disponible depuis Excel 2019, qui place un séparateur et saute les cellules vides :

```
=JOINDRE.TEXTE(", ";VRAI;A2:A20)
```

Une date assemblée à du texte devient un nombre comme 46082. Il faut lui donner un format : `="Livré le "&TEXTE(D2;"jj/mm/aaaa")`.

## Exemple complet : fabriquer une clé de rapprochement

Deux fichiers décrivent les mêmes pièces, l'un avec `pmp-450`, l'autre avec `PMP 450 `. Pour les rapprocher, on construit la même clé des deux côtés :

```
=MAJUSCULE(SUBSTITUE(SUBSTITUE(SUPPRESPACE(SUBSTITUE(A2;CAR(160);" "));"-";"");" ";""))
```

Les deux donnent `PMP450`. Une [recherche INDEX EQUIV](/blog/index-et-equiv-la-combinaison-la-plus-flexible-dexcel) sur cette clé fonctionne alors.

Vérifiez toujours qu'une clé simplifiée reste unique : si `A-11` et `A1-1` existent tous les deux, elles deviennent identiques. Un `NB.SI` sur la colonne des clés le montre tout de suite.

## Faut-il des formules, le remplissage instantané ou Power Query ?

- **Une seule fois, sur une petite liste** : le remplissage instantané (Ctrl+E). Tapez un exemple, Excel devine la suite. Relisez le résultat, il ne se met pas à jour ensuite.
- **Un fichier vivant** : les formules, qui suivent les modifications.
- **Le même export chaque semaine** : [Power Query](/blog/power-query-nettoyer-et-transformer-des-donnees-en-10-minutes), qui rejoue les étapes de nettoyage.

## En résumé

Repérer le séparateur plutôt que compter, convertir en nombre ce qui doit l'être, nettoyer avant de comparer : ces trois réflexes règlent la plupart des problèmes de texte. Quand les mêmes corrections reviennent chaque mois sur des données importantes, un [contrôle automatique des données](/services/controle-donnees-excel-vba) évite de compter sur l'attention de chacun, et c'est le bon moment pour en parler à un spécialiste.
