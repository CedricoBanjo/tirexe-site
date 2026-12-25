---
title: "UserForm Excel VBA : créer un formulaire professionnel"
date: "2026-12-07"
updated: "2026-12-26"
slug: "userform-excel-vba"
description: "Créer un UserForm Excel VBA fiable : listes, contrôle des saisies, virgule et dates, écriture dans un tableau. Code complet à adapter et pièges."
service: "application-excel-sur-mesure"
---

# UserForm Excel VBA : créer un formulaire professionnel

Un UserForm Excel VBA est une fenêtre de saisie personnalisée qui guide l'utilisateur, contrôle chaque valeur avant écriture et protège les données du classeur contre les erreurs de manipulation. Pour qu'il soit professionnel, il doit reposer sur trois principes : un référentiel structuré comme source des listes, une validation centralisée avant toute écriture, et un code séparé en fonctions courtes avec une gestion d'erreurs systématique. Le reste, l'ergonomie et la mise en forme, découle de ces fondations.

## Quand utiliser un UserForm Excel VBA plutôt qu'une feuille de saisie ?

Avant d'écrire une ligne de code, posez la question de l'enjeu. Un UserForm se justifie quand la saisie directe dans une feuille devient un risque :

- **Plusieurs utilisateurs** alimentent le même fichier, avec des niveaux de maîtrise d'Excel très différents.
- **Les règles métier sont croisées** : une quantité dépend d'un fournisseur, une date doit respecter un délai, un champ devient obligatoire selon un autre.
- **La donnée saisie alimente un calcul critique** : tarification, suivi budgétaire, pilotage de production.
- **La traçabilité compte** : on veut savoir que chaque ligne est passée par les mêmes contrôles.

À l'inverse, si la saisie se limite à quelques colonnes avec des listes simples, une [validation des données dans la feuille](/blog/validation-des-donnees-excel-controler-les-saisies-utilisateurs) suffit souvent. Elle se maintient sans compétence VBA, ce qui pèse lourd quand l'outil doit survivre au départ de son auteur.

Le vrai critère de décision est la maintenance : un UserForm ajoute du code, donc une dépendance. Il doit apporter un gain de fiabilité qui compense ce coût.

## Comment structurer le code d'un UserForm proprement ?

L'erreur la plus fréquente consiste à tout écrire dans l'événement `Click` du bouton Valider : chargement, contrôles, écriture, mise en forme. Le résultat fonctionne le premier jour, puis devient impossible à faire évoluer.

Une structure saine sépare les responsabilités :

- **Initialisation** : chargement des listes depuis un référentiel, valeurs par défaut.
- **Contrôle** : une fonction unique qui retourne vrai ou faux et la liste des anomalies.
- **Écriture** : une seule procédure qui enregistre la ligne, en une opération.

Les listes déroulantes doivent être alimentées par code depuis un [tableau structuré](/blog/les-tableaux-structures-excel-pourquoi-les-utiliser-systematiquement), jamais via la propriété `RowSource` pointant vers une plage figée. `RowSource` crée un lien fragile : une ligne insérée, une feuille renommée, et le formulaire affiche une liste tronquée sans aucun message.

Voici une initialisation qui lit la colonne d'un référentiel en mémoire, la dédoublonne avec un dictionnaire et verrouille la liste :

```vba
Option Explicit

' Dédoublonne une colonne via un tableau en mémoire et un dictionnaire
Private Function ListeUnique(ByVal plage As Range) As Variant
    Dim dicoValeurs As Object
    Dim donnees As Variant
    Dim i As Long
    Set dicoValeurs = CreateObject("Scripting.Dictionary")
    dicoValeurs.CompareMode = vbTextCompare
    If plage.Cells.Count = 1 Then
        ReDim donnees(1 To 1, 1 To 1)
        donnees(1, 1) = plage.Value
    Else
        donnees = plage.Value
    End If
    For i = LBound(donnees, 1) To UBound(donnees, 1)
        If Not IsError(donnees(i, 1)) Then
            If Len(Trim$(CStr(donnees(i, 1)))) > 0 Then
                If Not dicoValeurs.Exists(CStr(donnees(i, 1))) Then _
                    dicoValeurs.Add CStr(donnees(i, 1)), Empty
            End If
        End If
    Next i
    ListeUnique = dicoValeurs.Keys
    Set dicoValeurs = Nothing
End Function

Private Sub UserForm_Initialize()
    Dim tableRef As ListObject
    Dim fournisseurs As Variant
    On Error GoTo GestionErreur
    Set tableRef = ThisWorkbook.Worksheets("Referentiel").ListObjects("tblFournisseurs")
    If tableRef.DataBodyRange Is Nothing Then Err.Raise vbObjectError + 1, , "Référentiel fournisseurs vide."
    fournisseurs = ListeUnique(tableRef.ListColumns("Fournisseur").DataBodyRange)
    If UBound(fournisseurs) >= 0 Then Me.cboFournisseur.List = fournisseurs
    Me.cboFournisseur.Style = fmStyleDropDownList ' interdit la saisie libre
Sortie:
    Set tableRef = Nothing
    Exit Sub
GestionErreur:
    MsgBox "Initialisation impossible : " & Err.Description, vbCritical
    Resume Sortie
End Sub
```

Le style `fmStyleDropDownList` empêche l'utilisateur de taper une valeur absente du référentiel : c'est le contrôle le moins coûteux et le plus efficace. Pour aller plus loin sur l'objet dictionnaire et ses usages en recherche, voir l'article sur [Scripting.Dictionary pour la performance](/blog/les-dictionnaires-vba-scriptingdictionary-pour-la-performance).

## Comment contrôler les saisies d'un UserForm avant de les écrire ?

Le principe est simple : rien n'est écrit dans le classeur tant que l'ensemble du formulaire n'est pas valide. On évite ainsi les lignes à moitié remplies, pires qu'une absence de ligne car elles faussent silencieusement les calculs en aval.

Deux règles d'ergonomie comptent autant que les contrôles eux-mêmes :

- **Afficher toutes les anomalies en une fois**, pas une par une. L'utilisateur corrige tout, puis revalide.
- **Convertir explicitement les types** avant écriture. Une `TextBox` renvoie toujours du texte. Si vous écrivez ce texte tel quel, Excel l'interprète à l'américaine : « 12,5 » peut devenir 125 ou rester du texte que vos sommes ignorent, et « 03/04/2026 » peut devenir le 4 mars. `CDbl` et `CDate` appliquent les réglages du poste et règlent le problème.

```vba
' Retourne Vrai si la saisie est complète, sinon liste les anomalies
Private Function ControlerSaisie(ByRef messageErreur As String) As Boolean
    messageErreur = ""
    If Me.cboFournisseur.ListIndex = -1 Then messageErreur = messageErreur & "- Fournisseur obligatoire" & vbCrLf
    If Not IsNumeric(Me.txtQuantite.Value) Then
        messageErreur = messageErreur & "- Quantité numérique attendue" & vbCrLf
    ElseIf CDbl(Me.txtQuantite.Value) <= 0 Then
        messageErreur = messageErreur & "- Quantité strictement positive" & vbCrLf
    End If
    If Not IsDate(Me.txtDateLivraison.Value) Then messageErreur = messageErreur & "- Date de livraison invalide" & vbCrLf
    ControlerSaisie = (Len(messageErreur) = 0)
End Function

Private Sub btnValider_Click()
    Dim tableSaisies As ListObject
    Dim nouvelleLigne As ListRow
    Dim messageErreur As String
    Dim valeurs(1 To 1, 1 To 3) As Variant
    On Error GoTo GestionErreur
    If Not ControlerSaisie(messageErreur) Then
        MsgBox "Saisie incomplète :" & vbCrLf & messageErreur, vbExclamation
        GoTo Sortie
    End If
    valeurs(1, 1) = Me.cboFournisseur.Value
    valeurs(1, 2) = CDbl(Me.txtQuantite.Value)
    valeurs(1, 3) = CDate(Me.txtDateLivraison.Value)
    Set tableSaisies = ThisWorkbook.Worksheets("Saisies").ListObjects("tblCommandes")
    Set nouvelleLigne = tableSaisies.ListRows.Add
    nouvelleLigne.Range.Resize(1, 3).Value = valeurs ' écriture en une seule opération
    Unload Me
Sortie:
    Set nouvelleLigne = Nothing
    Set tableSaisies = Nothing
    Exit Sub
GestionErreur:
    MsgBox "Enregistrement impossible : " & Err.Description, vbCritical
    Resume Sortie
End Sub
```

Ce code suppose que les trois premières colonnes de `tblCommandes` sont, dans l'ordre, fournisseur, quantité et date. Si la feuille est protégée, l'ajout de ligne échoue : il faut la déprotéger, ajouter la ligne, puis la reprotéger. Le code se trouve dans [protéger un classeur Excel](/blog/proteger-et-securiser-un-classeur-excel-toutes-les-options).

## Quels pièges éviter avec un UserForm Excel ?

Ce sont rarement les fonctionnalités qui posent problème, mais les détails qui n'apparaissent qu'en production :

- **Les dates et le format régional.** `IsDate` et `CDate` s'appuient sur les paramètres régionaux du poste. Un « 03/04 » n'a pas le même sens partout. Pour un outil diffusé à l'international, préférez un contrôle calendrier ou trois listes jour, mois, année.
- **`Hide` au lieu de `Unload`.** Un formulaire masqué garde ses valeurs en mémoire ; à la réouverture, `Initialize` ne se relance pas et l'utilisateur retrouve l'ancienne saisie.
- **La saisie de plusieurs lignes à la suite.** `Unload Me` ferme le formulaire après chaque ligne. Pour une saisie en série, videz plutôt les champs et replacez le curseur sur le premier avec `Me.cboFournisseur.SetFocus`.
- **Le Mac.** Les formulaires s'affichent dans Excel pour Mac, mais on ne peut pas y créer ni modifier leur dessin. Testez si une partie des utilisateurs est sur Mac.
- **La croix de fermeture.** Sans gestion de l'événement `UserForm_QueryClose`, l'utilisateur peut fermer en plein traitement. Interceptez-la si une opération est en cours.
- **Le nom des contrôles.** `TextBox1`, `TextBox2`… rendent le code illisible pour celui qui le reprendra. Un préfixe par type (`txt`, `cbo`, `btn`) suffit.
- **Les références figées.** Noms de feuilles et de tables en dur dans dix procédures différentes : regroupez-les en constantes en tête de module.
- **L'affichage multi-écrans et le zoom Windows.** Un formulaire dessiné sur un grand écran peut déborder sur un portable. Testez sur le matériel réel des utilisateurs.

Avant de vous lancer, vérifiez aussi que le classeur sera bien enregistré en `.xlsm`, que les macros sont autorisées par la politique de sécurité de l'entreprise, et qu'une personne identifiée pourra maintenir le code. Ces points relèvent davantage de l'organisation que du VBA, mais ce sont eux qui décident de la durée de vie de l'outil.

## Ce qu'il faut retenir

Un UserForm professionnel ne se juge pas à son apparence mais à sa robustesse : liste alimentée par un référentiel, contrôles centralisés, écriture unique, erreurs interceptées. C'est la base de toute [application Excel sur mesure](/services/application-excel-sur-mesure) destinée à durer.

Pour un formulaire simple, ces principes suffisent à produire un outil fiable. Quand le formulaire devient le point d'entrée d'un processus critique, partagé entre plusieurs équipes et soumis à des règles métier évolutives, mieux vaut se faire accompagner par un développeur VBA expérimenté.