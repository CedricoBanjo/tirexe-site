---
title: "Comparer deux fichiers Excel : 4 méthodes pas à pas"
date: "2026-12-26"
slug: "comparer-deux-fichiers-excel"
description: "Comparer deux fichiers Excel et lister les écarts : outil intégré, formules, Power Query ou macro VBA. La bonne méthode selon vos fichiers."
service: "controle-donnees-excel-vba"
---

# Comparer deux fichiers Excel : 4 méthodes pas à pas

Pour comparer deux versions du même classeur, utilisez l'outil « Comparaison de feuilles de calcul » de Microsoft, s'il est inclus dans votre version. Pour comparer deux listes, comme un stock et un inventaire, il faut rapprocher les lignes par un identifiant, avec une formule ou Power Query. La question à se poser d'abord : vos deux fichiers ont-ils les mêmes lignes, dans le même ordre ?

## Quelle méthode choisir ?

| Situation | Méthode |
|---|---|
| Deux versions du même classeur | Outil Microsoft, ou comparaison case à case |
| Deux listes, une seule fois | Formules |
| Deux listes, chaque mois | Power Query |
| Règles, tolérances, journal des écarts | Macro VBA |

## Avant tout : préparer la clé

Deux listes se comparent grâce à une colonne qui identifie chaque ligne : numéro de commande, matricule, référence. Vérifiez trois points des deux côtés, sinon vous trouverez des écarts qui n'existent pas :

- **la clé est unique.** Dans une colonne libre : `=NB.SI(A:A;A2)`. Toute valeur supérieure à 1 pose problème ;
- **elle a le même type.** `1024` en nombre et « 1024 » en texte ne correspondent pas ;
- **elle est propre.** Pas d'espace avant ou après : `=SUPPRESPACE(A2)`.

S'il n'existe pas de clé unique, fabriquez-en une avec deux colonnes : `=A2&"|"&C2`.

## Méthode 1 : l'outil de comparaison de Microsoft

Microsoft fournit un outil qui compare deux classeurs cellule par cellule, avec les valeurs, les formules et les macros. Il affiche les deux fichiers côte à côte avec un code couleur.

Il est réservé à Excel pour Windows, dans les [éditions entreprise de Microsoft 365 et équivalentes](https://support.microsoft.com/fr-fr/excel/compare-two-versions-of-a-workbook-by-using-spreadsheet-compare). Pour savoir si vous l'avez : Fichier > Options > Compléments, choisissez « Compléments COM » en bas, puis Atteindre. Si **Inquire** figure dans la liste, cochez-le. Un nouvel onglet apparaît, avec la commande Compare Files.

Sa limite : il compare des positions. Une ligne insérée au milieu d'une liste triée autrement donne des centaines de faux écarts. Il est fait pour deux versions d'un même modèle.

**Sans cet outil**, pour deux feuilles de même structure, copiez les deux dans un classeur et entrez dans une troisième feuille, en A1 :

```
=SI(Ancien!A1=Nouveau!A1;"";Ancien!A1&" > "&Nouveau!A1)
```

Recopiez sur toute la zone : seules les différences s'affichent. Cette formule ne voit pas les différences de majuscules. Pour les détecter, remplacez le test par `EXACT(Ancien!A1;Nouveau!A1)`.

## Méthode 2 : comparer deux listes avec des formules

Placez les deux listes dans le même classeur, feuilles « Stock » et « Inventaire », avec la référence en A et la quantité en B. Dans la feuille Stock, en C2 :

```
=SI(NB.SI(Inventaire!A:A;A2)=0;"Absent de l'inventaire";SI(ABS(B2-SOMME.SI(Inventaire!A:A;A2;Inventaire!B:B))<0,01;"OK";"Écart"))
```

La formule traite les trois cas : absent, identique, différent. SOMME.SI additionne les lignes si une référence apparaît plusieurs fois, ce qui est généralement le but pour des quantités.

**Ne vous arrêtez pas là.** Cette formule ne montre pas les références présentes dans l'inventaire et absentes du stock. Il faut la même vérification dans l'autre sens, en C2 de la feuille Inventaire :

```
=SI(NB.SI(Stock!A:A;A2)=0;"Absent du stock";"")
```

Oublier le second sens est l'erreur la plus fréquente dans un rapprochement.

Avec Excel 2021 ou plus récent, on obtient directement la liste des manquants :

```
=FILTRE(Inventaire!A2:B500;NB.SI(Stock!A2:A500;Inventaire!A2:A500)=0;"Aucun")
```

## Méthode 3 : comparer deux fichiers avec Power Query

Si la comparaison revient chaque mois, Power Query évite de recopier les données. Importez chaque fichier (Données > Obtenir des données), puis Accueil > Fusionner des requêtes, avec la jointure **Externe entière** : toutes les lignes des deux fichiers sont conservées.

Développez les colonnes de la seconde table, puis ajoutez une colonne personnalisée :

```
if [Référence] = null then "Absent du stock"
else if [Inventaire.Référence] = null then "Absent de l'inventaire"
else if Number.Abs([Quantité] - [Inventaire.Quantité]) > 0.01
    then "Écart"
else "OK"
```

Filtrez pour retirer les « OK », et chargez. Le mois suivant, remplacez les fichiers et cliquez sur Actualiser. Attention, Power Query distingue les majuscules : mettez les clés en majuscules des deux côtés. Le détail des jointures est expliqué dans [fusionner des tables avec Power Query](/blog/fusionner-des-tables-avec-power-query-guide-pas-a-pas).

## Méthode 4 : une macro qui produit la liste des écarts

VBA se justifie quand il y a des règles : tolérance selon le type d'article, plusieurs colonnes à comparer, historique des écarts. Cette macro compare deux feuilles, dans les deux sens, et écrit le résultat dans une troisième :

```vba
Option Explicit

' Compare Stock et Inventaire (A = référence, B = quantité).
Public Sub ComparerListes()
    Dim stock As Object, inventaire As Object
    Dim sortie As Worksheet
    Dim cle As Variant
    Dim ligne As Long

    Set stock = LireTotaux(ThisWorkbook.Worksheets("Stock"))
    Set inventaire = LireTotaux(ThisWorkbook.Worksheets("Inventaire"))
    Set sortie = ThisWorkbook.Worksheets("Ecarts")
    sortie.Cells.ClearContents
    sortie.Range("A1:D1").Value = Array("Référence", "Stock", "Inventaire", "Constat")
    ligne = 2

    For Each cle In stock.Keys
        If Not inventaire.Exists(cle) Then
            EcrireEcart sortie, ligne, cle, stock(cle), "", "Absent de l'inventaire"
        ElseIf Abs(stock(cle) - inventaire(cle)) > 0.01 Then
            EcrireEcart sortie, ligne, cle, stock(cle), inventaire(cle), "Écart"
        End If
    Next cle
    For Each cle In inventaire.Keys
        If Not stock.Exists(cle) Then
            EcrireEcart sortie, ligne, cle, "", inventaire(cle), "Absent du stock"
        End If
    Next cle

    MsgBox (ligne - 2) & " écart(s) trouvé(s).", vbInformation
End Sub

' Additionne les quantités par référence.
Private Function LireTotaux(ByVal feuille As Worksheet) As Object
    Dim totaux As Object
    Dim donnees As Variant
    Dim derniere As Long, i As Long
    Dim cle As String

    Set totaux = CreateObject("Scripting.Dictionary")
    totaux.CompareMode = vbTextCompare
    derniere = feuille.Cells(feuille.Rows.Count, "A").End(xlUp).Row
    If derniere >= 2 Then
        donnees = feuille.Range("A2:B" & derniere).Value2
        For i = 1 To UBound(donnees, 1)
            If IsError(donnees(i, 1)) Or IsError(donnees(i, 2)) Then
                Err.Raise vbObjectError + 1, , feuille.Name & _
                          ", ligne " & (i + 1) & " : cellule en erreur."
            End If
            cle = Trim$(CStr(donnees(i, 1)))
            If Len(cle) > 0 Then
                If Not IsNumeric(donnees(i, 2)) Then
                    Err.Raise vbObjectError + 2, , feuille.Name & _
                              ", ligne " & (i + 1) & " : quantité illisible."
                End If
                totaux(cle) = totaux(cle) + CDbl(donnees(i, 2))
            End If
        Next i
    End If
    Set LireTotaux = totaux
End Function

Private Sub EcrireEcart(ByVal sortie As Worksheet, ByRef ligne As Long, _
                        ByVal cle As Variant, ByVal qteStock As Variant, _
                        ByVal qteInventaire As Variant, ByVal constat As String)
    sortie.Cells(ligne, 1).NumberFormat = "@"
    sortie.Range(sortie.Cells(ligne, 1), sortie.Cells(ligne, 4)).Value = _
        Array(cle, qteStock, qteInventaire, constat)
    ligne = ligne + 1
End Sub
```

La macro s'arrête sur une quantité illisible au lieu de l'ignorer. Une comparaison qui saute des lignes en silence donne une fausse tranquillité.

## Des écarts partout : que vérifier ?

- Des dates en texte d'un côté, en vraies dates de l'autre.
- Des arrondis : comparez toujours avec une tolérance, jamais avec une égalité stricte.
- Deux périodes différentes, ou deux extractions faites à des heures différentes.
- Un signe inversé, fréquent entre deux logiciels.
- Un périmètre différent, comme des articles inactifs présents dans un seul des fichiers.

Quand la même cause explique 90 % des écarts, corrigez-la à la source et relancez la comparaison. Il ne doit rester que les vrais cas.

## En résumé

Une clé unique et propre, une comparaison dans les deux sens, une tolérance sur les montants. L'outil Microsoft suffit pour deux versions d'un modèle, Power Query pour un rapprochement mensuel. Si les deux fichiers viennent de logiciels différents et que l'écart doit être justifié devant un auditeur ou un client, faites construire un [contrôle automatique des données](/services/controle-donnees-excel-vba) avec ses règles écrites et son historique. Les principes sont détaillés dans [contrôle de cohérence des données](/blog/controle-de-coherence-des-donnees-excel).
