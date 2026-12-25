---
title: "Dictionnaires VBA : Scripting.Dictionary pour la performance"
date: "2026-05-04"
updated: "2026-12-26"
slug: "les-dictionnaires-vba-scriptingdictionary-pour-la-performance"
description: "Scripting.Dictionary en VBA : remplacer les boucles imbriquées, dédoublonner, compter, enrichir un tableau. Code prêt à l'emploi et pièges à éviter."
service: "automatisation-reporting-excel"
---

# Dictionnaires VBA : Scripting.Dictionary pour la performance

Un `Scripting.Dictionary` est un objet VBA qui range des paires clé-valeur et retrouve une clé directement, sans parcourir la liste. C'est la solution la plus simple pour accélérer une macro qui compare deux listes, dédoublonne ou additionne par catégorie. Il est fourni avec Windows, sans rien à installer.

## Pourquoi un dictionnaire VBA est-il plus rapide qu'une boucle ?

Prenons un cas courant : ajouter le nom du client à 20 000 commandes, à partir d'une liste de 5 000 clients.

- **Avec deux boucles imbriquées**, chaque commande parcourt la liste des clients jusqu'à trouver le bon. Dans le pire des cas, cela fait 20 000 × 5 000, soit 100 millions de comparaisons.
- **Avec un dictionnaire**, on range les 5 000 clients une fois, puis on pose 20 000 questions directes. Soit 25 000 opérations.

Le temps ne dépend plus de la longueur de la liste dans laquelle on cherche. C'est ce qui fait la différence sur une [consolidation ou un reporting automatisé](/services/automatisation-reporting-excel), où ces recherches se répètent à chaque exécution.

Le dictionnaire ne fait que la moitié du travail : l'autre moitié consiste à lire et écrire les cellules en bloc, dans un tableau en mémoire. Un dictionnaire alimenté cellule par cellule reste lent.

## Charger une liste dans un dictionnaire

Cette fonction lit une plage en une fois et range chaque ligne sous sa clé :

```vba
Option Explicit

' Range une plage dans un dictionnaire : clé = colonne colCle, valeur = colonne colValeur
' (numéros de colonne à l'intérieur de la plage, qui compte au moins deux colonnes)
Public Function ChargerDictionnaire(ByVal plage As Range, ByVal colCle As Long, _
                                    ByVal colValeur As Long) As Object
    Dim dico As Object
    Dim donnees As Variant
    Dim i As Long
    Dim cle As String

    Set dico = CreateObject("Scripting.Dictionary")
    dico.CompareMode = vbTextCompare      ' « ab12 » et « AB12 » sont la même clé

    donnees = plage.Value2                ' une seule lecture de la feuille
    For i = 1 To UBound(donnees, 1)
        If Not IsError(donnees(i, colCle)) Then
            cle = Trim$(CStr(donnees(i, colCle)))
            If Len(cle) > 0 Then
                If Not dico.Exists(cle) Then dico.Add cle, donnees(i, colValeur)
            End If
        End If
    Next i

    Set ChargerDictionnaire = dico
End Function
```

En cas de clé en double, la première occurrence est gardée. Si un doublon n'est pas normal dans votre référentiel, remplacez ce silence par une alerte : c'est le rôle d'un [contrôle de cohérence](/blog/controle-de-coherence-des-donnees-excel).

La fonction n'avale pas les erreurs. Une feuille absente ou une plage mal définie arrête la macro avec un message, au lieu de renvoyer un dictionnaire vide qui donnerait un résultat faux en apparence normal.

## Enrichir un tableau sans RECHERCHEV

L'exemple complète la colonne « Nom client » des commandes. Les deux listes sont des [tableaux structurés](/blog/les-tableaux-structures-excel-pourquoi-les-utiliser-systematiquement), `tblClients` (code, nom) et `tblCommandes`.

```vba
Public Sub EnrichirCommandes()
    Dim tblCommandes As ListObject
    Dim clients As Object
    Dim donnees As Variant, noms() As Variant
    Dim colCode As Long, i As Long, nbInconnus As Long
    Dim cle As String

    With ThisWorkbook
        Set clients = ChargerDictionnaire(.Worksheets("Clients").ListObjects("tblClients").DataBodyRange, 1, 2)
        Set tblCommandes = .Worksheets("Commandes").ListObjects("tblCommandes")
    End With
    If tblCommandes.DataBodyRange Is Nothing Then Exit Sub   ' aucune commande

    colCode = tblCommandes.ListColumns("Code client").Index
    donnees = tblCommandes.DataBodyRange.Value2
    ReDim noms(1 To UBound(donnees, 1), 1 To 1)

    For i = 1 To UBound(donnees, 1)
        cle = Trim$(CStr(donnees(i, colCode)))
        If clients.Exists(cle) Then
            noms(i, 1) = clients(cle)
        Else
            noms(i, 1) = "Client inconnu"
            nbInconnus = nbInconnus + 1
        End If
    Next i

    ' On n'écrit que la colonne calculée, en une seule fois
    tblCommandes.ListColumns("Nom client").DataBodyRange.Value2 = noms
    If nbInconnus > 0 Then MsgBox nbInconnus & " commande(s) avec un client inconnu.", vbExclamation
End Sub
```

La macro ne réécrit que la colonne « Nom client ». Réécrire tout le tableau serait risqué : les formules deviendraient des valeurs, et un code « 00123 » placé dans une cellule au format Standard perdrait ses zéros.

## Compter, additionner et dédoublonner

Lire une clé absente renvoie `Empty`, qui compte pour zéro. Une seule ligne suffit donc pour chaque opération :

- compter les lignes par site : `dico(site) = dico(site) + 1` ;
- additionner les montants par code : `dico(code) = dico(code) + montant` ;
- dédoublonner : `dico(reference) = Empty`, puis `dico.Keys` renvoie la liste sans doublon.

Le [reporting mensuel en VBA](/blog/comment-automatiser-un-reporting-mensuel-excel-en-vba) repose sur la deuxième ligne.

## Quels sont les pièges du Scripting.Dictionary ?

- **Tester une clé en la lisant la crée.** `If dico("X") = "" Then` ajoute la clé « X ». Pour tester, utilisez toujours `dico.Exists("X")`.
- **La casse compte par défaut.** `CompareMode = vbTextCompare` corrige cela, mais doit être réglé avant le premier ajout, sinon VBA renvoie une erreur.
- **Le nombre 123 et le texte « 123 » sont deux clés différentes.** D'où le `CStr` systématique. Un code « 0123 » devenu 123 dans l'autre fichier reste différent : il faut remettre les zéros avant de comparer.
- **`Keys` et `Items` commencent à zéro**, alors qu'une plage lue en mémoire commence à 1.
- **L'objet n'existe que sous Windows.** Sur Mac, il faut une `Collection` ou une classe de remplacement.

Une question revient souvent : Microsoft retire progressivement VBScript de Windows, le dictionnaire est-il concerné ? Non. Il appartient à une autre bibliothèque, à laquelle Microsoft [dit n'avoir rien changé](https://devblogs.microsoft.com/microsoft365dev/how-to-prepare-vba-projects-for-vbscript-deprecation/). En revanche, les macros qui utilisent `VBScript.RegExp` ou lancent des fichiers `.vbs` sont à vérifier.

## Quand s'en passer ?

Un dictionnaire n'apporte rien pour quelques recherches isolées : `Application.Match` suffit. Si l'utilisateur doit voir le résultat se mettre à jour pendant la saisie, une formule [RECHERCHEX](/blog/comment-utiliser-recherchex-la-nouvelle-formule-de-recherche-excel) convient mieux. Et pour rapprocher de gros exports sans autre traitement, [Power Query](/blog/fusionner-des-tables-avec-power-query-guide-pas-a-pas) évite d'écrire du code.

## En résumé

Lire en bloc, chercher dans un dictionnaire, écrire en bloc : ces trois gestes règlent la plupart des macros lentes. Quand la lenteur vient de l'architecture du fichier plutôt que d'une boucle, un regard extérieur fait gagner du temps avant de réécrire quoi que ce soit.
