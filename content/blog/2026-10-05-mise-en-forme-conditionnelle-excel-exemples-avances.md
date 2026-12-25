---
title: "Mise en forme conditionnelle en VBA : exemples avancés"
date: "2026-10-05"
updated: "2026-12-26"
slug: "mise-en-forme-conditionnelle-excel-exemples-avances"
description: "Mise en forme conditionnelle Excel par formule et en VBA : ligne entière, priorité des règles, seuils modifiables, règles dupliquées et lenteurs."
service: "application-excel-sur-mesure"
---

# Mise en forme conditionnelle en VBA : exemples avancés

La mise en forme conditionnelle colore une cellule selon une règle : seuil dépassé, échéance passée, doublon. Pour aller au-delà des règles toutes faites, on utilise une formule. VBA devient utile quand les règles se dégradent à force de copier-coller, ou quand il faut les appliquer à l'identique dans plusieurs classeurs. Voici les formules à connaître, puis le code, avec le piège de l'ordre des règles.

## Colorer une ligne entière selon une cellule

Sélectionnez toutes les lignes de données, par exemple A2:F500, puis Accueil > Mise en forme conditionnelle > Nouvelle règle > Utiliser une formule :

```
=$D2="En retard"
```

Le `$` devant D fige la colonne : toutes les cellules de la ligne regardent D. L'absence de `$` devant 2 laisse la règle descendre ligne après ligne. La formule s'écrit toujours pour la **première ligne** de la sélection. Un décalage d'une ligne vient presque toujours de là.

D'autres formules prêtes à l'emploi, pour une sélection qui commence en ligne 2 :

| Besoin | Formule |
|---|---|
| Échéance dépassée et non soldée | `=ET($C2<>"";$C2<AUJOURDHUI();$D2<>"Terminé")` |
| Échéance dans les 7 jours | `=ET($C2>=AUJOURDHUI();$C2<=AUJOURDHUI()+7)` |
| Valeur en double | `=NB.SI($A$2:$A$500;$A2)>1` |
| Nombre saisi en texte | `=ET(ESTTEXTE($E2);ESTNUM($E2*1))` |
| Séparer les groupes par un trait | `=$B2<>$B1` (bordure du haut) |

La première contient `$C2<>""` : sans ce test, une date vide compte comme zéro et la ligne s'affiche en retard.

## Dans quel ordre les règles s'appliquent-elles ?

La règle placée en haut de la liste l'emporte. Si une première règle colore en orange à partir de 80 % et une deuxième en rouge à partir de 95 %, une valeur de 97 % remplit les deux conditions et s'affiche **en orange**. La règle la plus stricte doit être au-dessus.

En VBA, chaque règle ajoutée se place **sous** les précédentes. Il faut donc ajouter la plus stricte en premier.

## Le code : des règles propres et des seuils modifiables

Les seuils sont dans deux cellules nommées, `Seuil_Critique` et `Seuil_Alerte`. On peut les changer sans toucher au code.

```vba
Option Explicit

' Remplace toutes les règles de la colonne « Taux » du tableau tblMachines.
Public Sub AppliquerReglesTaux()
    Dim plage As Range

    Set plage = ThisWorkbook.Worksheets("Suivi") _
                .ListObjects("tblMachines").ListColumns("Taux").DataBodyRange
    If plage Is Nothing Then Exit Sub

    plage.FormatConditions.Delete

    ' La plus stricte d'abord : la première ajoutée est prioritaire
    AjouterSeuil plage, "=Seuil_Critique", RGB(248, 203, 173), True
    AjouterSeuil plage, "=Seuil_Alerte", RGB(255, 230, 153), False
End Sub

Private Sub AjouterSeuil(ByVal plage As Range, ByVal seuil As String, _
                         ByVal couleur As Long, ByVal enGras As Boolean)
    With plage.FormatConditions.Add(Type:=xlCellValue, _
                                    Operator:=xlGreaterEqual, Formula1:=seuil)
        .Interior.Color = couleur
        .Font.Bold = enGras
        .StopIfTrue = True
    End With
End Sub
```

Un point à connaître : pour Excel, un texte est plus grand que n'importe quel nombre. Une cellule « n.c. » serait donc colorée comme critique. Si la colonne peut contenir du texte, utilisez une règle par formule avec `ESTNUM`.

## Pourquoi ma formule échoue-t-elle en VBA ?

Pour écrire dans une cellule, `.Formula` attend toujours de l'anglais. Pour une mise en forme conditionnelle, c'est l'inverse : `FormatConditions.Add` attend une formule **dans la langue de l'Excel installé**. `=AND(...)` échoue sur un poste français, `=ET(...)` échoue sur un poste anglais.

Pour un classeur utilisé dans les deux langues, on laisse Excel traduire, au moyen d'une cellule vide :

```vba
Option Explicit

' Traduit une formule anglaise dans la langue du poste.
Private Function FormuleLocale(ByVal formuleAnglaise As String, _
                               ByVal celluleVide As Range) As String
    celluleVide.Formula = formuleAnglaise
    FormuleLocale = celluleVide.FormulaLocal
    celluleVide.ClearContents
End Function
```

Autre surprise : une référence relative comme `$D2` est interprétée par rapport à la **cellule active**, et non par rapport à la plage. Activez la feuille et sélectionnez la première cellule de la plage avant d'ajouter la règle.

## Pourquoi les règles se multiplient-elles toutes seules ?

Chaque copier-coller de ligne emporte ses règles et découpe la plage d'origine. Après quelques mois, une règle devient quarante règles sur des morceaux de plage. Le fichier ralentit et personne n'ose y toucher.

Pour le voir : Mise en forme conditionnelle > Gérer les règles > « Cette feuille de calcul ». Pour l'éviter, collez en valeurs (Ctrl+Maj+V). Pour le réparer, une macro comme `AppliquerReglesTaux`, qui supprime puis recrée, remet tout au propre en une seconde. C'est le meilleur argument en faveur de VBA ici.

## Quand colorer directement plutôt que par règle ?

La mise en forme conditionnelle se recalcule en permanence. Sur des dizaines de milliers de lignes avec des formules comme NB.SI, elle peut rendre le défilement saccadé. Si les données ne changent qu'à l'import, colorez une fois pour toutes :

```vba
Option Explicit

Public Sub ColorerDepassements(ByVal plage As Range, ByVal seuil As Double)
    Dim cellule As Range
    Dim aColorer As Range

    For Each cellule In plage.Cells
        If VarType(cellule.Value2) = vbDouble Then
            If cellule.Value2 >= seuil Then
                If aColorer Is Nothing Then
                    Set aColorer = cellule
                Else
                    Set aColorer = Union(aColorer, cellule)
                End If
            End If
        End If
    Next cellule

    plage.Interior.ColorIndex = xlNone
    If Not aColorer Is Nothing Then aColorer.Interior.Color = RGB(248, 203, 173)
End Sub
```

La couleur est appliquée en une fois à toutes les cellules réunies, ce qui est bien plus rapide que cellule par cellule. En contrepartie, elle ne bougera plus si une valeur change : relancez la macro après chaque import.

Cette approche laisse aussi une trace impossible à exploiter. On ne compte pas des cellules rouges avec une formule. Si l'information compte, ajoutez une colonne « Alerte » avec un texte, que l'on pourra filtrer et dénombrer.

## Rester lisible

- Trois couleurs au maximum, avec toujours la même signification dans le classeur.
- Jamais la couleur seule : une partie des lecteurs, surtout des hommes, distingue mal le rouge et le vert. Ajoutez le gras, un symbole ou un mot.
- Une légende près du titre.

## En résumé

Une formule bien ancrée, la règle la plus stricte en premier, des seuils dans des cellules nommées et une macro pour remettre les règles au propre : votre suivi reste lisible et rapide. Quand les alertes doivent aussi être tracées, transmises ou expliquées, il est temps de passer d'une couleur à un vrai [outil de suivi Excel](/services/application-excel-sur-mesure), avec l'aide d'un développeur. Pour compter les cas plutôt que les colorer, voyez [NB.SI et SOMME.SI](/blog/nbsi-et-sommesi-formules-de-comptage-et-somme-conditionnelle).
