---
title: "Reporting mensuel Excel en VBA : automatiser sans risque"
date: "2026-11-16"
updated: "2026-12-26"
slug: "comment-automatiser-un-reporting-mensuel-excel-en-vba"
description: "Automatiser un reporting mensuel Excel en VBA : étapes, code complet avec liste d'anomalies et contrôle du total, et ce qu'il faut prévoir en service."
service: "automatisation-reporting-excel"
---

# Reporting mensuel Excel en VBA : automatiser sans risque

Automatiser un reporting mensuel, c'est faire enchaîner par une macro l'import, le calcul, le contrôle et la mise en page. Le gain de temps est réel, mais le plus important est ailleurs : le même calcul est fait chaque mois, de la même façon, et les anomalies sont listées au lieu de passer inaperçues. Voici une structure qui tient dans la durée, avec un code complet.

## Que gagne-t-on à automatiser ?

- **Des chiffres reproductibles.** Une formule écrasée, un filtre oublié ou une plage trop courte ne changent plus le résultat.
- **Une réponse à « d'où vient ce chiffre ? ».** Le calcul est écrit et peut être relu.
- **Une continuité.** Le reporting ne dépend plus de la seule personne qui connaît les étapes.
- **Des contrôles systématiques**, que personne n'a le temps de faire à la main le jour du bouclage.

Le risque existe aussi : une automatisation sans contrôle produit des erreurs avec assurance, chaque mois. C'est pourquoi le code ci-dessous compare toujours son total à celui de la source.

## Cadrer avant de coder

Quatre questions à régler avec ceux qui utilisent le reporting :

1. **Quelles sources, quel format, quelle période ?** Écrivez les noms de colonnes attendus. Si l'export change, la macro doit s'arrêter avec un message, pas s'adapter en silence.
2. **Quelles règles de calcul ?** Avoirs, arrondis, lignes annulées, changements de périmètre.
3. **Que faire d'une ligne incorrecte ?** La signaler, l'exclure, tout bloquer ?
4. **Quel mois peut-on modifier ?** Un mois clos doit rester figé.

Séparez ensuite trois espaces dans le classeur : les données brutes, que personne ne modifie ; le calcul ; la restitution. Pour l'import et le nettoyage, [Power Query](/blog/power-query-nettoyer-et-transformer-des-donnees-en-10-minutes) est souvent plus simple que VBA.

## Le code : cumuler, signaler, contrôler

L'exemple cumule des montants par code. La feuille « Donnees » contient le code en colonne A et le montant en colonne B, avec des titres en ligne 1. Les feuilles « Reporting » et « Anomalies » reçoivent les résultats.

La première procédure lit tout en une fois, ce qui est bien plus rapide que cellule par cellule, et note chaque ligne inexploitable :

```vba
Option Explicit

' Cumule les montants par code et décrit les lignes inexploitables.
Private Sub AgregerParCode(ByVal feuille As Worksheet, _
                           ByVal cumuls As Object, _
                           ByVal anomalies As Collection)
    Dim source As Variant
    Dim derniere As Long
    Dim i As Long
    Dim code As String

    derniere = Application.WorksheetFunction.Max( _
               feuille.Cells(feuille.Rows.Count, "A").End(xlUp).Row, _
               feuille.Cells(feuille.Rows.Count, "B").End(xlUp).Row)
    If derniere < 2 Then
        Err.Raise vbObjectError + 1, , "La feuille Donnees est vide."
    End If

    source = feuille.Range("A2:B" & derniere).Value2

    For i = 1 To UBound(source, 1)
        If IsError(source(i, 1)) Or IsError(source(i, 2)) Then
            anomalies.Add "Ligne " & (i + 1) & " : cellule en erreur"
        ElseIf Len(Trim$(CStr(source(i, 1)))) = 0 Then
            anomalies.Add "Ligne " & (i + 1) & " : code vide"
        ElseIf VarType(source(i, 2)) <> vbDouble Then
            anomalies.Add "Ligne " & (i + 1) & " : montant illisible"
        Else
            code = Trim$(CStr(source(i, 1)))
            cumuls(code) = cumuls(code) + source(i, 2)
        End If
    Next i
End Sub
```

`cumuls` est un [dictionnaire](/blog/les-dictionnaires-vba-scriptingdictionary-pour-la-performance) : il retrouve un code directement, sans parcourir de liste. Le test `VarType(...) <> vbDouble` repère les montants saisis en texte, que beaucoup de macros ignorent sans rien dire.

Les deux procédures d'écriture :

```vba
Private Sub EcrireCumuls(ByVal feuille As Worksheet, ByVal cumuls As Object)
    Dim resultat() As Variant
    Dim code As Variant
    Dim i As Long

    feuille.Range("A2:B" & feuille.Rows.Count).ClearContents
    If cumuls.Count = 0 Then Exit Sub

    ReDim resultat(1 To cumuls.Count, 1 To 2)
    For Each code In cumuls.Keys
        i = i + 1
        resultat(i, 1) = code
        resultat(i, 2) = cumuls(code)
    Next code

    ' Format texte avant l'écriture : « 00123 » garde ses zéros
    feuille.Range("A2").Resize(cumuls.Count, 1).NumberFormat = "@"
    feuille.Range("A2").Resize(cumuls.Count, 2).Value = resultat
End Sub

Private Sub EcrireAnomalies(ByVal feuille As Worksheet, _
                            ByVal anomalies As Collection)
    Dim i As Long

    feuille.Range("A2:A" & feuille.Rows.Count).ClearContents
    For i = 1 To anomalies.Count
        feuille.Cells(i + 1, 1).Value = anomalies(i)
    Next i
End Sub
```

Et la procédure principale, celle que lance le bouton :

```vba
Public Sub GenererReporting()
    Dim donnees As Worksheet
    Dim sortie As Worksheet
    Dim cumuls As Object
    Dim anomalies As Collection
    Dim ecart As Double
    Dim messageErreur As String

    On Error GoTo Fin
    Application.ScreenUpdating = False

    Set donnees = ThisWorkbook.Worksheets("Donnees")
    Set sortie = ThisWorkbook.Worksheets("Reporting")
    Set anomalies = New Collection
    Set cumuls = CreateObject("Scripting.Dictionary")
    cumuls.CompareMode = vbTextCompare

    AgregerParCode donnees, cumuls, anomalies
    EcrireCumuls sortie, cumuls
    EcrireAnomalies ThisWorkbook.Worksheets("Anomalies"), anomalies

    ' Contrôle indépendant : total de la source, erreurs exclues
    ecart = Application.WorksheetFunction.Aggregate(9, 6, donnees.Columns("B")) _
          - Application.WorksheetFunction.Sum(sortie.Columns("B"))
    sortie.Range("D1:E1").Value = Array("Écart avec la source", Round(ecart, 2))
    sortie.Range("D2:E2").Value = Array("Généré le", Now)

Fin:
    If Err.Number <> 0 Then messageErreur = Err.Description
    Application.ScreenUpdating = True

    If Len(messageErreur) > 0 Then
        MsgBox "Reporting interrompu : " & messageErreur, vbCritical
    ElseIf anomalies.Count > 0 Or Abs(ecart) > 0.005 Then
        MsgBox anomalies.Count & " anomalie(s), écart de " & _
               Format$(ecart, "#,##0.00") & ". À vérifier avant diffusion.", _
               vbExclamation
    Else
        MsgBox "Reporting terminé, total conforme à la source.", vbInformation
    End If
End Sub
```

L'écart est calculé par un autre chemin que le cumul, avec les fonctions d'Excel. Un montant sans code, par exemple, est compté dans la source mais pas dans le reporting : l'écart le révèle aussitôt.

## Et si un mois est refait deux fois ?

C'est le cas le plus oublié. Pour garder un historique, on n'ajoute pas les lignes du mois à la suite sans réfléchir : une seconde exécution compterait tout en double. La règle à programmer est « supprimer les lignes de la période, puis ajouter les nouvelles », avec un refus si le mois est marqué comme clos.

## Ce qu'il reste à prévoir en service

- **Un journal** : date, utilisateur, fichier traité, nombre de lignes, écart.
- **Un export** : `ExportAsFixedFormat` produit le PDF. L'[envoi par Outlook](/blog/envoyer-un-mail-outlook-depuis-excel-vba) peut suivre, après une relecture humaine.
- **Un mode d'emploi d'une page** : où déposer les fichiers, que faire en cas d'anomalie, qui appeler.
- **Une période de double calcul** : un ou deux mois avec l'ancienne et la nouvelle méthode, en expliquant chaque écart.

## Faut-il un déclenchement automatique ?

Une macro peut se lancer avec le Planificateur de tâches de Windows, mais il faut un poste allumé, une session ouverte et une version d'Excel installée. Microsoft [déconseille l'usage d'Office sans utilisateur](https://support.microsoft.com/fr-fr/topic/considérations-relatives-à-l-automatisation-côté-serveur-d-office-48bcfe93-8a89-47f1-0bce-017433ad79e2) sur un serveur. Pour un reporting mensuel, un bouton lancé par une personne qui lit ensuite les anomalies est généralement plus sûr.

## En résumé

Un bon reporting automatisé fait trois choses : il calcule, il liste ce qu'il n'a pas pu traiter, et il prouve que son total est juste. Si le vôtre alimente des décisions importantes ou réunit plusieurs sources, faites-vous accompagner pour cadrer les règles et bâtir un [reporting automatisé](/services/automatisation-reporting-excel) que vos équipes pourront faire vivre.
