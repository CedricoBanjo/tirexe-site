---
title: "La fonction DECALER Excel : dynamiser vos plages de données"
date: "2026-07-20"
updated: "2026-12-26"
slug: "la-fonction-decaler-excel-dynamiser-vos-plages-de-donnees"
description: "Fonction DECALER dans Excel : plages dynamiques, moyenne des 12 derniers mois, graphique qui s'étend seul, et les alternatives plus rapides avec INDEX."
service: "automatisation-reporting-excel"
---

# La fonction DECALER Excel : dynamiser vos plages de données

DECALER renvoie une plage située à une certaine distance d'une cellule de départ, avec la taille que vous voulez. Elle sert surtout à créer des plages qui s'agrandissent avec les données ou qui glissent dans le temps. Son défaut : elle se recalcule sans arrêt. Dans la plupart des cas, un tableau structuré ou INDEX font aussi bien.

## Quelle est la syntaxe de DECALER ?

```
=DECALER(référence; lignes; colonnes; [hauteur]; [largeur])
```

- `référence` : la cellule de départ ;
- `lignes` et `colonnes` : de combien on se déplace, vers le bas et vers la droite (en négatif, vers le haut et vers la gauche) ;
- `hauteur` et `largeur` : la taille de la plage renvoyée.

`=DECALER(A1;2;1)` renvoie le contenu de B3 : deux lignes plus bas, une colonne plus à droite. Dès que la hauteur dépasse 1, on obtient une plage, à placer dans une autre fonction :

```
=SOMME(DECALER(A1;1;0;5;1))
```

Cette formule additionne A2:A6.

## Calculer sur les 12 derniers mois

C'est le meilleur usage de DECALER. La colonne A contient des mois, la colonne B des montants à partir de B2, sans trou, avec une nouvelle ligne chaque mois :

```
=MOYENNE(DECALER(B1;NB(B:B)-11;0;12;1))
```

`NB(B:B)` compte les montants. S'il y en a 30, la plage commence 19 lignes sous B1, donc en B20, et fait 12 lignes : elle s'arrête en B31, la dernière.

Avec moins de 12 montants, le départ remonte au-dessus de la feuille et la formule renvoie `#REF!`. On s'en protège ainsi :

```
=SI(NB(B:B)<12;"Moins de 12 mois";MOYENNE(DECALER(B1;NB(B:B)-11;0;12;1)))
```

Attention, NB compte tous les nombres de la colonne, y compris un total placé sous les données. Gardez la colonne libre, et préférez NB à NBVAL, qui compterait aussi un texte oublié plus bas.

## Comment faire un graphique qui s'étend tout seul ?

La solution la plus simple n'utilise pas DECALER : transformez les données en [tableau structuré](/blog/les-tableaux-structures-excel-pourquoi-les-utiliser-systematiquement) (Ctrl+L), puis créez le graphique. Chaque nouvelle ligne s'y ajoute seule.

DECALER devient utile si le graphique ne doit montrer qu'une partie des données, par exemple les 12 derniers mois :

1. Dans Formules > Gestionnaire de noms, créez `MoisGraph` : `=DECALER(Donnees!$A$1;NB(Donnees!$B:$B)-11;0;12;1)`.
2. Créez `ValeursGraph` : `=DECALER(Donnees!$B$1;NB(Donnees!$B:$B)-11;0;12;1)`.
3. Dans le graphique, « Sélectionner des données », modifiez la série et tapez `=Donnees!ValeursGraph` dans les valeurs, `=Donnees!MoisGraph` dans les étiquettes.

Le nom de la feuille ou du classeur devant le nom est obligatoire. Sans lui, Excel refuse la formule. Et DECALER ne peut pas être saisie directement dans la série : le passage par un nom est la seule voie.

## Pourquoi DECALER ralentit-elle le classeur ?

DECALER est une fonction **volatile** : Excel la recalcule à chaque saisie, dans n'importe quelle cellule, ainsi que toutes les formules qui en dépendent. Une dizaine passe inaperçue. Une formule DECALER recopiée sur des milliers de lignes rend la saisie pénible.

Elle est aussi difficile à contrôler : la plage lue n'apparaît nulle part. Pour la voir, tapez F5 et saisissez le nom de la plage (`ValeursGraph`) : Excel la sélectionne.

[INDIRECT](/blog/la-fonction-indirect-excel-utilisation-avancee-et-pieges) a les mêmes défauts.

## Par quoi remplacer DECALER ?

| Besoin | Remplacement non volatile |
|---|---|
| Plage qui suit les données | Tableau structuré : `tblVentes[Montant]` |
| De B2 à la dernière valeur | `=SOMME(B2:INDEX(B:B;NB(B:B)+1))` |
| Les 12 dernières valeurs | `=MOYENNE(INDEX(B:B;NB(B:B)-10):INDEX(B:B;NB(B:B)+1))` |
| Les 12 dernières lignes (Excel 2024, 365) | `=PRENDRE(tblVentes;-12)` |
| Une valeur à une position donnée | `=INDEX(B2:B500;n)` |

L'écriture `INDEX(…):INDEX(…)` surprend, mais elle est correcte : INDEX renvoie une vraie référence, qui peut servir de début ou de fin de plage. On la réutilise telle quelle dans un nom défini, et le graphique du paragraphe précédent fonctionne alors sans DECALER.

## Trois erreurs courantes

- **Une plage qui sort de la feuille** : `#REF!`. Vérifiez le nombre de lignes avec un NB à côté.
- **Des lignes vides au milieu des données** : NB en trouve moins qu'il n'y a de lignes, et la plage s'arrête trop tôt, sans erreur.
- **Une ligne insérée au-dessus de l'en-tête** : la cellule de départ suit, mais `NB(B:B)+1` suppose que les données commencent en ligne 2. Tout se décale.

Le tableau structuré ne connaît aucun de ces trois problèmes, ce qui explique qu'il soit le premier choix.

## En résumé

DECALER reste utile pour une fenêtre glissante, à petite dose. Pour tout le reste, un tableau structuré ou INDEX sont plus rapides et plus faciles à relire. Si votre tableau de bord met plusieurs secondes à réagir à chaque saisie, ces formules volatiles sont la première piste à vérifier avant une refonte du [reporting](/services/automatisation-reporting-excel), idéalement avec quelqu'un qui saura mesurer d'où vient la lenteur.
