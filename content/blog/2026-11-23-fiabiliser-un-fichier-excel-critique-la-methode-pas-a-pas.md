---
title: "Fichier Excel critique : la méthode pour le fiabiliser"
date: "2026-11-23"
updated: "2026-12-26"
slug: "fiabiliser-un-fichier-excel-critique-la-methode-pas-a-pas"
description: "Fiabiliser un fichier Excel critique : les signes qui alertent, une macro d'audit à copier, les contrôles à ajouter et l'ordre dans lequel procéder."
service: "controle-donnees-excel-vba"
---

# Fichier Excel critique : la méthode pour le fiabiliser

Un fichier Excel est critique quand une erreur dedans aurait des conséquences réelles : un chiffre faux présenté à la direction, une commande en trop, une paie inexacte. Pour le fiabiliser, on procède dans cet ordre : comprendre ce qu'il fait, séparer données et calculs, ajouter des contrôles visibles, tracer, documenter. On n'ajoute aucune fonction nouvelle avant d'avoir terminé.

## Votre fichier est-il un risque ?

Comptez les réponses « oui » :

- Une seule personne sait vraiment comment il fonctionne.
- Il circule en plusieurs versions, avec des noms comme « final_v3 ».
- Il contient des feuilles masquées dont personne ne connaît le rôle.
- On y trouve des `#REF!` ou `#N/A` auxquels tout le monde est habitué.
- Des liaisons vers d'autres classeurs demandent une mise à jour à l'ouverture.
- Un chiffre est corrigé à la main après chaque utilisation.
- Personne n'a comparé son résultat à une autre source depuis longtemps.

À partir de trois, le fichier mérite l'examen qui suit. Le dernier point, à lui seul, justifie de commencer par une vérification du total.

## Étape 1 : savoir ce que contient le classeur

Faites une copie, et travaillez dessus. Cette macro dresse l'état des lieux du classeur actif dans un nouveau classeur, sans rien modifier :

```vba
Option Explicit

' État des lieux du classeur actif : feuilles, formules, erreurs, liaisons.
Public Sub AuditerClasseur()
    Dim cible As Workbook
    Dim sortie As Worksheet
    Dim feuille As Worksheet
    Dim liens As Variant
    Dim ligne As Long
    Dim i As Long

    Set cible = ActiveWorkbook
    Set sortie = Workbooks.Add.Worksheets(1)
    sortie.Range("A1:E1").Value = Array("Feuille", "Affichage", _
        "Formules", "Dont en erreur", "Nombres saisis")
    ligne = 2

    For Each feuille In cible.Worksheets
        sortie.Cells(ligne, 1).Value = feuille.Name
        sortie.Cells(ligne, 2).Value = IIf(feuille.Visible = xlSheetVisible, _
                                           "Visible", "Masquée")
        If feuille.ProtectContents Then
            sortie.Cells(ligne, 3).Value = "Feuille protégée"
        Else
            sortie.Cells(ligne, 3).Value = Compter(feuille, xlCellTypeFormulas, 23)
            sortie.Cells(ligne, 4).Value = Compter(feuille, xlCellTypeFormulas, xlErrors)
            sortie.Cells(ligne, 5).Value = Compter(feuille, xlCellTypeConstants, xlNumbers)
        End If
        ligne = ligne + 1
    Next feuille

    liens = cible.LinkSources(xlExcelLinks)
    If IsArray(liens) Then
        For i = LBound(liens) To UBound(liens)
            sortie.Cells(ligne, 1).Value = "Liaison"
            sortie.Cells(ligne, 2).Value = liens(i)
            ligne = ligne + 1
        Next i
    End If

    sortie.Columns("A:E").AutoFit
End Sub

' SpecialCells provoque une erreur quand il n'y a aucune cellule : on renvoie 0.
Private Function Compter(ByVal feuille As Worksheet, _
                         ByVal typeCellule As Long, _
                         ByVal valeurs As Long) As Double
    On Error Resume Next
    Compter = feuille.Cells.SpecialCells(typeCellule, valeurs).CountLarge
End Function
```

La valeur 23 demande toutes les formules, quel que soit leur résultat. Une feuille de calcul qui contient beaucoup de nombres saisis au milieu des formules est suspecte : quelqu'un a probablement remplacé une formule par une valeur « pour dépanner ». Pour les repérer à l'œil, Formules > Afficher les formules montre les formules à la place des résultats.

Complétez avec ce que la macro ne voit pas : qui utilise le fichier, à quel moment, et à quoi sert chaque résultat. Si le classeur contient des macros, la même démarche s'applique au code : voir [par où commencer une reprise de macros](/blog/faire-reprendre-des-macros-vba-existantes-par-ou-commencer).

## Étape 2 : séparer données, calculs et restitution

- **Données** : des tables brutes, en [tableaux structurés](/blog/les-tableaux-structures-excel-pourquoi-les-utiliser-systematiquement), sans formule ni mise en page.
- **Paramètres** : taux, seuils et dates dans une feuille unique, avec un nom pour chacun.
- **Calculs** : des formules identiques sur toute une colonne. Une exception au milieu d'une colonne est presque toujours une erreur.
- **Restitution** : ce que les lecteurs voient, sans aucun calcul caché.

Protégez ensuite les feuilles de calcul, et laissez modifiables les seules cellules de saisie.

## Étape 3 : ajouter des contrôles visibles

Un bon contrôle affiche 0 ou « OK » quand tout va bien, et se voit de loin sinon. Créez une feuille « Contrôles », avec une ligne par vérification :

| Contrôle | Formule |
|---|---|
| Total du reporting = total de la source | `=ARRONDI(SOMME(Reporting!B:B)-SOMME(Donnees!B:B);2)` |
| Aucun doublon de numéro | `=NBVAL(tblCde[N°])-NBVAL(UNIQUE(tblCde[N°]))` |
| Aucune date manquante | `=NB.VIDE(tblCde[Date])` |
| Aucune cellule en erreur | `=SOMMEPROD(--ESTERREUR(Reporting!A1:H200))` |
| Aucun code inconnu | `=SOMMEPROD(--(NB.SI(tblArt[Code];tblCde[Code])=0))` |

UNIQUE demande Excel 2021 ou plus récent. Ajoutez en haut du fichier une cellule qui résume tout : `=SI(SOMMEPROD(ABS(B2:B6))=0;"Contrôles OK";"À VÉRIFIER")`. Affichez-la aussi sur la page que reçoivent les lecteurs.

Pour les règles plus riches, comme la comparaison de deux sources, la version VBA est décrite dans [contrôle de cohérence des données](/blog/controle-de-coherence-des-donnees-excel).

## Étape 4 : tracer et sauvegarder

- **Un journal** des traitements : date, utilisateur, fichier importé, nombre de lignes, résultat des contrôles.
- **Un seul emplacement** pour le fichier, avec l'historique des versions de SharePoint ou OneDrive. Fini les copies par mail.
- **Des mois figés** : une fois publié, un résultat est archivé en valeurs, pour pouvoir expliquer plus tard ce qui avait été diffusé.
- **Des macros qui s'arrêtent franchement** : une erreur affiche un message clair. `On Error Resume Next` sur une longue procédure est la recette d'un résultat faux et silencieux.

## Étape 5 : documenter et tester

Une page suffit : à quoi sert le fichier, d'où viennent les données, comment le mettre à jour, que faire si un contrôle est rouge, qui prévenir. Placez-la dans la première feuille du classeur, pas dans un document séparé que personne n'ouvrira.

Gardez aussi un jeu de test : quelques lignes dont le résultat est connu, avec au moins un cas tordu, comme une valeur négative, un doublon ou une date vide. Rejouez-le après chaque modification.

Le meilleur test de la documentation : demandez à un collègue de produire le résultat seul, pendant que l'auteur se tait.

## Quand Excel n'est-il plus le bon support ?

Trois signes : plusieurs personnes doivent saisir en même temps, les droits doivent varier selon la personne, ou l'historique complet de chaque modification est exigé. Une [base Access ou SQL](/services/access-sql-excel-vba), avec Excel comme interface, répond à ces besoins sans tout changer pour les utilisateurs.

## En résumé

Copier, auditer, séparer, contrôler, tracer, documenter. Les contrôles visibles apportent le plus pour le moins d'effort : commencez par comparer un total à sa source, dès aujourd'hui. Si le fichier pilote des décisions importantes et que personne n'ose plus y toucher, faites-vous accompagner pour mettre en place un [contrôle automatique des données](/services/controle-donnees-excel-vba) avant la prochaine échéance, plutôt qu'après l'incident.
