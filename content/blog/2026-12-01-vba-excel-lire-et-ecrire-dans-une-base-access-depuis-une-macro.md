---
title: "VBA Excel et Access : lire et écrire depuis une macro"
date: "2026-12-01"
slug: "vba-excel-lire-et-ecrire-dans-une-base-access-depuis-une-macro"
description: "VBA Excel et Access : lisez et écrivez dans une base depuis une macro, avec ADO, requêtes paramétrées et code robuste pour fiabiliser vos données."
---

# VBA Excel et Access : lire et écrire depuis une macro

Beaucoup de processus d'entreprise reposent sur un classeur Excel qui sert de base de données par défaut : historiques de contrôle qualité, suivis de chantier, données de production, budgets. Tant que le volume reste modeste, cela fonctionne. Puis les fichiers grossissent, plusieurs personnes saisissent en même temps, et les versions divergent. Connecter Excel à une [base Access](/services/access-sql-excel-vba) depuis une macro est souvent l'étape intermédiaire la plus pragmatique, avant un éventuel passage à SQL Server.

## Pourquoi passer par une base Access

Un classeur partagé n'offre ni intégrité des données, ni verrouillage fin des enregistrements, ni contraintes de clés. Deux utilisateurs peuvent écraser mutuellement leurs modifications, et une erreur de saisie dans une colonne se propage sans alerte. Une [validation des saisies](/blog/validation-des-donnees-excel-controler-les-saisies-utilisateurs) limite les dégâts, sans régler le fond.

Access apporte :

- des types de champs stricts et des clés primaires qui empêchent les doublons ;
- une gestion native des accès concurrents ;
- des requêtes SQL pour filtrer et agréger côté base, sans charger toutes les données dans Excel ;
- un fichier unique à sauvegarder, sur un partage réseau.

Excel reste l'interface que les utilisateurs connaissent : formulaires, tableaux de bord, exports. La base gère le stockage, la macro fait le lien.

## Les enjeux à anticiper

Avant d'écrire la moindre ligne, quelques points conditionnent la fiabilité de la solution :

- **Chemin et droits** : le fichier .accdb doit être accessible en lecture/écriture à tous les utilisateurs concernés, sinon l'erreur n'apparaît qu'en production.
- **Pilote OLE DB** : le fournisseur ACE doit être installé sur chaque poste, et sa version (32 ou 64 bits) doit correspondre à celle d'Office.
- **Requêtes paramétrées** : concaténer des valeurs saisies dans du SQL expose à des erreurs sur les apostrophes, et à l'injection SQL.
- **Maintenance** : une connexion mal fermée laisse un fichier .laccdb verrouillé et bloque les autres utilisateurs.

Le choix de la liaison tardive (`CreateObject`) évite de gérer les références ADO selon les postes, au prix de l'absence d'autocomplétion.

## Lire : un Recordset vers un tableau en mémoire

La lecture la plus efficace consiste à récupérer le résultat d'une requête avec `GetRows`, puis à l'écrire en une seule opération dans la feuille.

```vba
Option Explicit

Private Const PROVIDER As String = "Provider=Microsoft.ACE.OLEDB.12.0;Data Source="

' Lit une table Access et retourne un tableau 2D (lignes x colonnes)
Public Function LireTable(ByVal cheminBase As String, ByVal requeteSql As String) As Variant
    Dim cn As Object
    Dim rs As Object
    Dim donnees As Variant
    Dim resultat() As Variant
    Dim i As Long, j As Long

    On Error GoTo Sortie
    Set cn = CreateObject("ADODB.Connection")
    cn.Open PROVIDER & cheminBase
    Set rs = CreateObject("ADODB.Recordset")
    rs.Open requeteSql, cn, 0, 1          ' forward-only, lecture seule

    If Not rs.EOF Then
        donnees = rs.GetRows()            ' donnees(colonne, ligne)
        ReDim resultat(1 To UBound(donnees, 2) + 1, 1 To UBound(donnees, 1) + 1)
        For i = 0 To UBound(donnees, 2)
            For j = 0 To UBound(donnees, 1)
                resultat(i + 1, j + 1) = donnees(j, i)
            Next j
        Next i
        LireTable = resultat
    Else
        LireTable = Empty
    End If

Sortie:
    If Not rs Is Nothing Then If rs.State = 1 Then rs.Close
    If Not cn Is Nothing Then If cn.State = 1 Then cn.Close
    Set rs = Nothing
    Set cn = Nothing
    If Err.Number <> 0 Then LireTable = CVErr(xlErrValue)
End Function
```

Le résultat s'écrit ensuite d'un coup : `Range("A2").Resize(UBound(t, 1), UBound(t, 2)).Value = t`, après avoir vérifié que `t` n'est pas `Empty` ni une erreur.

## Écrire : une requête paramétrée

Pour l'écriture, on utilise un objet `ADODB.Command` avec des paramètres. Les valeurs ne sont jamais concaténées dans le SQL.

```vba
Option Explicit

Private Const PROVIDER As String = "Provider=Microsoft.ACE.OLEDB.12.0;Data Source="

' Insère une ligne dans la table Controles. Retourne True si succès.
Public Function InsererControle(ByVal cheminBase As String, _
        ByVal reference As String, ByVal valeur As Double) As Boolean
    Dim cn As Object
    Dim cmd As Object

    On Error GoTo Sortie
    Set cn = CreateObject("ADODB.Connection")
    cn.Open PROVIDER & cheminBase

    Set cmd = CreateObject("ADODB.Command")
    Set cmd.ActiveConnection = cn
    cmd.CommandText = "INSERT INTO Controles (Reference, Valeur) VALUES (?, ?)"
    cmd.Parameters.Append cmd.CreateParameter("p1", 200, 1, 50, reference)
    cmd.Parameters.Append cmd.CreateParameter("p2", 5, 1, , valeur)
    cmd.Execute

    InsererControle = True

Sortie:
    If Not cn Is Nothing Then If cn.State = 1 Then cn.Close
    Set cmd = Nothing
    Set cn = Nothing
End Function
```

Ici, 200 correspond à `adVarChar`, 5 à `adDouble` et 1 à `adParamInput`. La fonction renvoie `False` en cas d'échec, ce qui permet à l'appelant de prévenir l'utilisateur au lieu de laisser une saisie se perdre silencieusement.

## Ce qu'il faut verrouiller avant la mise en service

Pour un usage multi-utilisateurs, plusieurs points méritent un soin particulier : la journalisation des erreurs, le traitement des champs vides (`Null`), l'utilisation de transactions pour les écritures en lot, et une stratégie de sauvegarde de la base. Il faut aussi prévoir la limite d'Access : sa taille maximale et ses performances en accès concurrent intensif.

## En pratique

Une macro qui lit et écrit dans Access reste simple dans son principe, mais la robustesse tient aux détails : pilotes, droits, verrous, paramètres, erreurs. Mieux vaut se faire accompagner quand la base est partagée par de nombreux utilisateurs, ou quand les données qu'elle contient sont critiques pour l'activité.