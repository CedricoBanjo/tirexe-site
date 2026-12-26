---
title: "Créer un menu déroulant dynamique dans Excel"
date: "2026-10-26"
updated: "2026-12-26"
slug: "creer-un-menu-deroulant-dynamique-dans-excel"
description: "Menu déroulant Excel qui s'allonge tout seul, listes en cascade sans macro, liste sans doublon et triée : trois méthodes pas à pas selon votre version."
service: "application-excel-sur-mesure"
---

# Créer un menu déroulant dynamique dans Excel

Pour qu'un menu déroulant s'allonge tout seul, placez les choix dans un tableau structuré, donnez un nom à la colonne, puis utilisez ce nom comme source de la liste. Trois minutes suffisent, sans macro et dans toutes les versions. Avec Excel 2021 et suivants, on peut aussi trier la liste et retirer les doublons par formule. Les listes qui dépendent l'une de l'autre sont possibles sans VBA.

## Méthode 1 : la liste qui s'allonge seule (toutes versions)

1. Dans une feuille « Listes », tapez un titre et les choix en dessous. Ctrl+L pour en faire un [tableau structuré](/blog/les-tableaux-structures-excel-pourquoi-les-utiliser-systematiquement), que vous nommez `tblSites`.
2. Formules > Définir un nom : `Lst_Sites`, qui fait référence à `=tblSites[Site]`.
3. Sélectionnez les cellules de saisie, puis Données > Validation des données > Autoriser : **Liste**. Source : `=Lst_Sites`.

Ajoutez un site sous le tableau : il apparaît aussitôt dans tous les menus.

L'étape 2 est nécessaire, car Excel refuse `=tblSites[Site]` directement dans la source. Une autre écriture évite le nom, `=INDIRECT("tblSites[Site]")`, mais elle casse en silence si le tableau est renommé.

## Méthode 2 : une liste triée et sans doublon

À partir d'Excel 2021, on construit la liste avec une formule. Dans une cellule libre de la feuille « Listes », par exemple F2 :

```
=TRIER(UNIQUE(FILTRE(tblClients[Ville];tblClients[Ville]<>"")))
```

Puis, comme source de validation :

```
=Listes!$F$2#
```

Le `#` désigne tout le résultat, quelle que soit sa longueur. La liste se construit à partir des données réelles : une ville saisie une fois dans la table des clients est proposée ensuite. Attention à l'effet inverse, une faute de frappe y entre aussi.

## Comment faire deux listes en cascade ?

On veut choisir une catégorie, puis ne voir que les produits de cette catégorie. La table `Listes` contient les catégories en colonne A et les produits en colonne B, **triée par catégorie**.

| | A | B |
|---|---|---|
| **1** | Catégorie | Produit |
| **2** | Pompe | P-100 |
| **3** | Pompe | P-200 |
| **4** | Vanne | V-10 |
| **5** | Vanne | V-20 |
| **6** | Vanne | V-30 |

La catégorie est choisie en A2 de la feuille de saisie. La source de la seconde liste, en B2, s'écrit :

```
=DECALER(Listes!$B$1;EQUIV(A2;Listes!$A:$A;0)-1;0;NB.SI(Listes!$A:$A;A2);1)
```

La formule trouve la première ligne de la catégorie, puis prend autant de lignes qu'elle en compte. Pour « Vanne », elle renvoie B4:B6. Elle fonctionne dans toutes les versions et se recopie sur des centaines de lignes, chacune avec sa propre catégorie. DECALER est connue pour [ralentir les classeurs](/blog/la-fonction-decaler-excel-dynamiser-vos-plages-de-donnees), mais pas ici : dans une validation, elle n'est évaluée qu'à l'ouverture du menu ou à la saisie.

Deux points à surveiller :

- si la table n'est pas triée, la liste affiche des produits d'une autre catégorie ;
- si A2 est vide au moment où vous créez la règle, Excel affiche « La source est actuellement reconnue comme erronée ». Choisissez d'abord une catégorie, ou acceptez le message.

Pour un seul formulaire, avec une seule ligne de choix, FILTRE est plus lisible. En G2 de « Listes » : `=FILTRE(B2:B500;A2:A500=Saisie!$A$2;"")`, et la source devient `=Listes!$G$2#`.

## Vider le second choix quand le premier change

C'est le défaut de toutes les listes en cascade : on choisit « Vanne », puis « V-10 », puis on revient sur « Pompe ». La cellule garde V-10, qui n'est plus valable, et Excel ne dit rien.

Un petit code dans le module de la feuille de saisie règle le problème :

```vba
Option Explicit

' Efface le produit (colonne B) quand la catégorie (colonne A) change.
Private Sub Worksheet_Change(ByVal Target As Range)
    Dim zone As Range

    Set zone = Intersect(Target, Me.Range("A2:A500"))
    If zone Is Nothing Then Exit Sub

    On Error GoTo Fin
    Application.EnableEvents = False      ' ne pas se relancer soi-même
    zone.Offset(0, 1).ClearContents

Fin:
    Application.EnableEvents = True
End Sub
```

Si vous collez un tableau complet avec les deux colonnes déjà remplies, ce code effacera la seconde. Dans ce cas, préférez une mise en forme conditionnelle qui signale les couples incohérents :

```
=ET($B2<>"";NB.SI.ENS(Listes!$A:$A;$A2;Listes!$B:$B;$B2)=0)
```

## Faut-il construire la liste en VBA ?

Rarement. On voit souvent des macros qui assemblent les choix dans une chaîne, « Oui,Non,En cours », et l'écrivent dans la validation. Cette méthode a deux défauts : la chaîne est limitée à 255 caractères, et un choix qui contient une virgule est coupé en deux.

Si une macro doit produire la liste, faites-lui écrire les valeurs **dans une plage** de la feuille « Listes », puis pointez la validation vers cette plage. VBA reste utile quand la liste vient d'une base de données ou dépend de l'utilisateur.

## Retrouver un choix dans une longue liste

Dans Microsoft 365, les menus proposent la saisie semi-automatique : tapez quelques lettres, la liste se réduit. Dans les versions plus anciennes, au-delà de trente ou quarante choix, le menu devient pénible. Les solutions sont de couper la liste en deux niveaux, comme plus haut, ou de passer à un [formulaire](/blog/userform-excel-vba) avec un champ de recherche.

## Trois détails qui comptent

- **Alt+Bas** ouvre le menu sans la souris.
- **La flèche n'apparaît que sur la cellule active.** Coloriez les cellules à choix pour qu'on les repère.
- **Un collage efface le menu.** C'est la même faille que pour toute [validation des données](/blog/validation-des-donnees-excel-controler-les-saisies-utilisateurs) : prévoyez un contrôle.

## En résumé

Tableau structuré et nom défini pour la liste simple, FILTRE et UNIQUE pour la liste calculée, DECALER pour la cascade. VBA ne sert qu'à nettoyer derrière l'utilisateur. Quand les choix se multiplient, avec des règles entre eux, un [outil Excel sur mesure](/services/application-excel-sur-mesure) doté d'un vrai formulaire est plus agréable et plus sûr. Un développeur peut vous dire à quel moment ce passage devient intéressant.
