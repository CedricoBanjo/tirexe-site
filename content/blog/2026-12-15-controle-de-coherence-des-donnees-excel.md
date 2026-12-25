---
title: "Contrôle de cohérence des données Excel : algorithmes VBA"
date: "2026-12-15"
updated: "2026-12-26"
slug: "controle-de-coherence-des-donnees-excel"
description: "Contrôler la cohérence de données Excel en VBA : doublons, codes inconnus, rapprochement de deux sources, avec le code complet et un journal d'anomalies."
service: "controle-donnees-excel-vba"
---

# Contrôle de cohérence des données Excel : algorithmes VBA

Le contrôle de cohérence des données Excel consiste à vérifier automatiquement que les données respectent leurs règles métier : clés uniques, codes présents dans un référentiel, totaux qui se rapprochent d'une source à l'autre, valeurs plausibles. En VBA, on y parvient avec quelques algorithmes simples : chargement en tableau mémoire, dictionnaires pour les recherches, et un journal d'anomalies plutôt qu'une correction silencieuse. Cet article présente ces algorithmes, leurs limites et les points à vérifier avant de les mettre en place.

## Pourquoi automatiser le contrôle de cohérence ?

Un fichier Excel qui alimente un reporting, un chiffrage ou un suivi de production devient critique dès que des décisions reposent sur lui. Le risque ne vient pas d'une erreur de formule visible. Il vient d'une donnée fausse mais plausible : un code article mal orthographié, une ligne en double après un copier-coller, un montant importé deux fois.

Quatre enjeux justifient une automatisation :

- **Fiabilité** : un contrôle manuel dépend de la vigilance de la personne. Un contrôle programmé applique les mêmes règles à chaque exécution.
- **Temps** : un rapprochement refait à la main chaque mois mobilise des profils qualifiés sur une tâche sans valeur ajoutée.
- **Risque** : une anomalie détectée en amont coûte peu. La même anomalie découverte après diffusion d'un chiffre coûte beaucoup plus cher.
- **Maintenance** : des règles écrites dans des fonctions nommées se documentent et se font évoluer, ce qui n'est pas le cas d'un savoir-faire resté dans la tête d'une seule personne.

Il faut distinguer deux niveaux. La [validation des données à la saisie](/blog/validation-des-donnees-excel-controler-les-saisies-utilisateurs) empêche une valeur interdite dans une cellule. Le contrôle de cohérence vérifie des relations entre lignes, entre colonnes et entre fichiers. Le premier ne remplace pas le second.

## Quels contrôles de cohérence mettre en place en priorité ?

Les familles de règles sont peu nombreuses et couvrent la grande majorité des besoins :

1. **Unicité** : une clé (numéro de commande, matricule, référence d'équipement) n'apparaît qu'une fois.
2. **Intégrité référentielle** : chaque code utilisé existe dans la table de référence.
3. **Règles intra-ligne** : date de fin postérieure à la date de début, quantité positive, statut compatible avec la présence d'une date de clôture.
4. **Plausibilité** : valeur dans une plage attendue, ou écart inhabituel par rapport à la période précédente.
5. **Rapprochement multi-sources** : les totaux par clé concordent entre deux extractions (ERP et fichier métier, par exemple).

Pour prioriser, partez des conséquences : quelle erreur, si elle passe, produit le chiffre faux le plus grave ? C'est en général l'unicité et le rapprochement.

## Comment faire un contrôle de cohérence des données Excel en VBA ?

Le principe est toujours le même : lire la plage en une seule fois dans un tableau `Variant`, appliquer les règles en mémoire, puis restituer un journal d'anomalies (numéro de ligne, type d'anomalie, détail). Lire cellule par cellule ralentit fortement le traitement dès que le volume augmente. Le `Scripting.Dictionary` permet de tester l'existence d'une clé sans reparcourir la table. Son fonctionnement est détaillé dans l'article sur [les dictionnaires VBA et la performance](/blog/les-dictionnaires-vba-scriptingdictionary-pour-la-performance).

Le premier bloc contrôle l'unicité d'une clé et l'existence d'un code dans un référentiel :

```vba
Option Explicit

' Normalise une clé : espaces, casse et type ne doivent pas créer de faux écarts
Public Function NormaliserCle(ByVal valeur As Variant) As String
    If IsError(valeur) Then
        NormaliserCle = "#ERREUR"
    Else
        ' Chr$(160) : espace insécable, que Trim$ ne retire pas
        NormaliserCle = UCase$(Trim$(Replace(CStr(valeur), Chr$(160), " ")))
    End If
End Function

' Unicité de la clé + existence du code dans le référentiel (clés déjà normalisées)
Public Function ControlerCles(ByVal donnees As Variant, ByVal colCle As Long, _
        ByVal colRef As Long, ByVal referentiel As Object) As Collection
    Dim anomalies As Collection, vus As Object
    Dim i As Long, cle As String, codeRef As String
    On Error GoTo GestionErreur
    Set anomalies = New Collection
    Set vus = CreateObject("Scripting.Dictionary")
    For i = LBound(donnees, 1) To UBound(donnees, 1)
        cle = NormaliserCle(donnees(i, colCle))
        codeRef = NormaliserCle(donnees(i, colRef))
        If Len(cle) = 0 Then
            anomalies.Add Array(i, "Clé vide", "")
        ElseIf vus.Exists(cle) Then
            anomalies.Add Array(i, "Doublon", "1re occurrence : ligne " & vus(cle))
        Else
            vus.Add cle, i
        End If
        If Not referentiel.Exists(codeRef) Then anomalies.Add Array(i, "Code inconnu", codeRef)
    Next i
    Set ControlerCles = anomalies
Sortie:
    Set vus = Nothing
    Exit Function
GestionErreur:
    Debug.Print "ControlerCles : " & Err.Description
    Set ControlerCles = Nothing
    Resume Sortie
End Function
```

Trois points comptent. Le référentiel doit être chargé avec des clés passées par la même fonction `NormaliserCle`, sinon « ab12 » et « AB12 » seront jugés différents. Les numéros de ligne renvoyés sont relatifs au tableau : ajoutez le décalage de l'en-tête pour pointer la bonne ligne de la feuille. Enfin, l'appelant doit tester `Is Nothing` avant d'exploiter le résultat.

## Comment rapprocher deux sources de données sans faux écarts ?

Le rapprochement multi-sources est le contrôle le plus délicat. Les deux sources n'ont pas la même granularité : une ligne par commande d'un côté, une ligne par livraison de l'autre. Comparer ligne à ligne produit donc une avalanche de faux écarts. La bonne approche consiste à agréger par clé, puis à comparer les totaux avec une tolérance, car l'arithmétique en virgule flottante et les arrondis comptables ne donnent jamais une égalité stricte.

Ce second bloc se place dans le même module et réutilise `NormaliserCle` :

```vba
' Totalise les montants par clé normalisée (plusieurs lignes possibles par clé)
Private Function AgregerParCle(ByVal donnees As Variant) As Object
    Dim totaux As Object, i As Long, cle As String
    Set totaux = CreateObject("Scripting.Dictionary")
    For i = LBound(donnees, 1) To UBound(donnees, 1)
        cle = NormaliserCle(donnees(i, 1))
        If Len(cle) > 0 And VarType(donnees(i, 2)) = vbDouble Then
            totaux(cle) = totaux(cle) + donnees(i, 2)
        End If
    Next i
    Set AgregerParCle = totaux
End Function

' Compare deux sources (colonne 1 = clé, colonne 2 = montant)
Public Function Rapprocher(ByVal srcA As Variant, ByVal srcB As Variant, _
        ByVal tolerance As Double) As Collection
    Dim ecarts As Collection, totA As Object, totB As Object, cle As Variant
    On Error GoTo GestionErreur
    Set ecarts = New Collection
    Set totA = AgregerParCle(srcA)
    Set totB = AgregerParCle(srcB)
    For Each cle In totA.Keys
        If Not totB.Exists(cle) Then
            ecarts.Add Array(cle, "Absent de B", totA(cle))
        ElseIf Abs(totA(cle) - totB(cle)) > tolerance Then
            ecarts.Add Array(cle, "Écart de montant", totA(cle) - totB(cle))
        End If
    Next cle
    For Each cle In totB.Keys
        If Not totA.Exists(cle) Then ecarts.Add Array(cle, "Absent de A", totB(cle))
    Next cle
    Set Rapprocher = ecarts
Sortie:
    Set totA = Nothing: Set totB = Nothing
    Exit Function
GestionErreur:
    Debug.Print "Rapprocher : " & Err.Description
    Set Rapprocher = Nothing
    Resume Sortie
End Function
```

L'algorithme vérifie dans les deux sens : une clé présente seulement dans B est une anomalie aussi grave qu'un écart de montant. Notez qu'`AgregerParCle` ignore les montants saisis en texte. Ces lignes doivent être signalées par un contrôle de format exécuté avant le rapprochement, sinon l'écart existe sans être expliqué. Lisez les plages avec `.Value2` : un montant au format monétaire est alors bien reconnu comme un nombre.

## Comment écrire le journal des anomalies ?

Les fonctions précédentes renvoient des collections. Il reste à les lancer et à écrire le résultat dans une feuille que l'on peut filtrer. Cette macro contrôle le tableau `tblCommandes` à partir des codes de `tblArticles` :

```vba
Public Sub LancerControles()
    Dim commandes As ListObject
    Dim codes As ListObject
    Dim journal As Worksheet
    Dim referentiel As Object
    Dim anomalies As Collection
    Dim cellule As Range
    Dim i As Long

    On Error GoTo GestionErreur
    Set commandes = ThisWorkbook.Worksheets("Commandes").ListObjects("tblCommandes")
    Set codes = ThisWorkbook.Worksheets("Articles").ListObjects("tblArticles")
    Set journal = ThisWorkbook.Worksheets("Journal")
    If commandes.DataBodyRange Is Nothing Then Exit Sub

    ' Le référentiel passe par la même normalisation que les données
    Set referentiel = CreateObject("Scripting.Dictionary")
    For Each cellule In codes.ListColumns("Code").DataBodyRange.Cells
        referentiel(NormaliserCle(cellule.Value2)) = True
    Next cellule

    Set anomalies = ControlerCles(commandes.DataBodyRange.Value2, _
                                  commandes.ListColumns("Numéro").Index, _
                                  commandes.ListColumns("Code").Index, referentiel)
    If anomalies Is Nothing Then Err.Raise vbObjectError + 1, , "Contrôle interrompu."

    journal.Range("A2:D" & journal.Rows.Count).ClearContents
    For i = 1 To anomalies.Count
        journal.Cells(i + 1, 1).Value = Now
        journal.Cells(i + 1, 2).Value = anomalies(i)(0) + commandes.HeaderRowRange.Row
        journal.Cells(i + 1, 3).Value = anomalies(i)(1)
        journal.Cells(i + 1, 4).Value = anomalies(i)(2)
    Next i
    MsgBox anomalies.Count & " anomalie(s) dans le journal.", vbInformation
    Exit Sub

GestionErreur:
    MsgBox "Contrôle impossible : " & Err.Description, vbCritical
End Sub
```

Le numéro de ligne du tableau est converti en numéro de ligne de la feuille grâce à la position de l'en-tête. Le lecteur du journal va ainsi directement au bon endroit. Un bouton suffit pour relancer le contrôle après correction.

## Quels pièges éviter avant de se lancer ?

- **Corriger au lieu de signaler** : une macro qui « répare » les données masque le problème à la source. Journalisez, puis laissez un humain trancher, ou documentez chaque correction automatique.
- **Des règles implicites** : avant d'écrire du code, faites valider chaque règle par le métier, par écrit. Un algorithme ne peut pas être plus juste que la règle qu'il applique.
- **Les types mélangés** : un code « 0123 » stocké en texte dans un fichier et en nombre dans l'autre devient « 123 ». La normalisation des clés doit traiter ce cas explicitement.
- **Les plages d'une seule cellule** : `Range.Value` sur une cellule unique ne renvoie pas un tableau. Le cas se présente avec une table d'une seule ligne et d'une seule colonne. Testez `IsArray` avant d'appeler les fonctions.
- **L'absence de traçabilité** : datez le journal, conservez les versions des sources contrôlées et la valeur de tolérance utilisée. Un contrôle qu'on ne peut pas rejouer n'a pas de valeur en audit.
- **Le choix de l'outil** : si le besoin se limite à nettoyer et fusionner des extractions, Power Query peut suffire. Le VBA prend l'avantage quand les règles sont nombreuses, conditionnelles ou doivent produire un journal exploitable.

Sur des données importantes, définir ces règles demande plus de temps que les programmer. C'est l'objet du service de [contrôle et vérification de données](/services/controle-donnees-excel-vba). Pour comparer simplement deux fichiers sans macro, voyez d'abord [comparer deux fichiers Excel](/blog/comparer-deux-fichiers-excel).

## Conclusion

Un contrôle de cohérence efficace repose sur peu de choses : des règles métier explicites, des clés normalisées, un traitement en mémoire avec des dictionnaires et un journal d'anomalies traçable. Les deux algorithmes présentés couvrent l'unicité, l'intégrité référentielle et le rapprochement, qui sont les contrôles les plus rentables. Quand les volumes, le nombre de sources ou les exigences d'audit rendent ces règles difficiles à maintenir en interne, mieux vaut se faire accompagner.