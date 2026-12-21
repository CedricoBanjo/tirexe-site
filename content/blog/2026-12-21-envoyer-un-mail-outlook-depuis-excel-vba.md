---
title: "Envoyer un mail Outlook depuis Excel en VBA : méthode fiable"
date: "2026-12-21"
slug: "envoyer-un-mail-outlook-depuis-excel-vba"
description: "Envoyer un mail Outlook depuis Excel en VBA : code commenté, envoi en liste avec suivi, pièges de sécurité et limites du nouvel Outlook."
service: "automatisation-reporting-excel"
---

# Envoyer un mail Outlook depuis Excel en VBA : méthode fiable

Pour envoyer un mail Outlook depuis Excel en VBA, la macro pilote Outlook via `CreateObject("Outlook.Application")`. Elle crée un message avec `CreateItem(0)`, renseigne le destinataire, l'objet, le corps et les pièces jointes, puis appelle `.Send` pour l'envoyer ou `.Display` pour l'afficher avant envoi. Cela ne fonctionne qu'avec Outlook classique installé sur le poste : le nouvel Outlook ne se pilote pas en VBA.

## Pourquoi automatiser les envois Outlook depuis Excel ?

Le cas typique est celui d'un reporting mensuel. Le fichier est produit, puis découpé par entité, et chaque destinataire reçoit sa version par mail, envoyée à la main. Ce sont les envois qui posent problème : mauvaise pièce jointe, destinataire oublié, version de la veille envoyée par erreur, aucune trace de ce qui est parti.

Automatiser l'envoi règle ces trois points. La liste de diffusion vit dans un tableau, la macro applique toujours la même règle, et chaque ligne reçoit un statut horodaté. L'enjeu n'est pas seulement de gagner du temps : c'est la traçabilité, et la capacité à confier la tâche à quelqu'un d'autre sans perte de qualité.

## Ce qu'il faut vérifier avant de se lancer

Plusieurs points bloquent souvent ce type de projet en grand groupe. Mieux vaut les valider en amont.

- **La version d'Outlook.** Le nouvel Outlook pour Windows n'expose pas le modèle objet COM. Une macro qui fonctionne sur Outlook classique échoue sur un poste migré. Vérifiez la trajectoire de votre DSI sur ce sujet avant d'investir.
- **Les règles de sécurité.** Selon la configuration de l'antivirus et des stratégies de groupe, Outlook peut afficher une alerte d'accès programmatique, voire bloquer l'envoi.
- **Le compte d'envoi.** Par défaut, le mail part du compte principal du profil. Pour envoyer depuis une boîte partagée, il faut les droits « Envoyer de la part de » et la propriété `SentOnBehalfOfName`.
- **Les limites du serveur.** Exchange applique des quotas d'envoi. Une macro n'est pas un outil d'emailing de masse.

## Comment envoyer un mail Outlook depuis Excel en VBA ?

La première brique est une fonction unique, réutilisable, qui renvoie `True` ou `False`. Elle utilise la liaison tardive (`CreateObject`) plutôt qu'une référence à la bibliothèque Outlook. Le fichier reste ainsi portable entre des postes équipés de versions d'Office différentes.

```vba
Option Explicit

Private Const OL_MAIL_ITEM As Long = 0

' Crée un mail Outlook ; l'affiche (contrôle) ou l'envoie directement.
Public Function EnvoyerMailOutlook(ByVal destinataire As String, ByVal objet As String, _
        ByVal corpsHtml As String, Optional ByVal cheminPieceJointe As String = "", _
        Optional ByVal afficherSeulement As Boolean = True) As Boolean
    Dim appOutlook As Object
    Dim messageMail As Object

    On Error GoTo GestionErreur
    Set appOutlook = CreateObject("Outlook.Application")
    Set messageMail = appOutlook.CreateItem(OL_MAIL_ITEM)

    With messageMail
        .To = destinataire
        .Subject = objet
        .HTMLBody = corpsHtml
        If Len(cheminPieceJointe) > 0 Then
            If Len(Dir(cheminPieceJointe)) = 0 Then _
                Err.Raise vbObjectError + 513, , "Pièce jointe introuvable : " & cheminPieceJointe
            .Attachments.Add cheminPieceJointe
        End If
        If afficherSeulement Then .Display Else .Send
    End With
    EnvoyerMailOutlook = True

Sortie:
    Set messageMail = Nothing
    Set appOutlook = Nothing
    Exit Function

GestionErreur:
    Debug.Print "EnvoyerMailOutlook [" & destinataire & "] : " & Err.Description
    EnvoyerMailOutlook = False
    Resume Sortie
End Function
```

Trois choix méritent une explication :

- **Le paramètre `afficherSeulement` vaut `True` par défaut.** En phase de recette, chaque mail s'ouvre à l'écran au lieu de partir. On ne passe en envoi direct qu'une fois la liste validée.
- **Le contrôle de la pièce jointe se fait avant l'ajout.** Un fichier absent déclenche une erreur explicite plutôt qu'un mail envoyé sans son contenu.
- **La macro n'appelle pas `.Quit` sur Outlook.** Fermer Outlook juste après `.Send` peut laisser des messages bloqués dans la boîte d'envoi.

## Comment envoyer un mail à une liste de destinataires depuis Excel ?

La seconde brique parcourt la liste de diffusion. Elle charge la plage en mémoire en une seule lecture, écarte les adresses invalides et les doublons avec un `Scripting.Dictionary`, puis écrit tous les statuts en une seule opération. Le principe du dictionnaire est détaillé dans l'article sur [les dictionnaires VBA et la performance](/blog/les-dictionnaires-vba-scriptingdictionary-pour-la-performance).

```vba
' Colonnes attendues : 1 = adresse, 2 = entité, 3 = chemin de la pièce jointe.
' Le statut est écrit dans la colonne immédiatement à droite de la plage.
Public Function EnvoyerCampagne(ByVal plageListe As Range, ByVal objet As String, _
        ByVal afficherSeulement As Boolean) As Long
    Dim donnees As Variant, statuts() As String
    Dim dejaTraites As Object
    Dim i As Long, nbEnvoyes As Long
    Dim adresse As String, entite As String

    On Error GoTo GestionErreur
    donnees = plageListe.Value
    ReDim statuts(1 To UBound(donnees, 1), 1 To 1)
    Set dejaTraites = CreateObject("Scripting.Dictionary")
    dejaTraites.CompareMode = vbTextCompare

    For i = 1 To UBound(donnees, 1)
        adresse = Trim$(CStr(donnees(i, 1)))
        entite = CStr(donnees(i, 2))
        If InStr(adresse, "@") = 0 Then
            statuts(i, 1) = "Adresse invalide"
        ElseIf dejaTraites.Exists(adresse) Then
            statuts(i, 1) = "Doublon ignoré"
        Else
            dejaTraites.Add adresse, i
            If EnvoyerMailOutlook(adresse, objet & " - " & entite, "<p>Bonjour,</p><p>Veuillez trouver ci-joint le reporting " _
                    & entite & ".</p>", CStr(donnees(i, 3)), afficherSeulement) Then
                statuts(i, 1) = "OK " & Format$(Now, "dd/mm/yyyy hh:nn")
                nbEnvoyes = nbEnvoyes + 1
            Else
                statuts(i, 1) = "Échec (voir fenêtre Exécution)"
            End If
        End If
    Next i
    plageListe.Columns(1).Offset(0, plageListe.Columns.Count).Value = statuts

Sortie:
    EnvoyerCampagne = nbEnvoyes
    Set dejaTraites = Nothing
    Exit Function
GestionErreur:
    MsgBox "Erreur pendant la campagne : " & Err.Description, vbExclamation
    Resume Sortie
End Function
```

Si la liste est un tableau structuré nommé `tblEnvois` avec une quatrième colonne « Statut », on passe uniquement les trois premières colonnes :

`EnvoyerCampagne(Feuil1.ListObjects("tblEnvois").DataBodyRange.Resize(, 3), "Reporting mensuel", True)`

Le statut tombe alors dans la colonne « Statut ». Le nombre renvoyé correspond aux mails envoyés, ou affichés en mode contrôle.

## Quels sont les pièges courants ?

- **La signature disparaît.** Affecter `.HTMLBody` écrase la signature par défaut. La parade classique consiste à appeler `.Display` d'abord, puis à concaténer son texte devant le `.HTMLBody` existant, qui contient alors la signature.
- **Les cellules en erreur.** Un `#N/A` dans la colonne adresse fait échouer `CStr`. Le gestionnaire interrompt alors la campagne. Nettoyez la liste en amont, ou ajoutez un test `IsError` si la source n'est pas maîtrisée.
- **Les chemins réseau.** Un lecteur mappé (`P:\`) n'existe pas forcément sur tous les postes. Préférez un chemin UNC (`\\serveur\partage\...`).
- **Les envois non tracés.** Sans colonne de statut, impossible de savoir ce qui est parti après un plantage en cours de boucle. C'est pour cela que l'écriture du statut fait partie du code, et non d'une option.
- **L'enchaînement avec la production du fichier.** L'envoi n'est qu'une étape. Si le fichier joint est généré par la même macro, contrôlez qu'il est complet avant de l'envoyer. La démarche est décrite dans l'article sur [l'automatisation d'un reporting mensuel en VBA](/blog/comment-automatiser-un-reporting-mensuel-excel-en-vba).

## VBA, Power Automate ou autre chose ?

Le VBA est pertinent quand le traitement part d'Excel et qu'un utilisateur lance l'envoi depuis son poste avec Outlook classique. Le mail est alors la dernière étape d'une chaîne qui consolide, calcule et génère les documents. Si l'envoi doit tourner sans poste allumé, ou si l'entreprise migre vers le nouvel Outlook, un flux serveur comme Power Automate devient plus durable. Le choix dépend donc moins de la technique que de l'environnement cible et de la personne qui maintiendra la solution.

Quand l'envoi s'inscrit dans un processus complet (génération des fichiers, contrôles, diffusion programmée), il gagne à être conçu comme tel. C'est l'objet d'une démarche d'[automatisation du reporting et des processus récurrents](/services/automatisation-reporting-excel), où chaque étape est tracée et testable.

## En résumé

Une fonction d'envoi isolée, un mode affichage pour la recette, une liste lue en mémoire et un statut par ligne : cette base couvre l'essentiel des besoins. Vérifiez d'abord la version d'Outlook et les règles de sécurité de votre poste, ce sont elles qui décident de la faisabilité. Si les envois sont critiques, partent vers des destinataires externes ou doivent survivre à une migration d'Outlook, mieux vaut vous faire accompagner pour concevoir une solution maintenable.