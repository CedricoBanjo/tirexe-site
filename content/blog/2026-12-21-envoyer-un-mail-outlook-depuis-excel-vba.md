---
title: "Envoyer un mail Outlook depuis Excel en VBA : méthode fiable"
date: "2026-12-21"
updated: "2026-12-26"
slug: "envoyer-un-mail-outlook-depuis-excel-vba"
description: "Envoyer un mail Outlook depuis Excel en VBA : code complet, envoi à une liste avec suivi et reprise, signature conservée, et le nouvel Outlook."
service: "automatisation-reporting-excel"
---

# Envoyer un mail Outlook depuis Excel en VBA : méthode fiable

Pour envoyer un mail Outlook depuis Excel en VBA, la macro pilote Outlook via `CreateObject("Outlook.Application")`. Elle crée un message avec `CreateItem(0)`, renseigne le destinataire, l'objet, le corps et les pièces jointes, puis appelle `.Send` pour l'envoyer ou `.Display` pour l'afficher avant envoi. Cela ne fonctionne qu'avec Outlook classique installé sur le poste : le nouvel Outlook ne se pilote pas en VBA.

## Pourquoi automatiser les envois Outlook depuis Excel ?

Le cas typique est celui d'un reporting mensuel. Le fichier est produit, puis découpé par entité, et chaque destinataire reçoit sa version par mail, envoyée à la main. Ce sont les envois qui posent problème : mauvaise pièce jointe, destinataire oublié, version de la veille envoyée par erreur, aucune trace de ce qui est parti.

Automatiser l'envoi règle ces trois points. La liste de diffusion vit dans un tableau, la macro applique toujours la même règle, et chaque ligne reçoit un statut horodaté. L'enjeu n'est pas seulement de gagner du temps : c'est la traçabilité, et la capacité à confier la tâche à quelqu'un d'autre sans perte de qualité.

## Ce qu'il faut vérifier avant de se lancer

Plusieurs points bloquent souvent ce type de projet en grand groupe. Mieux vaut les valider en amont.

- **La version d'Outlook.** Le nouvel Outlook pour Windows ne peut pas être piloté par une macro. Une macro qui fonctionne sur Outlook classique échoue sur un poste migré. La bonne nouvelle est récente : [Microsoft a annoncé le 16 décembre 2026](https://mc.merill.net/message/MC1594989) que l'Outlook classique restera pris en charge jusqu'en 2035 au moins, et qu'aucune bascule automatique n'aura lieu en mars 2027. C'est l'administrateur de l'entreprise qui décide de la date : demandez-lui ce qui est prévu chez vous.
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

La seconde brique parcourt une liste de diffusion. Placez-la dans un tableau structuré `tblEnvois`, avec quatre colonnes : `Adresse`, `Entité`, `Fichier` et `Statut`.

Le statut est écrit **juste après chaque envoi**, et non à la fin. Si la macro s'arrête au quarantième mail, on sait lesquels sont partis, et une nouvelle exécution reprend là où elle s'était arrêtée : les lignes déjà marquées « Envoyé » sont sautées. C'est la protection la plus importante, car un mail parti ne se rattrape pas.

```vba
' Envoie un mail par ligne de tblEnvois et note le résultat aussitôt.
' En mode contrôle, les mails s'affichent sans partir.
Public Sub EnvoyerListe(ByVal modeControle As Boolean)
    Dim tableau As ListObject
    Dim colAdresse As Long, colEntite As Long
    Dim colFichier As Long, colStatut As Long
    Dim ligne As Range
    Dim adresse As String, corps As String
    Dim nbReussis As Long, nbEchecs As Long
    Dim i As Long

    Set tableau = ThisWorkbook.Worksheets("Envois").ListObjects("tblEnvois")
    If tableau.DataBodyRange Is Nothing Then Exit Sub
    colAdresse = tableau.ListColumns("Adresse").Index
    colEntite = tableau.ListColumns("Entité").Index
    colFichier = tableau.ListColumns("Fichier").Index
    colStatut = tableau.ListColumns("Statut").Index

    For i = 1 To tableau.ListRows.Count
        Set ligne = tableau.ListRows(i).Range

        ' .Text ne provoque pas d'erreur, même si la cellule affiche #N/A
        If Left$(ligne.Cells(1, colStatut).Text, 6) <> "Envoyé" Then
            adresse = Trim$(ligne.Cells(1, colAdresse).Text)
            corps = "<p>Bonjour,</p><p>Veuillez trouver ci-joint le reporting " & _
                    ligne.Cells(1, colEntite).Text & ".</p>"

            If InStr(adresse, "@") = 0 Then
                ligne.Cells(1, colStatut).Value = "Adresse invalide"
                nbEchecs = nbEchecs + 1
            ElseIf EnvoyerMailOutlook(adresse, "Reporting mensuel", corps, _
                        ligne.Cells(1, colFichier).Text, modeControle) Then
                ligne.Cells(1, colStatut).Value = IIf(modeControle, "Contrôlé ", _
                    "Envoyé ") & Format$(Now, "dd/mm/yyyy hh:nn")
                nbReussis = nbReussis + 1
            Else
                ligne.Cells(1, colStatut).Value = "Échec"
                nbEchecs = nbEchecs + 1
            End If
        End If
    Next i

    MsgBox nbReussis & " mail(s) traité(s), " & nbEchecs & " échec(s).", vbInformation
End Sub

Public Sub ControlerEnvois()
    EnvoyerListe modeControle:=True
End Sub

Public Sub LancerEnvois()
    If MsgBox("Envoyer les mails pour de bon ?", vbYesNo + vbExclamation) = vbYes Then
        EnvoyerListe modeControle:=False
    End If
End Sub
```

Reliez un bouton à chacune des deux dernières macros. Commencez toujours par « Contrôler », avec trois ou quatre lignes : chaque mail affiché ouvre une fenêtre. Pour le mois suivant, videz la colonne `Statut`.

Agrandissez la colonne `Adresse` si besoin : `.Text` renvoie ce qui est affiché, et une colonne trop étroite peut afficher des `###` pour un nombre ou une date. Pour une adresse ou un chemin, le texte est complet.

## Quels sont les pièges courants ?

- **La signature disparaît.** Affecter `.HTMLBody` écrase la signature par défaut. La parade consiste à appeler `.Display` d'abord, puis à écrire `.HTMLBody = corpsHtml & .HTMLBody` : le contenu existant contient alors la signature.
- **Les chemins réseau.** Un lecteur mappé (`P:\`) n'existe pas forcément sur tous les postes. Préférez un chemin UNC (`\\serveur\partage\...`).
- **Le mauvais fichier joint.** Construisez le chemin par formule à partir du nom de l'entité, et ajoutez dans le nom du fichier le mois concerné. Un fichier du mois précédent devient alors introuvable au lieu d'être envoyé par erreur.
- **« Envoyé » ne veut pas dire « reçu ».** `.Send` place le message dans la boîte d'envoi. Un mail refusé par le serveur du destinataire revient dans la boîte de réception, pas dans Excel.
- **L'enchaînement avec la production du fichier.** L'envoi n'est qu'une étape. Si le fichier joint est généré par la même macro, contrôlez qu'il est complet avant de l'envoyer. La démarche est décrite dans l'article sur [l'automatisation d'un reporting mensuel en VBA](/blog/comment-automatiser-un-reporting-mensuel-excel-en-vba).

## VBA, Power Automate ou autre chose ?

Le VBA est pertinent quand le traitement part d'Excel et qu'un utilisateur lance l'envoi depuis son poste avec Outlook classique. Le mail est alors la dernière étape d'une chaîne qui consolide, calcule et génère les documents. Si l'envoi doit tourner sans poste allumé, ou si l'entreprise migre vers le nouvel Outlook, un flux serveur comme Power Automate devient plus durable. Le choix dépend donc moins de la technique que de l'environnement cible et de la personne qui maintiendra la solution.

Quand l'envoi s'inscrit dans un processus complet (génération des fichiers, contrôles, diffusion programmée), il gagne à être conçu comme tel. C'est l'objet d'une démarche d'[automatisation du reporting et des processus récurrents](/services/automatisation-reporting-excel), où chaque étape est tracée et testable.

## En résumé

Une fonction d'envoi isolée, un mode affichage pour la recette, une liste dans un tableau et un statut écrit après chaque envoi : cette base couvre l'essentiel des besoins. Vérifiez d'abord la version d'Outlook et les règles de sécurité de votre poste, ce sont elles qui décident de la faisabilité. Si vous avez déjà des macros d'envoi et que votre entreprise prévoit de passer au nouvel Outlook, une [reprise de ces macros](/services/reprise-macros-vba) s'anticipe. Et si les envois sont critiques, partent vers des destinataires externes ou doivent survivre à une migration d'Outlook, mieux vaut vous faire accompagner pour concevoir une solution maintenable.