---
title: "EQUIV et GRANDE.VALEUR : classer et extraire des données"
date: "2026-07-27"
updated: "2026-12-26"
slug: "equiv-et-grandevaleur-classer-et-extraire-des-donnees-excel"
description: "Faire un top 5 automatique dans Excel : GRANDE.VALEUR, EQUIV, gestion des ex aequo, classement avec critère, et la version courte avec TRIERPAR."
service: "automatisation-reporting-excel"
---

# EQUIV et GRANDE.VALEUR : classer et extraire des données

GRANDE.VALEUR renvoie la première, la deuxième ou la énième plus grande valeur d'une liste. EQUIV et INDEX retrouvent ensuite à qui elle appartient. On obtient un « top 5 » qui se met à jour seul. Il reste un piège, les ex aequo, que la version simple traite mal. Voici comment l'éviter, dans toutes les versions d'Excel.

## Le tableau d'exemple

| | A | B |
|---|---|---|
| **1** | Machine | Heures d'arrêt |
| **2** | Presse 1 | 12 |
| **3** | Four 2 | 34 |
| **4** | Tour 3 | 21 |
| **5** | Presse 4 | 34 |
| **6** | Robot 5 | 8 |

## GRANDE.VALEUR et PETITE.VALEUR

```
=GRANDE.VALEUR(B2:B6;1)
=GRANDE.VALEUR(B2:B6;3)
=PETITE.VALEUR(B2:B6;1)
```

Résultats : 34, 21 et 8. Remarquez que la **deuxième** plus grande valeur est aussi 34 : GRANDE.VALEUR ne saute pas les ex aequo.

Les cellules vides et les textes sont ignorés. Une seule cellule en erreur dans la plage suffit en revanche à mettre la formule en erreur. Si le rang demandé dépasse le nombre de valeurs, on obtient `#NOMBRE!`.

## Un top 5 simple

Mettez les rangs 1 à 5 en D2:D6, puis en E2 la valeur et en F2 la machine :

```
=GRANDE.VALEUR($B$2:$B$6;D2)
=INDEX($A$2:$A$6;EQUIV(E2;$B$2:$B$6;0))
```

En recopiant vers le bas, les rangs 1 et 2 affichent tous les deux « Four 2 ». EQUIV s'arrête à la première valeur trouvée : Presse 4 a disparu du classement, et rien ne le signale.

## Comment gérer les ex aequo ?

Il faut chercher la première ligne qui vaut 34 pour le premier, la deuxième ligne qui vaut 34 pour le second. AGREGAT (Excel 2010 et suivants) sait le faire, sans colonne supplémentaire. Toujours en F2 :

```
=INDEX($A$2:$A$6;AGREGAT(15;6;(LIGNE($B$2:$B$6)-LIGNE($B$2)+1)/($B$2:$B$6=E2);NB.SI($E$2:E2;E2)))
```

Lecture de la formule :

- `LIGNE($B$2:$B$6)-LIGNE($B$2)+1` numérote les lignes de 1 à 5 ;
- la division par `($B$2:$B$6=E2)` provoque une erreur sur toutes les lignes qui ne correspondent pas ;
- `AGREGAT(15;6;…)` prend la plus petite valeur en ignorant ces erreurs ;
- `NB.SI($E$2:E2;E2)` vaut 1 la première fois que 34 apparaît, 2 la deuxième fois.

Les rangs 1 et 2 affichent maintenant « Four 2 » puis « Presse 4 ».

## La version courte avec Excel 2024 et Microsoft 365

```
=PRENDRE(TRIERPAR(A2:B6;B2:B6;-1);5)
```

Une seule formule renvoie les noms et les valeurs, triés, ex aequo compris. Avec Excel 2021, qui n'a pas PRENDRE :

```
=INDEX(TRIERPAR(A2:B6;B2:B6;-1);SEQUENCE(5);{1.2})
```

`{1.2}` est l'écriture française d'une liste de deux colonnes.

Dans tous les cas, un top 5 fixe coupe un ex aequo en cinquième position. Si trois machines sont à égalité au cinquième rang, une seule apparaît. Pour les garder toutes :

```
=TRIER(FILTRE(A2:B6;B2:B6>=GRANDE.VALEUR(B2:B6;5));2;-1)
```

## Classer sans extraire : RANG

Pour afficher le rang de chaque machine à côté de sa ligne :

```
=EQUATION.RANG(B2;$B$2:$B$6)
```

Four 2 et Presse 4 sont tous les deux premiers, Tour 3 est troisième. Si vous préférez que Tour 3 soit deuxième (classement sans trou) :

```
=SOMMEPROD(($B$2:$B$6>B2)/NB.SI($B$2:$B$6;$B$2:$B$6))+1
```

Cette seconde formule devient lente au-delà de quelques milliers de lignes, car chaque cellule relit toute la liste.

## Un classement avec un critère

Pour les trois plus grandes valeurs d'un seul atelier, avec les ateliers en C2:C6 et le nom cherché en H1 :

```
=AGREGAT(14;6;$B$2:$B$6/($C$2:$C$6=$H$1);D2)
```

Le code 14 correspond à GRANDE.VALEUR. Avec Microsoft 365 et Excel 2021, `=GRANDE.VALEUR(FILTRE(B2:B6;C2:C6=H1);D2)` se lit mieux.

## Quand un tableau croisé suffit

Si les données ont plusieurs lignes par machine, il faut d'abord additionner. Un tableau croisé dynamique le fait, et propose un filtre « 10 premiers » réglable sur 5. Il gère les ex aequo en les affichant tous. Son défaut : il faut l'actualiser, à la main ou par macro.

Le classement par formules se justifie quand le résultat doit s'insérer dans une mise en page précise, ou rester à jour en permanence.

## En résumé

Un top 5 fait avec EQUIV seul est faux dès qu'il y a une égalité. AGREGAT corrige ce défaut partout, TRIERPAR le fait plus simplement dans les versions récentes. Testez toujours votre classement avec deux valeurs identiques avant de le diffuser. Et si ces classements alimentent un [reporting régulier](/services/automatisation-reporting-excel) construit à partir de plusieurs fichiers, faites fiabiliser l'ensemble plutôt que la seule formule du classement.
