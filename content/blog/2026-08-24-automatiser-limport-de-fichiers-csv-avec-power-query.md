---
title: "Automatiser l'import de fichiers CSV avec Power Query"
date: "2026-08-24"
updated: "2026-12-26"
slug: "automatiser-limport-de-fichiers-csv-avec-power-query"
description: "Importer tous les CSV d'un dossier dans Excel avec Power Query, sans les ouvrir un par un : accents, dates, nombres, et le pilotage par macro VBA."
service: "automatisation-reporting-excel"
---

# Automatiser l'import de fichiers CSV avec Power Query

Pour importer plusieurs fichiers CSV de même structure, placez-les dans un dossier et branchez Power Query sur ce dossier : Données > Obtenir des données > À partir d'un fichier > À partir d'un dossier. Chaque nouveau fichier déposé est ajouté à l'actualisation suivante. Aucune macro n'est nécessaire. VBA devient utile quand le fichier change de nom ou d'emplacement, ou quand l'import est une étape d'un traitement plus long.

## Pourquoi ne pas ouvrir un CSV par double-clic ?

Excel ouvre alors le fichier en devinant tout, et se trompe souvent :

- les codes `00123` perdent leurs zéros ;
- les longs numéros passent en notation scientifique, et leurs derniers chiffres sont perdus au-delà de quinze ;
- les accents deviennent illisibles si l'encodage n'est pas le bon ;
- tout reste dans une seule colonne si le séparateur ne correspond pas à celui du poste.

Si le fichier est ensuite enregistré, ces dégâts deviennent définitifs. Power Query lit le fichier sans le modifier et laisse choisir chaque réglage.

## Importer un dossier entier, étape par étape

1. Créez un dossier qui ne contient **que** les CSV à assembler.
2. Données > Obtenir des données > À partir d'un fichier > À partir d'un dossier.
3. Dans la fenêtre d'aperçu, cliquez sur **Combiner et transformer les données**.
4. Vérifiez l'origine du fichier (65001 pour UTF-8, 1252 pour un ancien logiciel Windows) et le délimiteur, le plus souvent le point-virgule en France.
5. Dans l'éditeur, fixez le type de chaque colonne, puis Fermer et charger.

Power Query ajoute une colonne `Source.Name` avec le nom du fichier d'origine. Gardez-la : elle permet de savoir d'où vient une ligne suspecte, et de compter les lignes par fichier.

Pour ignorer un fichier déposé par erreur, filtrez la liste **avant** l'étape de combinaison : extension égale à `.csv`, nom commençant par `ventes_`.

## Dates et nombres : préciser la langue du fichier

Un export anglais contient `1,234.50` et `12/31/2026`. Avec un poste français, la conversion échoue ou, pire, inverse le jour et le mois. Cliquez sur l'icône de type de la colonne, choisissez la dernière option, qui concerne les paramètres régionaux, puis le type et le pays du fichier. L'étape ressemble à ceci :

```
Table.TransformColumnTypes(Entetes, {{"Montant", type number}, {"Date", type date}}, "en-US")
```

Le résultat ne dépend alors plus du réglage de l'ordinateur qui ouvre le classeur.

## Que se passe-t-il quand la structure du CSV change ?

- **Une colonne est ajoutée.** L'assistant écrit parfois `Columns=12` dans la première étape. La treizième colonne est alors ignorée, sans message. Supprimez ce paramètre dans la barre de formule.
- **Une colonne est renommée.** La requête s'arrête avec un message clair. Corrigez le nom dans l'étape concernée.
- **L'ordre des colonnes change.** Pas de conséquence, à condition que la première ligne serve bien d'en-têtes : tout se fait par le nom.
- **Un fichier est vide.** Il n'ajoute aucune ligne. Un contrôle du nombre de lignes par fichier le révèle.

## Quand ajouter du VBA ?

Dans trois cas : le nom du fichier contient la date du jour, l'utilisateur doit choisir le fichier, ou la suite du traitement doit démarrer dès que l'import est fini. La méthode la plus robuste est de construire la requête une fois à la main, puis de n'en changer que le chemin.

La fonction suivante crée la requête si elle n'existe pas, ou met son texte à jour. Elle ne la supprime jamais, ce qui préserve le tableau et les formules qui en dépendent.

```vba
Option Explicit

' Crée ou met à jour une requête Power Query qui lit un fichier CSV.
' encodage : 65001 pour UTF-8, 1252 pour Windows.
Public Sub DefinirRequeteCsv(ByVal nomRequete As String, _
                             ByVal cheminFichier As String, _
                             Optional ByVal separateur As String = ";", _
                             Optional ByVal encodage As Long = 65001)
    Dim requete As WorkbookQuery
    Dim codeM As String

    If Len(Dir(cheminFichier)) = 0 Then
        Err.Raise vbObjectError + 1, , "Fichier introuvable : " & cheminFichier
    End If

    codeM = "let" & vbCrLf & _
            "    Source = Csv.Document(File.Contents(""" & cheminFichier & """), " & _
            "[Delimiter=""" & separateur & """, Encoding=" & encodage & ", " & _
            "QuoteStyle=QuoteStyle.Csv])," & vbCrLf & _
            "    Entetes = Table.PromoteHeaders(Source, [PromoteAllScalars=true])" & vbCrLf & _
            "in" & vbCrLf & _
            "    Entetes"

    On Error Resume Next
    Set requete = ThisWorkbook.Queries(nomRequete)
    On Error GoTo 0

    If requete Is Nothing Then
        ThisWorkbook.Queries.Add Name:=nomRequete, Formula:=codeM
    Else
        requete.Formula = codeM
    End If
End Sub
```

Dans une chaîne VBA, chaque guillemet du code M se double. `QuoteStyle.Csv` gère les retours à la ligne placés entre guillemets, fréquents dans les champs « commentaire ».

## Charger le résultat dans une feuille

La requête seule ne remplit rien. Cette seconde procédure crée le tableau la première fois, et se contente de l'actualiser ensuite :

```vba
Option Explicit

' Charge une requête dans un tableau, ou l'actualise s'il existe déjà.
' Le nom de la requête ne doit contenir ni espace ni accent.
Public Sub ChargerRequete(ByVal nomRequete As String, ByVal cible As Range)
    Dim tableau As ListObject

    On Error Resume Next
    Set tableau = cible.Worksheet.ListObjects(nomRequete)
    On Error GoTo 0

    If tableau Is Nothing Then
        Set tableau = cible.Worksheet.ListObjects.Add( _
            SourceType:=xlSrcExternal, _
            Source:="OLEDB;Provider=Microsoft.Mashup.OleDb.1;" & _
                    "Data Source=$Workbook$;Location=" & nomRequete, _
            Destination:=cible)
        tableau.QueryTable.CommandType = xlCmdSql
        tableau.QueryTable.CommandText = "SELECT * FROM [" & nomRequete & "]"
        tableau.Name = nomRequete
    End If

    ' Attendre la fin du chargement avant de rendre la main
    tableau.QueryTable.Refresh BackgroundQuery:=False
End Sub
```

Et l'appel, avec un choix de fichier et un message clair en cas de problème :

```vba
Option Explicit

Public Sub ImporterVentes()
    Dim fichier As Variant

    fichier = Application.GetOpenFilename("Fichiers CSV (*.csv), *.csv")
    If VarType(fichier) = vbBoolean Then Exit Sub   ' bouton Annuler

    On Error GoTo Echec
    DefinirRequeteCsv "Ventes", CStr(fichier)
    ChargerRequete "Ventes", ThisWorkbook.Worksheets("Import").Range("A1")
    MsgBox "Import terminé.", vbInformation
    Exit Sub

Echec:
    MsgBox "Import interrompu : " & Err.Description, vbExclamation
End Sub
```

Si vous ajoutez des étapes de nettoyage à la main dans l'éditeur, ne passez plus par `DefinirRequeteCsv` : elle remplacerait tout le code. Lisez plutôt le chemin dans une cellule nommée, comme expliqué dans [nettoyer des données avec Power Query](/blog/power-query-nettoyer-et-transformer-des-donnees-en-10-minutes).

## Contrôler l'import

Trois chiffres suffisent : le nombre de fichiers, le nombre de lignes par fichier et le total d'une colonne de montants. Comparez-les au logiciel d'origine. Power Query indique aussi le nombre d'erreurs sous le nom de la requête, dans le volet « Requêtes et connexions » : ces erreurs arrivent dans la feuille sous forme de cellules vides.

## En résumé

L'import par dossier couvre la majorité des besoins sans une ligne de code. VBA s'ajoute quand il faut choisir le fichier, enchaîner ou contrôler. Si l'import alimente chaque semaine un [reporting](/services/automatisation-reporting-excel) sur lequel des décisions sont prises, demandez à un développeur d'y intégrer les contrôles et un journal des fichiers traités.
