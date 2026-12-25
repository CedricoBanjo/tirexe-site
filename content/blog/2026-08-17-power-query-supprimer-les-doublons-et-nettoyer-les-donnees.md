---
title: "Power Query : supprimer les doublons et nettoyer les données"
date: "2026-08-17"
updated: "2026-12-26"
slug: "power-query-supprimer-les-doublons-et-nettoyer-les-donnees"
description: "Supprimer les doublons avec Power Query sans perdre la bonne ligne : casse, espaces, garder la plus récente, lister les doublons avant de les effacer."
service: "controle-donnees-excel-vba"
---

# Power Query : supprimer les doublons et nettoyer les données

Dans Power Query, sélectionnez la ou les colonnes qui identifient une ligne, puis clic droit > Supprimer les doublons. C'est rapide, mais deux détails faussent souvent le résultat : `Dupont` et `DUPONT` ne sont pas vus comme des doublons, et la ligne conservée n'est pas forcément celle que vous croyez. Voici comment maîtriser les deux.

## Qu'est-ce qu'un doublon dans votre fichier ?

La réponse dépend du métier, pas de l'outil :

- deux lignes **identiques sur toutes les colonnes** sont une répétition, qu'on peut supprimer ;
- deux lignes avec **le même identifiant mais des valeurs différentes** sont un conflit, qu'il faut arbitrer ;
- deux lignes avec **le même client et le même montant** peuvent être deux vraies opérations.

Écrivez la règle avant de cliquer : « une seule ligne par numéro de commande, la plus récente ».

## Voir les doublons avant de les supprimer

Commencez toujours par regarder. Sélectionnez la colonne clé, puis Accueil > Conserver les lignes > Conserver les doublons. La requête ne montre plus que les lignes concernées. Si les différences entre elles ont un sens, supprimez cette étape et réglez d'abord le problème.

Pour garder cette liste comme contrôle permanent, faites un clic droit sur la requête > Référence. Vous obtenez une seconde requête, branchée sur la première, que vous chargez dans une feuille « Doublons à vérifier ».

## Pourquoi Power Query laisse-t-il des doublons ?

Parce qu'il compare les textes au caractère près. La commande « Supprimer les doublons » d'Excel ignore les majuscules, Power Query non. Il faut donc normaliser la clé juste avant :

1. Transformer > Format > **Supprimer les espaces** (début et fin) ;
2. Transformer > Format > **Nettoyer** (retours à la ligne et caractères de contrôle) ;
3. Transformer > Format > **MAJUSCULES**.

« Supprimer les espaces » ne touche pas aux doubles espaces placés **au milieu** d'un texte, à la différence de la fonction SUPPRESPACE d'Excel. Une étape Remplacer les valeurs, de deux espaces vers un seul, règle le cas courant.

Si vous voulez conserver l'écriture d'origine, faites ces étapes sur une copie de la colonne : Ajouter une colonne > Dupliquer la colonne.

## Comment garder la ligne la plus récente ?

Le réflexe est de trier par date décroissante, puis de supprimer les doublons. Cela marche souvent, mais [Microsoft précise](https://learn.microsoft.com/fr-fr/powerquery-m/table-distinct) que rien ne garantit quelle ligne est conservée : Power Query peut réorganiser les étapes et ignorer le tri. Il faut le figer en mémoire :

```
let
    Source = Excel.CurrentWorkbook(){[Name="tblCommandes"]}[Content],
    Types = Table.TransformColumnTypes(Source, {{"Date", type date}}),
    Tri = Table.Buffer(Table.Sort(Types, {{"Date", Order.Descending}})),
    SansDoublon = Table.Distinct(Tri, {"Commande"})
in
    SansDoublon
```

`Table.Buffer` est la partie importante. Elle s'ajoute dans Accueil > Éditeur avancé, autour de l'étape de tri créée à la souris. Vérifiez le résultat sur deux ou trois commandes dont vous connaissez l'historique.

## Regrouper au lieu de supprimer

Quand les doublons portent une information, on la perd en les supprimant. Transformer > Regrouper par permet de garder une ligne par clé, avec la somme des quantités, la date la plus récente ou le nombre de lignes. Pour des livraisons partielles d'une même commande, c'est la bonne solution.

## Nettoyer le reste de la table

**Harmoniser les libellés.** « Oui », « O » et « yes » doivent devenir une seule valeur. Deux ou trois remplacements suffisent pour une petite liste. Au-delà, créez une table à deux colonnes (valeur trouvée, valeur voulue) et [fusionnez-la](/blog/fusionner-des-tables-avec-power-query-guide-pas-a-pas). Les corrections se font alors dans une feuille, sans toucher à la requête.

**Mettre les noms propres en forme.** Transformer > Format > Mettre en majuscules chaque mot. Attention aux sigles : « SNCF » devient « Sncf ».

**Isoler les erreurs.** Accueil > Conserver les lignes > Conserver les erreurs liste les lignes dont une valeur n'a pas pu être convertie. C'est essentiel, car dans la feuille Excel ces erreurs arrivent sous forme de cellules vides, donc invisibles. Évitez « Remplacer les erreurs par 0 » : vous transformeriez un problème visible en chiffre faux.

## Contrôler le résultat avec une macro

Power Query ne prévient pas si le nombre de doublons explose d'une semaine à l'autre. Une courte macro peut le faire. Elle suppose deux tableaux : `tblPropre`, le résultat, et `tblDoublons`, la liste de contrôle créée plus haut.

```vba
Option Explicit

' Actualise les deux requêtes, puis signale les doublons trouvés.
Public Sub ActualiserEtControler()
    Dim feuille As Worksheet
    Dim nbDoublons As Long

    On Error GoTo Echec
    Set feuille = ThisWorkbook.Worksheets("Controle")

    ' BackgroundQuery:=False : attendre la fin avant de lire le résultat
    feuille.ListObjects("tblDoublons").QueryTable.Refresh BackgroundQuery:=False
    ThisWorkbook.Worksheets("Donnees").ListObjects("tblPropre") _
        .QueryTable.Refresh BackgroundQuery:=False

    ' La première colonne contient la clé : on compte les cellules remplies
    With feuille.ListObjects("tblDoublons")
        If Not .DataBodyRange Is Nothing Then
            nbDoublons = Application.WorksheetFunction.CountA( _
                         .ListColumns(1).DataBodyRange)
        End If
    End With

    If nbDoublons > 0 Then
        MsgBox nbDoublons & " ligne(s) en double à vérifier.", vbExclamation
    Else
        MsgBox "Actualisation terminée, aucun doublon.", vbInformation
    End If
    Exit Sub

Echec:
    MsgBox "Actualisation interrompue : " & Err.Description, vbCritical
End Sub
```

Évitez `ThisWorkbook.RefreshAll` dans ce type de macro : la commande peut rendre la main avant la fin du chargement, et le contrôle porterait sur les anciennes données.

## Power Query, bouton Excel ou formule UNIQUE ?

| Besoin | Outil |
|---|---|
| Nettoyer une liste une seule fois | Données > Supprimer les doublons |
| Une liste sans doublon toujours à jour | `=UNIQUE(A2:A500)` (Excel 2021 et suivants) |
| Le même fichier à nettoyer chaque semaine | Power Query |
| Appliquer des règles métier et tracer chaque correction | VBA |

Le bouton d'Excel efface les lignes pour de bon. Travaillez sur une copie.

## En résumé

Définir la clé, la normaliser, regarder les doublons avant de les supprimer, et figer le tri si une ligne précise doit rester. Avec ces quatre étapes, le résultat est défendable. Quand les doublons viennent de plusieurs logiciels et que les règles d'arbitrage s'accumulent, un [contrôle automatique des données](/services/controle-donnees-excel-vba) construit avec un développeur garde la trace de chaque décision.
