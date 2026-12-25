---
title: "VBA Excel et Access : lire et écrire depuis une macro"
date: "2026-12-01"
updated: "2026-12-26"
slug: "vba-excel-lire-et-ecrire-dans-une-base-access-depuis-une-macro"
description: "Connecter Excel à une base Access en VBA : code ADO pour lire et écrire, transaction, erreurs de fournisseur, et l'emplacement à éviter pour la base."
service: "access-sql-excel-vba"
---

# VBA Excel et Access : lire et écrire depuis une macro

Une macro Excel peut lire et écrire dans une base Access avec ADO, une bibliothèque présente sur tous les postes Windows. Excel reste l'écran que tout le monde connaît, Access garde les données : pas de doublons, plusieurs utilisateurs à la fois, un historique qui grossit sans ralentir le classeur. Voici le code pour lire, le code pour écrire sans risque, et les conditions à vérifier avant.

## Pourquoi mettre une base Access derrière Excel ?

Un classeur utilisé comme base de données pose toujours les mêmes problèmes : deux personnes l'ouvrent et l'une perd ses modifications, une colonne accepte n'importe quel type de valeur, l'historique finit par le rendre très lent.

Access apporte :

- des types stricts et des clés uniques, donc pas de doublon possible ;
- plusieurs utilisateurs en même temps, avec un verrou par enregistrement ;
- des requêtes qui filtrent **avant** l'envoi des données à Excel.

Si vous hésitez encore entre les deux, lisez d'abord [Excel ou Access](/blog/excel-ou-access).

## Que faut-il vérifier avant de commencer ?

- **Le fournisseur de données.** L'erreur « Le fournisseur n'est pas inscrit sur l'ordinateur local » signifie que le pilote ACE manque, ou que sa version (32 ou 64 bits) ne correspond pas à celle d'Office.
- **Les droits.** Chaque utilisateur doit pouvoir **modifier et créer** des fichiers dans le dossier de la base, car Access y crée un fichier de verrou `.laccdb`.
- **L'emplacement.** Un partage réseau local convient. Un dossier OneDrive ou SharePoint synchronisé, non : la base est copiée sur chaque poste et les versions se contredisent. Évitez aussi le Wi-Fi instable et le VPN, une coupure pendant une écriture peut abîmer le fichier.
- **Les limites.** [Une base Access](https://support.microsoft.com/en-us/office/access-specifications-0cf3c66f-9cf2-4e32-9568-98c1025bb47c) est limitée à 2 Go et à 255 utilisateurs simultanés sur le papier. En pratique, on passe à SQL Server bien avant, dès que quelques dizaines de personnes écrivent en même temps.

## Lire une table ou une requête

La méthode `CopyFromRecordset` écrit tout le résultat d'un coup. C'est la solution la plus rapide et la plus courte :

```vba
Option Explicit

Private Const FOURNISSEUR As String = _
    "Provider=Microsoft.ACE.OLEDB.12.0;Data Source="

' Écrit le résultat d'une requête à partir d'une cellule, titres compris.
' Renvoie le nombre de lignes lues. En cas d'échec, l'erreur est transmise.
Public Function ImporterRequete(ByVal cheminBase As String, _
                                ByVal requeteSql As String, _
                                ByVal cible As Range) As Long
    Dim cn As Object
    Dim rs As Object
    Dim i As Long
    Dim messageErreur As String

    On Error GoTo Fin
    Set cn = CreateObject("ADODB.Connection")
    cn.Open FOURNISSEUR & cheminBase
    Set rs = cn.Execute(requeteSql)

    cible.CurrentRegion.ClearContents
    For i = 0 To rs.Fields.Count - 1
        cible.Offset(0, i).Value = rs.Fields(i).Name
    Next i
    ImporterRequete = cible.Offset(1, 0).CopyFromRecordset(rs)

Fin:
    If Err.Number <> 0 Then messageErreur = Err.Description
    If Not rs Is Nothing Then
        If rs.State = 1 Then rs.Close
    End If
    If Not cn Is Nothing Then
        If cn.State = 1 Then cn.Close
    End If
    If Len(messageErreur) > 0 Then
        Err.Raise vbObjectError + 1, , "Lecture impossible : " & messageErreur
    End If
End Function
```

La connexion est fermée dans tous les cas, même après une erreur. C'est essentiel : une connexion oubliée garde le verrou et bloque les collègues. Quant à l'erreur, elle est transmise à la macro appelante, qui affiche le message :

```vba
Option Explicit

Public Sub ActualiserStock()
    Dim nb As Long

    On Error GoTo Echec
    nb = ImporterRequete("\\serveur\partage\stock.accdb", _
         "SELECT Reference, Depot, Quantite FROM Stock WHERE Quantite > 0", _
         ThisWorkbook.Worksheets("Stock").Range("A1"))
    MsgBox nb & " ligne(s) chargée(s).", vbInformation
    Exit Sub

Echec:
    MsgBox Err.Description, vbExclamation
End Sub
```

Demandez seulement les colonnes et les lignes utiles. Charger toute une table pour la filtrer ensuite dans Excel annule l'intérêt de la base. Pour une simple lecture sans logique particulière, Power Query sait aussi se connecter à Access, sans code.

## Écrire : des paramètres et une transaction

Deux règles pour l'écriture. **Ne jamais coller une valeur saisie dans le texte SQL** : un nom comme « L'Atelier » contient une apostrophe et casse la requête, et une saisie malveillante pourrait la détourner. **Grouper les lignes dans une transaction** : soit tout est enregistré, soit rien ne l'est.

```vba
' Enregistre plusieurs contrôles d'un coup : tout, ou rien.
' lignes : tableau à 3 colonnes (référence, date, valeur).
Public Sub EnregistrerControles(ByVal cheminBase As String, _
                                ByVal lignes As Variant)
    Dim cn As Object
    Dim cmd As Object
    Dim i As Long
    Dim enTransaction As Boolean
    Dim messageErreur As String

    On Error GoTo Fin
    Set cn = CreateObject("ADODB.Connection")
    cn.Open FOURNISSEUR & cheminBase

    Set cmd = CreateObject("ADODB.Command")
    Set cmd.ActiveConnection = cn
    cmd.CommandText = "INSERT INTO Controles (Reference, DateControle, Valeur) " & _
                      "VALUES (?, ?, ?)"
    ' 202 = texte, 7 = date, 5 = nombre ; le second 1 = paramètre d'entrée
    cmd.Parameters.Append cmd.CreateParameter("reference", 202, 1, 50)
    cmd.Parameters.Append cmd.CreateParameter("jour", 7, 1)
    cmd.Parameters.Append cmd.CreateParameter("valeur", 5, 1)

    cn.BeginTrans
    enTransaction = True
    For i = LBound(lignes, 1) To UBound(lignes, 1)
        cmd.Parameters(0).Value = CStr(lignes(i, 1))
        cmd.Parameters(1).Value = CDate(lignes(i, 2))
        cmd.Parameters(2).Value = CDbl(lignes(i, 3))
        cmd.Execute
    Next i
    cn.CommitTrans
    enTransaction = False

Fin:
    If Err.Number <> 0 Then
        messageErreur = Err.Description
        If i > 0 Then messageErreur = "ligne " & i & ", " & messageErreur
    End If
    If enTransaction Then cn.RollbackTrans
    If Not cn Is Nothing Then
        If cn.State = 1 Then cn.Close
    End If
    If Len(messageErreur) > 0 Then
        Err.Raise vbObjectError + 2, , "Rien n'a été enregistré : " & messageErreur
    End If
End Sub
```

Avec Access, les paramètres `?` sont lus **dans l'ordre**, le nom donné ne compte pas. Pour une cellule vide, passez `Null` au lieu de convertir : `CDate("")` provoque une erreur.

La procédure se place dans le même module que la fonction de lecture, dont elle réutilise la constante.

## Pourquoi mes données sont-elles en double ?

Parce que l'utilisateur a cliqué deux fois. La macro n'a aucun moyen de le deviner. La protection doit être **dans la base** : une clé unique sur la référence et la date, par exemple. La seconde insertion échoue alors avec un message, et la transaction annule tout proprement.

La même logique vaut pour toutes les règles importantes. Un contrôle dans le [formulaire Excel](/blog/userform-excel-vba) aide l'utilisateur, une contrainte dans la base protège les données.

## Avant la mise en service

- Une sauvegarde automatique quotidienne du fichier `.accdb`, avec plusieurs jours d'historique.
- Un compactage régulier (Outils de base de données > Compacter), car la base grossit même quand on supprime.
- Le chemin de la base dans une cellule nommée, pas dans le code.
- Un test à deux postes en même temps, avec l'un des deux qui laisse la fenêtre ouverte.

## En résumé

`CopyFromRecordset` pour lire, une commande avec paramètres dans une transaction pour écrire, une connexion toujours refermée, et des règles d'unicité dans la base elle-même. Le code tient en deux pages, la réussite dépend surtout de la structure des tables et de l'emplacement du fichier. Quand plusieurs équipes partagent la base, faites valider ces choix par un spécialiste d'[Access, SQL et Excel](/services/access-sql-excel-vba) avant d'y mettre des données que vous ne pouvez pas perdre.
