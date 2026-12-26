---
title: "Nommer ses plages Excel : bonnes pratiques et avantages"
date: "2026-09-21"
updated: "2026-12-26"
slug: "nommer-ses-plages-excel-bonnes-pratiques-et-avantages"
description: "Plages nommées Excel : créer un nom, les noms interdits comme TVA20, les plages dynamiques, l'usage en VBA et le nettoyage des noms en #REF!."
service: "application-excel-sur-mesure"
---

# Nommer ses plages Excel : bonnes pratiques et avantages

Nommer une cellule, c'est remplacer `Feuil2!$G$3` par `Taux_TVA`. La formule devient lisible, le nom suit la cellule quand on la déplace, et une macro qui l'utilise ne casse pas quand on insère une ligne. Les noms conviennent surtout aux paramètres. Pour des listes de données, un tableau structuré est plus adapté.

## Comment nommer une plage ?

Trois façons, de la plus rapide à la plus complète :

- sélectionnez la cellule, tapez le nom dans la **zone Nom**, à gauche de la barre de formule, puis Entrée ;
- pour une liste de paramètres avec le libellé à gauche et la valeur à droite, sélectionnez les deux colonnes puis Ctrl+Maj+F3 : tous les noms sont créés d'un coup ;
- Formules > **Gestionnaire de noms** pour créer, corriger, supprimer et ajouter un commentaire.

L'oubli classique avec la zone Nom : ne pas valider avec Entrée. Le nom n'est alors pas créé.

## Quels noms Excel refuse-t-il ?

Un nom commence par une lettre ou un `_`, ne contient pas d'espace, et ne doit pas ressembler à une adresse de cellule. Cette dernière règle surprend, parce que les feuilles vont jusqu'à la colonne XFD :

| Nom | Accepté ? | Pourquoi |
|---|---|---|
| `Taux_TVA` | Oui | |
| `TVA20` | Non | C'est la cellule de la colonne TVA, ligne 20 |
| `CA2026` | Non | C'est aussi une cellule |
| `CA_2026` | Oui | Le `_` suffit à lever le doute |
| `L`, `C` | Non | Réservés aux lignes et colonnes dans Excel en français |
| `Coût unitaire` | Non | Un espace. `Coût_unitaire` convient |

Dans la zone Nom, taper `CA2026` ne donne aucun message : Excel vous emmène simplement dans cette cellule.

## Une convention simple qui tient dans le temps

- Des noms parlants, sans abréviation que vous seul comprenez : `Seuil_Alerte`, `Date_Arrete`, `Dossier_Export`.
- Un préfixe par famille si la liste est longue : `Prm_` pour les paramètres, `Lst_` pour les listes. Ils se rangent alors ensemble.
- Une seule feuille « Paramètres », avec pour chaque valeur son nom, son unité et sa date de mise à jour.
- Pas de nom pour tout. Nommez ce qui est utilisé à plusieurs endroits ou modifié par quelqu'un.

## Ce que les noms changent dans les formules

Comparez :

```
=SI(Feuil2!$G$3="OUI";D5*0,2;0)
=SI(Tva_Applicable="OUI";[@Montant]*Taux_TVA;0)
```

La seconde se vérifie en la lisant. Elle évite aussi la valeur `0,2` écrite en dur, qu'il faudrait retrouver partout le jour où le taux change. Un nom peut d'ailleurs contenir directement une valeur, sans cellule : dans le Gestionnaire de noms, `Jours_Par_An` fait référence à `=365`. Pratique pour une constante, à éviter pour un paramètre que l'utilisateur doit voir.

## Comment créer une plage nommée dynamique ?

Une plage comme `=Donnees!$B$5:$B$50` est fixe. La ligne 51 sera ignorée. Trois solutions, dans l'ordre de préférence :

1. **Un tableau structuré.** Le nom fait référence à `=tblSites[Nom]` et suit les ajouts. C'est aussi le moyen d'utiliser un tableau dans une liste déroulante.
2. **INDEX**, sans ralentissement : `=Donnees!$B$5:INDEX(Donnees!$B:$B;NBVAL(Donnees!$B:$B)+3)`. Le `+3` dépend du nombre de cellules remplies au-dessus de la liste : ici, un titre en B1 et rien d'autre jusqu'en B4.
3. **DECALER**, qui se recalcule en permanence : voir [la fonction DECALER](/blog/la-fonction-decaler-excel-dynamiser-vos-plages-de-donnees).

La deuxième écriture se dérègle dès que quelqu'un ajoute un titre au-dessus. Le tableau structuré reste la solution la plus sûre.

## Utiliser les noms en VBA

Dans une macro, une adresse écrite en dur ne suit rien : après l'insertion d'une ligne, `Range("G3")` lit une autre cellule. Un nom, lui, reste juste.

```vba
Option Explicit

' Lit un paramètre nommé et vérifie qu'il est utilisable.
Public Function LireParametre(ByVal nomParametre As String) As Variant
    Dim cellule As Range

    On Error Resume Next
    Set cellule = ThisWorkbook.Names(nomParametre).RefersToRange
    On Error GoTo 0

    If cellule Is Nothing Then
        Err.Raise vbObjectError + 1, , "Paramètre introuvable : " & nomParametre
    End If
    If IsError(cellule.Value) Then
        Err.Raise vbObjectError + 2, , "Paramètre en erreur : " & nomParametre
    End If
    If Len(Trim$(cellule.Value)) = 0 Then
        Err.Raise vbObjectError + 3, , "Paramètre vide : " & nomParametre
    End If

    LireParametre = cellule.Value
End Function
```

`ThisWorkbook.Names(...)` évite une confusion fréquente : `Range("Taux_TVA")` seul cherche le nom dans le classeur **actif**, qui n'est pas forcément celui de la macro.

## Nom de classeur ou nom de feuille ?

Par défaut, un nom vaut pour tout le classeur. Il peut aussi être limité à une feuille, ce qui permet d'avoir un `Total` par feuille. Le problème vient des copies : dupliquer une feuille crée des noms locaux identiques aux noms globaux. La même formule peut alors donner deux résultats différents selon la feuille où elle se trouve. La colonne « Étendue » du Gestionnaire de noms permet de les repérer.

## Nettoyer les noms cassés

Un classeur qui a vécu contient souvent des dizaines de noms en `#REF!`, laissés par des feuilles supprimées. Ils provoquent des messages lors des copies de feuilles et ralentissent parfois l'ouverture. Cette macro les supprime après confirmation, en laissant de côté les noms internes d'Excel :

```vba
Option Explicit

Public Sub SupprimerNomsCasses()
    Dim i As Long
    Dim nb As Long

    If MsgBox("Supprimer les noms en #REF! ? Faites une copie avant.", _
              vbYesNo + vbQuestion) <> vbYes Then Exit Sub

    ' À rebours : la numérotation change à chaque suppression
    For i = ThisWorkbook.Names.Count To 1 Step -1
        With ThisWorkbook.Names(i)
            If InStr(.RefersTo, "#REF!") > 0 And Left$(.Name, 6) <> "_xlfn." Then
                .Delete
                nb = nb + 1
            End If
        End With
    Next i

    MsgBox nb & " nom(s) supprimé(s).", vbInformation
End Sub
```

Avant de l'utiliser, cherchez `#REF!` dans les formules : un nom cassé encore utilisé est le signe d'un calcul à réparer, pas d'un simple ménage.

## En résumé

Des noms pour les paramètres, des [tableaux structurés](/blog/les-tableaux-structures-excel-pourquoi-les-utiliser-systematiquement) pour les données, et aucune valeur écrite en dur dans une formule. Un classeur construit ainsi peut être repris par quelqu'un d'autre. Si le vôtre a accumulé des centaines de noms et de paramètres cachés, un regard extérieur aide à le remettre d'aplomb avant d'en faire un véritable [outil sur mesure](/services/application-excel-sur-mesure).
