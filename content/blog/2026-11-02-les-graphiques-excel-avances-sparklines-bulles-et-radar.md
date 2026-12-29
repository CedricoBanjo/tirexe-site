---
title: "Graphiques Excel avancés en VBA : sparklines, bulles, radar"
date: "2026-11-02"
updated: "2026-12-26"
slug: "les-graphiques-excel-avances-sparklines-bulles-et-radar"
description: "Sparklines, bulles et radar en VBA Excel : code complet, étiquettes de bulles, échelles comparables, et dans quels cas un autre graphique vaut mieux."
service: "automatisation-reporting-excel"
---

# Graphiques Excel avancés en VBA : sparklines, bulles, radar

Une sparkline montre une tendance dans une seule cellule. Un graphique à bulles compare trois valeurs à la fois. Un radar compare des profils. Les trois sont utiles à condition de respecter une règle chacun : une échelle commune pour les sparklines, peu de bulles, et des axes ramenés à la même échelle pour le radar. Voici le code et ces règles.

## Quel graphique pour quelle question ?

| Question | Graphique |
|---|---|
| Comment chaque ligne évolue-t-elle dans le temps ? | Sparklines |
| Qui est le plus grand ? | Barres horizontales triées |
| Quels projets sont chers, en retard et importants ? | Bulles |
| Deux profils se ressemblent-ils ? | Radar, avec 5 à 8 critères |
| Quelle est la part de chacun ? | Barres empilées |

Si une barre suffit, utilisez une barre. L'œil compare très bien des longueurs, beaucoup moins bien des surfaces.

## Créer des sparklines en VBA

La feuille « Suivi » contient un nom en colonne A, douze mois de B à M, et on veut la tendance en colonne N :

```vba
Option Explicit

Public Sub CreerSparklines()
    Dim feuille As Worksheet
    Dim derniere As Long
    Dim cible As Range
    Dim groupe As SparklineGroup

    Set feuille = ThisWorkbook.Worksheets("Suivi")
    derniere = feuille.Cells(feuille.Rows.Count, "A").End(xlUp).Row
    If derniere < 2 Then Exit Sub

    Set cible = feuille.Range("N2:N" & derniere)
    cible.SparklineGroups.Clear

    ' SourceData est un texte, avec autant de lignes que la cible
    Set groupe = cible.SparklineGroups.Add( _
        Type:=xlSparkLine, _
        SourceData:="'" & feuille.Name & "'!B2:M" & derniere)

    groupe.SeriesColor.Color = RGB(31, 78, 121)
    groupe.Points.Lastpoint.Visible = True
    groupe.Points.Lastpoint.Color.Color = RGB(192, 0, 0)

    ' Même échelle pour toutes les lignes : les hauteurs sont comparables
    groupe.Axes.Vertical.MinScaleType = xlSparkScaleGroup
    groupe.Axes.Vertical.MaxScaleType = xlSparkScaleGroup
End Sub
```

Les deux dernières lignes changent tout. Par défaut, chaque sparkline a sa propre échelle : une variation de 1 % remplit la cellule autant qu'une variation de 50 %. Avec une échelle commune, on compare les lignes entre elles. Gardez l'échelle propre à chaque ligne seulement si leurs ordres de grandeur n'ont rien à voir, et dites-le dans le titre de la colonne.

Un mois vide coupe la courbe. Le menu Sparkline > Modifier les données > Cellules masquées et vides permet de relier les points.

## Créer un graphique à bulles en VBA

Une bulle a trois valeurs : la position horizontale, la position verticale et la taille. Exemple avec des projets : budget en B, avancement en C, nombre de personnes en D, nom en A.

```vba
Option Explicit

Public Sub CreerBulles()
    Dim feuille As Worksheet
    Dim derniere As Long
    Dim objet As ChartObject
    Dim serie As Series
    Dim prefixe As String

    Set feuille = ThisWorkbook.Worksheets("Projets")
    derniere = feuille.Cells(feuille.Rows.Count, "A").End(xlUp).Row
    If derniere < 2 Then Exit Sub
    prefixe = "='" & feuille.Name & "'!"

    Set objet = feuille.ChartObjects.Add(Left:=400, Top:=20, _
                                         Width:=520, Height:=320)
    With objet.Chart
        ' Excel ajoute parfois des séries à partir de la sélection
        Do While .SeriesCollection.Count > 0
            .SeriesCollection(1).Delete
        Loop

        Set serie = .SeriesCollection.NewSeries
        serie.Name = "Projets"
        serie.XValues = feuille.Range("B2:B" & derniere)
        serie.Values = feuille.Range("C2:C" & derniere)
        .ChartType = xlBubble

        ' La taille attend un texte au format L1C1 (R1C1 en anglais)
        serie.BubbleSizes = prefixe & _
            feuille.Range("D2:D" & derniere).Address(ReferenceStyle:=xlR1C1)

        .ChartGroups(1).BubbleScale = 60
        .HasLegend = False
        .HasTitle = True
        .ChartTitle.Text = "Avancement et budget des projets"
    End With

    ' Le nom du projet à côté de chaque bulle (Excel 2013 et suivants)
    serie.HasDataLabels = True
    With serie.DataLabels
        .Format.TextFrame2.TextRange.InsertChartField _
            msoChartFieldRange, prefixe & "$A$2:$A$" & derniere
        .ShowRange = True
        .ShowValue = False
        .Position = xlLabelPositionRight
    End With
End Sub
```

Le point qui bloque le plus souvent est `BubbleSizes`. Contrairement à `XValues` et `Values`, cette propriété refuse une plage : elle exige un texte d'adresse, [au format R1C1](https://learn.microsoft.com/fr-fr/office/vba/api/excel.series.bubblesizes).

Pour rester lisible : pas plus d'une quinzaine de bulles, une étiquette par bulle, et une phrase qui explique ce que représente la taille. Une taille négative n'est pas affichée par défaut : la bulle disparaît sans message.

## Créer un graphique radar en VBA

Un radar n'a qu'une seule échelle pour tous ses axes. Mettre un délai en jours, un coût en euros et une note sur 10 sur le même radar écrase les petites valeurs. Il faut d'abord tout ramener entre 0 et 1, dans un second tableau :

```
=(B2-MIN($B2:$D2))/(MAX($B2:$D2)-MIN($B2:$D2))
```

Ici chaque ligne est un critère et chaque colonne un fournisseur. Pour un critère où le plus petit est le meilleur, comme un délai, inversez : `=1-(…)`. Sinon le radar donnera la plus grande surface au plus mauvais. Si toutes les valeurs d'un critère sont égales, la formule donne `#DIV/0!` : retirez ce critère, il ne différencie personne.

```vba
Option Explicit

' La plage contient les critères en première colonne
' et les noms comparés en première ligne.
Public Sub CreerRadar(ByVal plage As Range)
    Dim objet As ChartObject

    Set objet = plage.Worksheet.ChartObjects.Add(Left:=400, Top:=360, _
                                                 Width:=420, Height:=340)
    With objet.Chart
        .SetSourceData Source:=plage, PlotBy:=xlColumns
        .ChartType = xlRadarMarkers
        .Axes(xlValue).MinimumScale = 0
        .Axes(xlValue).MaximumScale = 1
        .HasTitle = True
        .ChartTitle.Text = "Comparaison, 1 = meilleur du groupe"
    End With
End Sub
```

L'ordre des critères modifie la forme et la surface du dessin. Un radar sert à comparer des silhouettes, pas à désigner un vainqueur. Au-delà de trois profils superposés, faites plusieurs petits radars ou un simple tableau coloré.

## Mettre à jour au lieu de recréer

Lancer deux fois ces macros crée deux graphiques l'un sur l'autre. Pour un classeur réutilisé chaque mois, donnez un nom au graphique (`objet.Name = "grpProjets"`), cherchez-le au début de la macro et supprimez-le s'il existe. Mieux encore : créez le graphique une fois, branchez-le sur un [tableau structuré](/blog/les-tableaux-structures-excel-pourquoi-les-utiliser-systematiquement), et laissez-le suivre les données. VBA ne sert alors plus qu'à l'export.

## En résumé

Le code n'est pas la partie difficile : le choix du graphique et de l'échelle décide de ce que le lecteur comprendra. Testez avec quelqu'un qui ne connaît pas les chiffres. Quand ces graphiques doivent être produits pour chaque service ou chaque client, ils trouvent leur place dans un [reporting automatisé](/services/automatisation-reporting-excel), à construire avec un développeur qui prévoira aussi les cas sans données. La préparation des chiffres est expliquée dans [automatiser un reporting mensuel](/blog/comment-automatiser-un-reporting-mensuel-excel-en-vba).
