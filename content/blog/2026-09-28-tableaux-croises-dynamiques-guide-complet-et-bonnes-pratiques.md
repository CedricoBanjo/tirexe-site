---
title: "Tableaux croisés dynamiques en VBA : bonnes pratiques"
date: "2026-09-28"
updated: "2026-12-26"
slug: "tableaux-croises-dynamiques-guide-complet-et-bonnes-pratiques"
description: "Créer et actualiser un tableau croisé dynamique en VBA : code complet, source qui s'étend, anciens éléments fantômes, actualisation dans le bon ordre."
service: "automatisation-reporting-excel"
---

# Tableaux croisés dynamiques en VBA : bonnes pratiques

Dans la plupart des cas, il ne faut pas créer un tableau croisé par macro : on le met en forme une fois à la souris, et la macro se contente de l'actualiser. La création par code se justifie quand le classeur est généré à chaque fois, ou quand il faut produire le même tableau pour vingt services. Voici le code pour les deux situations, et les pièges qui font mentir un tableau croisé.

## Bien préparer la source

Un tableau croisé est aussi fiable que sa source. Quatre règles évitent la plupart des problèmes :

- une ligne par élément, un titre unique par colonne, aucune ligne vide ni total intermédiaire ;
- les données dans un [tableau structuré](/blog/les-tableaux-structures-excel-pourquoi-les-utiliser-systematiquement), pour que les nouvelles lignes soient prises en compte ;
- des montants qui sont de vrais nombres : une seule cellule en texte, et Excel propose « Nombre de » au lieu de « Somme de » ;
- de vraies dates, sinon le regroupement par mois est refusé.

## Actualiser un tableau croisé en VBA

```vba
Option Explicit

' Actualise tous les tableaux croisés du classeur, une fois par source.
Public Sub ActualiserTableauxCroises()
    Dim cache As PivotCache

    On Error GoTo Echec
    For Each cache In ThisWorkbook.PivotCaches
        cache.MissingItemsLimit = xlMissingItemsNone
        cache.Refresh
    Next cache

    MsgBox "Tableaux croisés à jour.", vbInformation
    Exit Sub

Echec:
    MsgBox "Actualisation impossible : " & Err.Description, vbExclamation
End Sub
```

Le « cache » est la copie des données que garde Excel. Plusieurs tableaux croisés peuvent partager le même : l'actualiser une fois les met tous à jour. C'est plus rapide que de parcourir les tableaux un par un.

`MissingItemsLimit` règle un défaut connu : un produit supprimé des données continue d'apparaître dans les listes de filtre. Avec `xlMissingItemsNone`, ces fantômes disparaissent à l'actualisation.

## Que faire si la source vient de Power Query ?

L'ordre compte. Si l'on actualise tout en même temps, le tableau croisé peut se mettre à jour **avant** que la requête ait fini, et afficher les chiffres précédents. On actualise d'abord la requête, sans arrière-plan, puis les tableaux croisés :

```vba
Option Explicit

Public Sub ActualiserDansLOrdre()
    ThisWorkbook.Worksheets("Donnees").ListObjects("tblVentes") _
        .QueryTable.Refresh BackgroundQuery:=False
    ActualiserTableauxCroises
End Sub
```

C'est le même principe que pour tout [reporting automatisé](/blog/comment-automatiser-un-reporting-mensuel-excel-en-vba) : les données, puis les calculs, puis la présentation.

## Créer un tableau croisé en VBA

Ce code crée le tableau s'il n'existe pas et l'actualise sinon. La mise en forme ajoutée à la main par l'utilisateur est ainsi conservée.

```vba
Option Explicit

Public Sub CreerOuActualiserSynthese()
    Dim feuille As Worksheet
    Dim tcd As PivotTable

    Set feuille = ThisWorkbook.Worksheets("Synthese")

    On Error Resume Next
    Set tcd = feuille.PivotTables("tcdVentes")
    On Error GoTo Echec

    If tcd Is Nothing Then
        CreerSynthese feuille.Range("A3")
    Else
        tcd.PivotCache.Refresh
    End If
    Exit Sub

Echec:
    MsgBox "Synthèse impossible : " & Err.Description, vbExclamation
End Sub

Private Sub CreerSynthese(ByVal cible As Range)
    Dim cache As PivotCache
    Dim tcd As PivotTable

    ' La source est le nom du tableau structuré, pas une adresse
    Set cache = ThisWorkbook.PivotCaches.Create( _
        SourceType:=xlDatabase, SourceData:="tblVentes")
    cache.MissingItemsLimit = xlMissingItemsNone

    Set tcd = cache.CreatePivotTable( _
        TableDestination:=cible, TableName:="tcdVentes")

    tcd.ManualUpdate = True
    tcd.PivotFields("Région").Orientation = xlRowField
    tcd.PivotFields("Trimestre").Orientation = xlColumnField
    tcd.AddDataField(tcd.PivotFields("Montant"), _
                     "Total des ventes", xlSum).NumberFormat = "#,##0"
    tcd.ManualUpdate = False
    tcd.RowAxisLayout xlTabularRow
End Sub
```

Trois détails évitent des erreurs difficiles à comprendre :

- **la cible commence en A3**, ce qui laisse de la place au-dessus pour d'éventuels filtres de rapport ;
- **le nom affiché diffère du nom du champ.** « Montant » serait refusé, car il existe déjà. « Total des ventes » passe ;
- **`NumberFormat` s'écrit au format américain**, avec la virgule pour les milliers. Excel l'affiche ensuite selon le réglage du poste.

Si un champ n'existe pas dans la source, le code s'arrête avec un message. C'est préférable à un tableau croisé incomplet que personne ne remarque.

## Lire une valeur du tableau croisé

Ne pointez jamais une cellule du tableau croisé avec une référence comme `=C12` : le tableau change de forme à chaque actualisation. Utilisez LIREDONNEESTABCROISDYNAMIQUE, qui cherche la valeur par son nom :

```
=LIREDONNEESTABCROISDYNAMIQUE("Total des ventes";Synthese!$A$3;"Région";"PACA")
```

Elle renvoie `#REF!` si la combinaison n'est pas affichée. Si vous avez beaucoup de valeurs à reprendre dans une mise en page fixe, un [SOMME.SI.ENS](/blog/nbsi-et-sommesi-formules-de-comptage-et-somme-conditionnelle) sur la source est plus simple et ne dépend d'aucune actualisation.

## Pourquoi mon tableau croisé affiche-t-il des chiffres faux ?

- **Il n'a pas été actualisé.** C'est la première cause. Une option « Actualiser les données lors de l'ouverture du fichier » existe dans les options du tableau croisé. Une [actualisation automatique](https://support.microsoft.com/fr-fr/office/refresh-pivottable-data-6d24cece-a038-468a-8176-8b6568ca9be2) arrive peu à peu dans Microsoft 365, mais tous les postes ne l'ont pas encore.
- **Un filtre est resté actif.** Un filtre de rapport oublié suffit à fausser une présentation.
- **La source s'arrête trop tôt**, faute de tableau structuré.
- **Une moyenne de moyennes.** Un champ calculé travaille sur les **sommes**, pas ligne par ligne. Un prix moyen calculé ainsi peut être faux : ajoutez plutôt la colonne dans la source.

Affichez près du tableau la date d'actualisation et un contrôle : le total du tableau croisé moins le total de la source, qui doit donner 0.

## Un tableau croisé contient toutes les données

Envoyer un fichier avec un tableau croisé, c'est souvent envoyer le détail complet, même si la feuille source a été supprimée : un double-clic sur le total affiche les lignes. Pour transmettre une synthèse sans le détail, copiez-la en valeurs ou exportez-la en PDF.

## En résumé

Source en tableau structuré, actualisation dans le bon ordre, contrôle du total : un tableau croisé devient alors un outil fiable. La création par code est utile pour produire des séries de documents. Si vous devez enchaîner import, contrôles, tableaux croisés et diffusion chaque mois, un [reporting automatisé](/services/automatisation-reporting-excel) conçu avec un développeur évite de tout refaire à la main.
