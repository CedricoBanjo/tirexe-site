---
title: "Validation des données Excel : contrôler les saisies"
date: "2026-10-19"
updated: "2026-12-26"
slug: "validation-des-donnees-excel-controler-les-saisies-utilisateurs"
description: "Validation des données Excel : règles prêtes à copier (dates, codes, doublons), collage qui contourne le contrôle, et code VBA pour le rattraper."
service: "controle-donnees-excel-vba"
---

# Validation des données Excel : contrôler les saisies

La validation des données (Données > Validation des données) refuse une valeur au moment où on la tape : une date hors période, un code inconnu, un montant négatif. C'est le contrôle le plus simple et le moins cher d'Excel. Il a une faille importante : un copier-coller passe à travers. Voici les règles utiles, puis la façon de combler cette faille.

## Les règles les plus utiles

Sélectionnez les cellules, par exemple B2:B500, puis Données > Validation des données. Les types « Liste », « Date » et « Nombre entier » se règlent sans formule. Pour le reste, choisissez **Personnalisé**, avec une formule écrite pour la première cellule :

| Règle | Formule |
|---|---|
| Pas de doublon | `=NB.SI($A$2:$A$500;A2)=1` |
| Code de 6 caractères | `=NBCAR(A2)=6` |
| Code « AB-1234 » | `=ET(NBCAR(A2)=7;STXT(A2;3;1)="-";ESTNUM(DROITE(A2;4)*1))` |
| Pas d'espace avant ou après | `=A2=SUPPRESPACE(A2)` |
| Date de fin après le début | `=C2>=B2` |
| Jour ouvré | `=JOURSEM(B2;2)<=5` |
| Total qui ne dépasse pas 100 % | `=SOMME($D$2:$D$10)<=1` |

Pour une date, fixez deux bornes réalistes plutôt que « après le 01/01/2000 » : `=AUJOURDHUI()-365` et `=AUJOURDHUI()+365` rattrapent les fautes de frappe sur l'année.

Attention à la case **Ignorer si vide**, cochée par défaut : si une cellule citée dans la formule est vide, Excel accepte n'importe quelle valeur. Pour exiger une date de début avant la date de fin, décochez-la et écrivez `=ET(B2<>"";C2>=B2)`.

## Un message qui aide vraiment

L'onglet « Alerte d'erreur » est trop souvent laissé vide. Le message par défaut ne dit pas quoi corriger. Écrivez la règle et un exemple : « Code article sur 6 caractères, par exemple A10245 ».

Trois styles existent :

- **Arrêt** : la valeur est refusée. À garder pour ce qui casserait un calcul.
- **Avertissement** : l'utilisateur peut confirmer. Adapté aux valeurs rares mais possibles.
- **Informations** : simple rappel.

Trop de blocages poussent à contourner l'outil. Bloquez ce qui est faux, avertissez sur ce qui est étonnant.

## Pourquoi des valeurs interdites passent-elles quand même ?

La validation n'agit que sur la **frappe au clavier**. Elle ne réagit pas :

- à un copier-coller, qui en plus **efface la règle** de la cellule de destination ;
- à une valeur écrite par une macro ;
- au résultat d'une formule qui change ;
- aux données présentes avant la création de la règle.

Pour retrouver les valeurs fautives : Données > flèche à côté de Validation des données > **Entourer les données non valides**. Excel les entoure en rouge. L'outil ne trouve cependant rien dans une cellule dont la règle a été effacée par un collage.

## Contrôler aussi les collages, avec VBA

L'événement `Worksheet_Change` réagit à la frappe comme au collage. Le code suivant se place dans le module de la feuille (clic droit sur l'onglet > Visualiser le code). Il vérifie que chaque code saisi en colonne B existe dans le tableau `tblArticles`, et colore ceux qui sont inconnus.

```vba
Option Explicit

Private Sub Worksheet_Change(ByVal Target As Range)
    Dim zone As Range
    Dim cellule As Range
    Dim nbInconnus As Long

    ' Seulement les cellules modifiées qui sont dans la zone contrôlée
    Set zone = Intersect(Target, Me.Range("B2:B5000"))
    If zone Is Nothing Then Exit Sub

    For Each cellule In zone.Cells
        If CodeAccepte(cellule.Value) Then
            cellule.Interior.ColorIndex = xlNone
        Else
            cellule.Interior.Color = RGB(248, 203, 173)
            nbInconnus = nbInconnus + 1
        End If
    Next cellule

    If nbInconnus > 0 Then
        MsgBox nbInconnus & " code(s) inconnu(s), signalé(s) en couleur.", _
               vbExclamation
    End If
End Sub

Private Function CodeAccepte(ByVal valeur As Variant) As Boolean
    Dim codes As Range

    If IsError(valeur) Then Exit Function
    If Len(Trim$(CStr(valeur))) = 0 Then
        CodeAccepte = True          ' une cellule effacée n'est pas une erreur
        Exit Function
    End If

    Set codes = ThisWorkbook.Worksheets("Articles") _
                .ListObjects("tblArticles").ListColumns("Code").DataBodyRange
    If codes Is Nothing Then Exit Function

    CodeAccepte = Not IsError(Application.Match(valeur, codes, 0))
End Function
```

Trois choix méritent une explication :

- **chaque cellule modifiée est examinée**, pas seulement la première. Un collage de 200 lignes est contrôlé en entier ;
- **la valeur n'est pas effacée.** Supprimer ce que l'utilisateur vient de coller fait perdre du travail, et Ctrl+Z ne fonctionne plus après une macro. On signale, on laisse corriger ;
- **le code ne modifie aucune valeur**, il ne se relance donc pas lui-même. Si vous ajoutez une correction automatique, encadrez-la avec `Application.EnableEvents = False` puis `True`, y compris en cas d'erreur.

## Et si les données viennent d'un fichier ?

Un import ne passe pas par la saisie. Il faut alors un contrôle après coup, qui lit toute la table et produit une liste d'anomalies : ligne, valeur, règle non respectée. Le principe et le code sont décrits dans [contrôle de cohérence des données](/blog/controle-de-coherence-des-donnees-excel).

## Où placer les listes de référence ?

Dans une feuille dédiée, sous forme de [tableaux structurés](/blog/les-tableaux-structures-excel-pourquoi-les-utiliser-systematiquement), jamais tapées directement dans la boîte de dialogue. Une liste écrite « Oui;Non;En cours » dans la règle doit être modifiée cellule par cellule le jour où un statut s'ajoute. La méthode complète se trouve dans [créer un menu déroulant dynamique](/blog/creer-un-menu-deroulant-dynamique-dans-excel).

## En résumé

La validation native bloque les fautes de frappe, une macro rattrape les collages, un contrôle global vérifie les imports. Ces trois niveaux se complètent. Si votre fichier alimente la paie, la production ou un reporting, faites construire ces règles avec un spécialiste du [contrôle des données](/services/controle-donnees-excel-vba) : la difficulté est moins dans le code que dans la définition de ce qui est acceptable.
