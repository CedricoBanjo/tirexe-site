---
title: "Formules de dates Excel : DATEDIF, MOIS.DECALER et FIN.MOIS"
date: "2026-07-06"
updated: "2026-12-26"
slug: "formules-de-dates-excel-datedif-moisdecaler-finmois"
description: "Calculer un écart, une échéance ou une fin de mois dans Excel : DATEDIF, MOIS.DECALER, FIN.MOIS, jours ouvrés, et les pièges du 31 du mois."
service: "automatisation-reporting-excel"
---

# Formules de dates Excel : DATEDIF, MOIS.DECALER et FIN.MOIS

DATEDIF calcule un écart en années, mois ou jours. MOIS.DECALER avance ou recule une date d'un nombre de mois. FIN.MOIS donne le dernier jour d'un mois. Pour Excel, une date est un simple nombre de jours : si une de ces formules affiche 46082 au lieu d'une date, il suffit de changer le format de la cellule.

## DATEDIF : un écart en années, mois ou jours

```
=DATEDIF(date_début; date_fin; unité)
```

Avec une mise en service le 15/03/2022 en A2 et le 26/12/2026 en B2 :

| Formule | Résultat | Signification |
|---|---|---|
| `=DATEDIF(A2;B2;"y")` | 4 | Années complètes |
| `=DATEDIF(A2;B2;"m")` | 57 | Mois complets |
| `=DATEDIF(A2;B2;"ym")` | 9 | Mois restants après les années |
| `=B2-A2` | 1747 | Jours |

Pour afficher une ancienneté :

```
=DATEDIF(A2;AUJOURDHUI();"y")&" an(s) et "&DATEDIF(A2;AUJOURDHUI();"ym")&" mois"
```

DATEDIF n'apparaît pas dans la liste des fonctions d'Excel, il faut la taper. Trois points de vigilance :

- si la date de début est après la date de fin, elle renvoie `#NOMBRE!` ;
- elle compte des périodes **complètes** : du 31/01 au 28/02, elle trouve 0 mois ;
- [Microsoft déconseille l'unité `"md"`](https://support.microsoft.com/fr-fr/office/datedif-datedif-fonction-25dba1a4-2812-480b-84dd-8b32a451b35c) (jours restants), qui peut donner un résultat faux.

## Comment compter les mois d'un projet ?

Compter les mois touchés par un projet n'est pas la même chose que compter les mois complets. Un projet du 31/01 au 01/03 touche trois mois, alors que DATEDIF en trouve un seul. Pour répartir un budget ou construire un planning, utilisez :

```
=(ANNEE(B2)-ANNEE(A2))*12+MOIS(B2)-MOIS(A2)+1
```

Posez-vous la question avant de choisir : « combien de mois se sont écoulés » ou « combien de mois sont concernés » ?

## MOIS.DECALER : calculer une échéance

```
=MOIS.DECALER(A2;6)
```

La formule renvoie la date six mois plus tard. Un nombre négatif recule. Si le jour n'existe pas dans le mois d'arrivée, Excel prend le dernier jour : 31/08 plus six mois donne 28/02.

C'est la source d'une erreur discrète dans les échéanciers. Si chaque ligne part de la précédente, le 31 est perdu pour de bon : 31/01, 28/02, puis 28/03, 28/04. Partez toujours de la date d'origine, avec la première échéance en ligne 2 :

```
=MOIS.DECALER($A$2;LIGNE()-2)
```

On obtient alors 31/01, 28/02, 31/03, 30/04.

## FIN.MOIS : premier et dernier jour du mois

| Besoin | Formule |
|---|---|
| Dernier jour du mois en cours | `=FIN.MOIS(A2;0)` |
| Premier jour du mois en cours | `=FIN.MOIS(A2;-1)+1` |
| Premier jour du mois suivant | `=FIN.MOIS(A2;0)+1` |
| Nombre de jours du mois | `=JOUR(FIN.MOIS(A2;0))` |
| Échéance à 45 jours fin de mois | `=FIN.MOIS(A2+45;0)` |

Pour la dernière ligne, lisez bien vos conditions : « 45 jours fin de mois » se calcule soit en ajoutant 45 jours puis en allant à la fin du mois, comme ici, soit en allant d'abord à la fin du mois puis en ajoutant 45 jours (`=FIN.MOIS(A2;0)+45`). Les deux lectures existent.

## Et les jours ouvrés ?

NB.JOURS.OUVRES compte les jours travaillés entre deux dates, bornes comprises. SERIE.JOUR.OUVRE ajoute un nombre de jours ouvrés.

```
=NB.JOURS.OUVRES(A2;B2;tblFeries[Date])
=SERIE.JOUR.OUVRE(A2;10;tblFeries[Date])
```

Sans le troisième argument, les jours fériés sont comptés comme travaillés. Excel ne les connaît pas : il faut une liste, à compléter chaque année. Pour une semaine qui n'est pas du lundi au vendredi, il existe des versions `.INTL` des deux fonctions.

## Regrouper des dates par mois dans un tableau de bord

Évitez de regrouper sur `=TEXTE(A2;"mmmm")` : janvier 2025 et janvier 2026 seraient confondus, et le tri serait alphabétique. Ramenez plutôt chaque date au premier du mois, puis affichez-la au format `mmm aaaa` :

```
=FIN.MOIS(A2;-1)+1
```

Cette colonne sert ensuite de critère à [SOMME.SI.ENS](/blog/nbsi-et-sommesi-formules-de-comptage-et-somme-conditionnelle) ou de ligne à un tableau croisé.

## Pourquoi ma date n'est-elle pas reconnue ?

Une date importée arrive souvent sous forme de texte. Deux signes : elle est alignée à gauche, et `=ESTNUM(A2)` renvoie FAUX. Pour la convertir, `=DATEVAL(A2)` suffit si le format correspond à celui du poste.

Le cas dangereux est le format américain. Le texte `03/04/2026` venu d'un logiciel anglais signifie 4 mars, mais un Excel français lit 3 avril, sans aucune erreur. Seules les dates dont le jour dépasse 12 restent en texte, ce qui donne une colonne à moitié convertie. Dans ce cas, reconstruisez la date vous-même :

```
=DATE(DROITE(A2;4);GAUCHE(A2;2);STXT(A2;4;2))
```

ou précisez le format d'origine à l'import, comme expliqué dans [importer plusieurs fichiers CSV](/blog/automatiser-limport-de-fichiers-csv-avec-power-query).

## Limiter AUJOURDHUI() à une seule cellule

`AUJOURDHUI()` se recalcule en permanence. Dans un reporting, elle pose un autre problème : le fichier de janvier, rouvert en mars, n'affiche plus les mêmes retards. Mettez la date d'arrêté dans une cellule, faites-y référence partout, et figez-la quand le mois est clos.

## En résumé

Partir de la date d'origine, savoir si l'on compte des mois écoulés ou des mois concernés, et contrôler le format des dates importées : ce sont les trois points qui font la différence. Quand des échéances ou un [reporting mensuel](/services/automatisation-reporting-excel) reposent sur ces calculs, faites relire la logique une fois par un spécialiste : une erreur de date passe longtemps inaperçue.
