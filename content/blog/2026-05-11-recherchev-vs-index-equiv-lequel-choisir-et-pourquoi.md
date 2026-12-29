---
title: "RECHERCHEV vs INDEX EQUIV : lequel choisir et pourquoi"
date: "2026-05-11"
updated: "2026-12-26"
slug: "recherchev-vs-index-equiv-lequel-choisir-et-pourquoi"
description: "RECHERCHEV ou INDEX EQUIV ? Le même exemple traité avec les deux, un tableau de comparaison, ce que dit Microsoft sur la vitesse et une règle de choix."
service: "application-excel-sur-mesure"
---

# RECHERCHEV vs INDEX EQUIV : lequel choisir et pourquoi

Choisissez RECHERCHEV pour une recherche simple vers la droite, dans un tableau dont les colonnes ne bougeront pas. Choisissez INDEX EQUIV dès que la valeur à renvoyer est à gauche, que des colonnes peuvent être ajoutées, ou que vous lisez plusieurs colonnes pour la même clé. Et si tous les postes ont Excel 2021 ou Microsoft 365, [RECHERCHEX](/blog/comment-utiliser-recherchex-la-nouvelle-formule-de-recherche-excel) remplace les deux.

## Le même besoin, avec les deux formules

| | A | B | C | D |
|---|---|---|---|---|
| **1** | Référence | Désignation | Famille | Prix |
| **2** | REF-101 | Vanne DN50 | Robinetterie | 84,50 |
| **3** | REF-102 | Joint torique 40 mm | Étanchéité | 2,30 |
| **4** | REF-103 | Capteur de pression | Instrumentation | 146,00 |
| **5** | REF-104 | Bride PN16 | Tuyauterie | 37,90 |

Pour trouver le prix de REF-103, les deux formules renvoient 146 :

```
=RECHERCHEV("REF-103";A2:D5;4;FAUX)
=INDEX(D2:D5;EQUIV("REF-103";A2:A5;0))
```

La différence est dans la façon de désigner la colonne du prix. RECHERCHEV compte : « la 4e colonne de la plage ». INDEX la montre : `D2:D5`.

## RECHERCHEV ou INDEX EQUIV : le tableau de comparaison

| Critère | RECHERCHEV | INDEX EQUIV |
|---|---|---|
| Recherche vers la gauche | Non | Oui |
| Colonne insérée dans la plage | Le numéro devient faux | La formule suit |
| Recherche ligne et colonne | Bricolage | Deux EQUIV suffisent |
| Lisibilité pour un débutant | Bonne | Moyenne |
| Oubli du dernier argument | Résultat faux possible | Résultat faux possible |
| Vitesse sur une seule colonne | Un peu meilleure | Équivalente |
| Vitesse sur plusieurs colonnes | Une recherche par colonne | Une seule recherche partagée |

## Les deux erreurs qui coûtent cher avec RECHERCHEV

**Le numéro de colonne écrit en dur.** Quelqu'un insère une colonne « Fournisseur » entre B et C. Le `4` désigne alors la famille, et non plus le prix. Excel n'affiche aucune erreur : la formule renvoie simplement autre chose. On peut l'éviter en calculant le numéro, avec `EQUIV("Prix";A1:D1;0)` à la place du 4. Mais à ce stade, autant passer à INDEX EQUIV.

**Le `FAUX` oublié.** Sans lui, RECHERCHEV fait une recherche approchée, qui suppose une première colonne triée. Sur des données dans le désordre, elle peut renvoyer le prix d'un autre article. EQUIV a le même défaut : sans le `0` final, elle cherche aussi en approché.

## INDEX EQUIV est-il plus rapide que RECHERCHEV ?

C'est une idée répandue, et elle est inexacte. [Microsoft indique](https://learn.microsoft.com/en-us/office/vba/excel/concepts/excel-performance/excel-tips-for-optimizing-performance-obstructions) que RECHERCHEV est même légèrement plus rapide, d'environ 5 %, sur une recherche isolée.

L'avantage d'INDEX EQUIV apparaît quand on lit plusieurs colonnes pour la même référence. On fait la recherche une seule fois, dans une colonne d'aide :

```
F2 : =EQUIV(E2;$A$2:$A$5;0)
G2 : =INDEX($B$2:$B$5;F2)
H2 : =INDEX($D$2:$D$5;F2)
```

Excel ne cherche qu'une fois la position, puis lit directement chaque colonne. Avec RECHERCHEV, il faudrait autant de recherches que de colonnes.

Depuis 2018, les versions Microsoft 365 gardent aussi en mémoire un index des plages déjà parcourues, ce qui réduit encore l'écart. Sur un fichier lent, la taille des plages et les fonctions volatiles comme [DECALER](/blog/la-fonction-decaler-excel-dynamiser-vos-plages-de-donnees) ou [INDIRECT](/blog/la-fonction-indirect-excel-utilisation-avancee-et-pieges) pèsent souvent plus que le choix entre ces deux formules.

## Faut-il convertir les RECHERCHEV existants ?

Pas par principe. Une RECHERCHEV qui fonctionne, avec son `FAUX`, dans un tableau stable, n'a pas besoin d'être touchée. Convertissez en priorité :

- celles dont le tableau source change de structure, comme un export de logiciel ;
- celles qui lisent dix colonnes pour la même clé, sur des milliers de lignes ;
- celles qui se trouvent dans un fichier dont dépendent des décisions.

Pour vérifier une conversion, gardez l'ancienne et la nouvelle formule côte à côte et comptez les écarts : `=SOMMEPROD(--(H2:H5000<>I2:I5000))` doit renvoyer 0.

## Comment gérer les valeurs introuvables ?

Une référence absente donne `#N/A` dans les deux cas. Préférez `SI.NON.DISP` à `SIERREUR` :

```
=SI.NON.DISP(INDEX(D2:D5;EQUIV(E2;A2:A5;0));"Référence inconnue")
```

`SIERREUR` masque toutes les erreurs, y compris une faute dans la formule ou une colonne supprimée. `SI.NON.DISP` ne traite que l'absence de résultat, et laisse voir le reste.

Si une référence visible à l'œil n'est pas trouvée, la cause est presque toujours un espace en trop, ou un nombre stocké en texte d'un côté et pas de l'autre.

## Quand aucune des deux ne suffit

Des milliers de recherches entre plusieurs classeurs signalent souvent que le fichier joue le rôle d'une base de données. À ce stade, fusionner les tables dans [Power Query](/blog/fusionner-des-tables-avec-power-query-guide-pas-a-pas) ou construire une [application Excel sur mesure](/services/application-excel-sur-mesure) règle le problème plus durablement qu'une formule mieux choisie.

## En résumé

RECHERCHEV pour le simple et le stable, INDEX EQUIV pour ce qui doit durer, RECHERCHEX quand toutes les versions le permettent. Pour aller plus loin, voyez les [recherches à deux critères et croisées avec INDEX EQUIV](/blog/index-et-equiv-la-combinaison-la-plus-flexible-dexcel). Et si un fichier entier repose sur ces formules sans que personne n'ose y toucher, mieux vaut le faire auditer avant de le modifier.
