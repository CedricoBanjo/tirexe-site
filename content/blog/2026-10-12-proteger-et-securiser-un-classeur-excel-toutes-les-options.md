---
title: "Protéger et sécuriser un classeur Excel : les options"
date: "2026-10-12"
updated: "2026-12-26"
slug: "proteger-et-securiser-un-classeur-excel-toutes-les-options"
description: "Protéger une feuille, un classeur ou un fichier Excel : ce que chaque option protège vraiment, le code VBA utile et les limites à connaître."
service: "application-excel-sur-mesure"
---

# Protéger et sécuriser un classeur Excel : les options

Excel propose plusieurs protections qui n'ont pas le même but. La protection de feuille évite les erreurs de manipulation, elle n'arrête pas une personne déterminée. Seul le mot de passe à l'ouverture, qui chiffre le fichier, protège réellement le contenu. Voici laquelle choisir, comment l'installer, et ce qu'elle ne fait pas.

## Quelle protection pour quel besoin ?

| Besoin | Option | Niveau réel |
|---|---|---|
| Éviter d'écraser une formule | Protéger la feuille | Garde-fou |
| Empêcher d'ajouter ou de renommer des feuilles | Protéger la structure du classeur | Garde-fou |
| Masquer le code des macros | Mot de passe du projet VBA | Garde-fou |
| Empêcher la lecture par un tiers | Chiffrer avec mot de passe | Solide, si le mot de passe l'est |
| Choisir qui peut lire ou modifier | Droits sur SharePoint ou OneDrive | Solide |
| Signaler une version définitive | Marquer comme final | Simple indication |

[Microsoft le précise](https://support.microsoft.com/fr-fr/office/protéger-une-feuille-de-calcul-3179efdb-1285-4d49-a9c3-f4ca36276de6) : la protection de feuille n'est pas conçue comme une fonction de sécurité. Ne laissez donc jamais des salaires ou des marges dans une feuille simplement masquée et protégée d'un fichier que vous diffusez.

## Protéger une feuille en laissant la saisie possible

Par défaut, **toutes** les cellules sont verrouillées. Protéger la feuille sans rien préparer la rend inutilisable. L'ordre est le suivant :

1. Sélectionnez les cellules de saisie, Ctrl+1, onglet Protection, décochez **Verrouillée**.
2. Donnez-leur une couleur de fond, toujours la même, pour que chacun sache où écrire.
3. Révision > Protéger la feuille. Cochez ce que vous autorisez.

Deux autorisations trompent souvent :

- **Trier** ne fonctionne que si toutes les cellules à trier sont déverrouillées. Cocher la case ne suffit pas.
- **Utiliser le filtre automatique** permet de changer un filtre existant, pas d'en créer un. Posez les filtres avant de protéger.

## Protéger par macro

La macro suivante prépare et protège une feuille en une fois. Le mot de passe est passé en paramètre, pour ne pas être répété dans tout le code.

```vba
Option Explicit

' Verrouille toute la feuille, sauf la zone de saisie.
Public Sub ProtegerSaisie(ByVal feuille As Worksheet, _
                          ByVal zoneSaisie As Range, _
                          ByVal motDePasse As String)
    feuille.Unprotect Password:=motDePasse
    feuille.Cells.Locked = True
    zoneSaisie.Locked = False

    feuille.Protect Password:=motDePasse, _
                    UserInterfaceOnly:=True, _
                    AllowFiltering:=True, _
                    AllowFormattingColumns:=True
End Sub
```

`UserInterfaceOnly:=True` bloque l'utilisateur mais laisse les macros écrire. Ce réglage **n'est pas enregistré dans le fichier** : à la réouverture, les macros sont bloquées elles aussi. Il faut donc relancer la protection dans l'événement `Workbook_Open`.

## Pourquoi mon tableau ne s'agrandit-il plus ?

Sur une feuille protégée, un [tableau structuré](/blog/les-tableaux-structures-excel-pourquoi-les-utiliser-systematiquement) n'accepte plus de nouvelle ligne, même si ses cellules sont déverrouillées, et souvent même par macro avec `UserInterfaceOnly`. Il faut retirer la protection le temps de l'ajout, et garantir son retour même en cas d'erreur :

```vba
Option Explicit

Public Sub AjouterLigneProtegee(ByVal tableau As ListObject, _
                                ByVal valeurs As Variant, _
                                ByVal motDePasse As String)
    Dim feuille As Worksheet
    Dim ligne As ListRow
    Dim messageErreur As String

    Set feuille = tableau.Parent
    feuille.Unprotect Password:=motDePasse

    On Error Resume Next
    Set ligne = tableau.ListRows.Add
    If Err.Number = 0 Then ligne.Range.Value = valeurs
    messageErreur = Err.Description
    On Error GoTo 0

    ' Exécuté dans tous les cas : la feuille ne reste jamais ouverte
    feuille.Protect Password:=motDePasse, UserInterfaceOnly:=True, _
                    AllowFiltering:=True

    If Len(messageErreur) > 0 Then
        Err.Raise vbObjectError + 1, , "Ajout impossible : " & messageErreur
    End If
End Sub
```

Le paramètre `valeurs` reçoit un tableau du même nombre d'éléments que de colonnes, par exemple `Array(Date, "Alpha", 1200)`. Un [formulaire de saisie](/blog/userform-excel-vba) est le complément naturel de cette procédure.

## Protéger la structure et le code

**La structure.** Révision > Protéger le classeur empêche d'ajouter, supprimer, déplacer ou renommer des feuilles. Très utile quand des macros cherchent une feuille par son nom.

**Les feuilles de paramètres.** Masquées par le menu, elles se réaffichent d'un clic droit. Avec `Worksheets("Parametres").Visible = xlSheetVeryHidden`, elles n'apparaissent plus dans la liste. Elles restent accessibles à qui ouvre l'éditeur VBA.

**Le code VBA.** Dans l'éditeur : Outils > Propriétés de VBAProject > Protection. Cela évite les modifications par curiosité. N'y écrivez pas pour autant un mot de passe de base de données : considérez que tout ce qui est dans le code est lisible.

## Chiffrer le fichier

Fichier > Informations > Protéger le classeur > Chiffrer avec mot de passe. Le contenu devient illisible sans le mot de passe. Trois règles :

- une phrase longue plutôt qu'un mot court avec des symboles ;
- un mot de passe transmis par un autre canal que le fichier ;
- une copie du mot de passe dans un gestionnaire de l'entreprise. **S'il est perdu, le fichier l'est aussi** : Microsoft ne peut pas le retrouver.

Un fichier chiffré ne peut pas être coédité en ligne, et complique les automatisations. Pour un usage interne, les droits d'accès du dossier SharePoint ou OneDrive sont plus pratiques : on sait qui a accès, on peut retirer un droit, et l'historique des versions permet de revenir en arrière.

## Ce que la protection ne remplace pas

- **Des sauvegardes.** La protection n'empêche ni la suppression ni la corruption du fichier.
- **Des contrôles de saisie.** Une cellule déverrouillée accepte n'importe quoi. La [validation des données](/blog/validation-des-donnees-excel-controler-les-saisies-utilisateurs) prend le relais.
- **Une vraie gestion des droits par personne.** Si chacun ne doit voir que ses lignes, un classeur unique n'est pas le bon support. Séparez les fichiers ou passez à une base de données.

## En résumé

Protection de feuille contre les maladresses, chiffrement ou droits d'accès contre la lecture : ne demandez pas à la première de faire le travail des seconds. Dans un [outil Excel partagé](/services/application-excel-sur-mesure), ces réglages se pensent dès le départ avec les formulaires et les macros, et c'est un bon sujet à confier à un développeur si des données sensibles sont en jeu.
