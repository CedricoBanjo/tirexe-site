---
title: "Reprise de macros VBA : par où commencer"
date: "2026-11-09"
updated: "2026-12-26"
slug: "faire-reprendre-des-macros-vba-existantes-par-ou-commencer"
description: "Reprise de macros VBA dont l'auteur est parti : sécuriser le fichier, inventorier le code, repérer ce qui bloquera, corriger sans changer les résultats."
service: "reprise-macros-vba"
---

# Reprise de macros VBA : par où commencer

Pour reprendre des macros écrites par quelqu'un d'autre, on ne commence pas par le code. On met d'abord de côté une copie et un résultat de référence, on dresse l'inventaire, puis on corrige par petites étapes en comparant à chaque fois. Cette méthode évite le pire scénario : une macro « nettoyée » qui donne un chiffre différent sans que personne s'en aperçoive.

## Faut-il réécrire ou reprendre l'existant ?

La tentation est de repartir de zéro. C'est souvent une erreur, car le code contient des règles jamais écrites ailleurs : un arrondi, une exclusion, un client traité à part. Une réécriture sans inventaire les fait disparaître, et l'écart n'apparaît que des semaines plus tard.

La réécriture se défend dans trois cas : le code fait moins de quelques dizaines de lignes, le besoin a complètement changé, ou plus personne ne peut dire si le résultat actuel est juste. Dans le dernier cas, le vrai travail est de redéfinir la règle, pas de programmer.

## Étape 1 : sécuriser l'existant

Avant toute lecture du code :

- copiez le classeur dans un dossier daté, en lecture seule ;
- gardez **un jeu de données réel et le résultat produit** par la version actuelle. C'est la référence qui prouvera que rien n'a changé ;
- notez qui utilise l'outil, quand, et quels fichiers il lit ou écrit ;
- demandez ce que les utilisateurs corrigent à la main après la macro. Cette liste dit souvent où sont les vrais défauts.

C'est aussi le point de départ pour [fiabiliser un fichier Excel critique](/blog/fiabiliser-un-fichier-excel-critique-la-methode-pas-a-pas).

## Étape 2 : dresser l'inventaire du code

Cette macro crée un classeur avec la liste des modules, leur taille, et les références du projet. Elle demande d'activer « Accès approuvé au modèle d'objet du projet VBA » dans Fichier > Options > Centre de gestion de la confidentialité > Paramètres des macros. Désactivez l'option ensuite.

```vba
Option Explicit

' Inventaire du classeur actif, écrit dans un nouveau classeur.
Public Sub InventorierProjet()
    Dim cible As Workbook
    Dim sortie As Worksheet
    Dim element As Object
    Dim ligne As Long

    Set cible = ActiveWorkbook
    If cible.VBProject.Protection = 1 Then
        MsgBox "Le projet VBA est protégé par mot de passe.", vbExclamation
        Exit Sub
    End If

    Set sortie = Workbooks.Add.Worksheets(1)
    sortie.Range("A1:C1").Value = Array("Élément", "Type", "Lignes ou état")
    ligne = 2

    For Each element In cible.VBProject.VBComponents
        sortie.Cells(ligne, 1).Value = element.Name
        sortie.Cells(ligne, 2).Value = TypeComposant(element.Type)
        sortie.Cells(ligne, 3).Value = element.CodeModule.CountOfLines
        ligne = ligne + 1
    Next element

    For Each element In cible.VBProject.References
        sortie.Cells(ligne, 2).Value = "Référence"
        If element.IsBroken Then
            sortie.Cells(ligne, 1).Value = element.GUID
            sortie.Cells(ligne, 3).Value = "MANQUANTE"
        Else
            sortie.Cells(ligne, 1).Value = element.Description
            sortie.Cells(ligne, 3).Value = "Présente"
        End If
        ligne = ligne + 1
    Next element

    sortie.Columns("A:C").AutoFit
End Sub

Private Function TypeComposant(ByVal numero As Long) As String
    Select Case numero
        Case 1: TypeComposant = "Module"
        Case 2: TypeComposant = "Module de classe"
        Case 3: TypeComposant = "Formulaire"
        Case Else: TypeComposant = "Feuille ou classeur"
    End Select
End Function
```

Complétez avec une recherche dans tout le projet (Ctrl+F, « Projet en cours ») sur ces mots : `Workbooks.Open`, `\\`, `C:\`, `Password`, `On Error Resume Next`, `Declare`. Vous trouverez les fichiers appelés, les chemins fixes, les mots de passe écrits en clair et les endroits où les erreurs sont étouffées.

## Étape 3 : repérer ce qui bloquera au prochain changement de poste

La plupart des macros anciennes ne tombent pas en panne toutes seules. Elles s'arrêtent quand l'environnement change :

- **Une référence manquante.** Dans l'éditeur, Outils > Références affiche « MANQUANT ». Le message d'erreur pointe alors vers une ligne sans rapport, souvent une fonction banale comme `Left` ou `Date`.
- **Des appels Windows sans `PtrSafe`.** Un code écrit pour Office 32 bits ne se compile pas dans Office 64 bits, la version installée par défaut aujourd'hui.
- **Du VBScript.** `CreateObject("VBScript.RegExp")` et les fichiers `.vbs` sont concernés par [son retrait progressif de Windows](https://devblogs.microsoft.com/microsoft365dev/how-to-prepare-vba-projects-for-vbscript-deprecation/). Les versions récentes de Microsoft 365 intègrent un objet RegExp directement dans VBA. `Scripting.Dictionary` n'est pas touché.
- **Un fichier reçu par mail ou téléchargé.** Excel bloque ses macros avec un bandeau rouge. Il faut le débloquer dans ses propriétés, ou le placer dans un emplacement approuvé.
- **Outlook.** Le nouvel Outlook ne peut pas être piloté par une macro : voir [envoyer un mail depuis Excel](/blog/envoyer-un-mail-outlook-depuis-excel-vba).

## Étape 4 : classer les défauts par gravité

| Priorité | Défaut | Conséquence |
|---|---|---|
| 1 | `On Error Resume Next` sur un long passage | Un résultat faux, sans message |
| 1 | Plage fixe comme `A2:A5000` | Les lignes suivantes sont oubliées |
| 1 | `ActiveSheet` ou `Range` sans feuille précisée | La macro peut lire la mauvaise feuille |
| 2 | Chemins et mots de passe dans le code | Panne au premier changement |
| 2 | Pas de `Option Explicit` | Une faute de frappe crée une variable vide |
| 3 | `Select` partout, boucles cellule par cellule | Lenteur |

Ce qui peut donner un chiffre faux sans prévenir passe avant ce qui est lent ou peu élégant.

## Étape 5 : corriger sans changer les résultats

On avance par petits lots, et on relance le jeu de référence après chacun :

1. Ajouter `Option Explicit` en tête de chaque module et compiler (Débogage > Compiler). Chaque arrêt révèle une variable oubliée.
2. Remplacer les plages fixes par des [tableaux structurés](/blog/les-tableaux-structures-excel-pourquoi-les-utiliser-systematiquement).
3. Sortir chemins et seuils dans une feuille « Paramètres ».
4. Donner un vrai traitement aux erreurs, avec un message qui dit quoi faire.
5. Écrire en commentaire chaque règle métier découverte, et la faire valider.

La vitesse vient ensuite, avec la lecture en mémoire et les [dictionnaires](/blog/les-dictionnaires-vba-scriptingdictionary-pour-la-performance). Les nouvelles fonctions viennent en dernier.

Si un résultat change, deux possibilités : votre correction a cassé quelque chose, ou elle a révélé une erreur ancienne. Dans le second cas, prévenez les utilisateurs **avant** de livrer.

## Quand faut-il quitter VBA ?

Pas à cause de son âge. VBA fonctionne toujours dans Excel pour Windows et Mac, et Microsoft n'a annoncé aucune date d'arrêt. On le quitte quand plusieurs personnes doivent saisir en même temps, quand les volumes dépassent ce qu'une feuille supporte, ou quand l'outil doit fonctionner dans un navigateur. Une [base Access ou SQL](/services/access-sql-excel-vba) derrière Excel est souvent une étape suffisante.

## En résumé

Une copie, un résultat de référence, un inventaire, puis des corrections que l'on peut vérifier une à une. Si l'outil est important, peu documenté et que personne en interne ne peut dire si ses résultats sont justes, faites-vous accompagner dès l'étape 1 : c'est la moins longue et la plus rentable. C'est l'objet d'une mission de [reprise de macros VBA](/services/reprise-macros-vba), dont le but est aussi de laisser un code que quelqu'un d'autre pourra reprendre à son tour.
