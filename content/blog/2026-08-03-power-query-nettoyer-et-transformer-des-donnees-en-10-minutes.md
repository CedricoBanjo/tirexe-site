---
title: "Power Query : nettoyer et transformer des données en 10 min"
date: "2026-08-03"
updated: "2026-12-26"
slug: "power-query-nettoyer-et-transformer-des-donnees-en-10-minutes"
description: "Débuter avec Power Query dans Excel : importer un export, le nettoyer en 7 étapes, dépivoter un tableau et actualiser sans refaire le travail."
service: "automatisation-reporting-excel"
---

# Power Query : nettoyer et transformer des données en 10 min

Power Query importe un fichier dans Excel, applique une série de nettoyages que vous choisissez à la souris, puis les rejoue à chaque nouvelle version du fichier. Il est intégré à Excel depuis la version 2016, dans l'onglet Données. Les données d'origine ne sont jamais modifiées. Voici un premier nettoyage complet, puis les pièges à connaître.

## Quand utiliser Power Query plutôt qu'une macro ?

Dès qu'il s'agit d'importer, nettoyer ou assembler des données, Power Query est le bon premier choix : chaque étape est visible, porte un nom et peut être supprimée ou corrigée sans programmer.

VBA garde sa place pour ce que Power Query ne sait pas faire : écrire dans un fichier existant, produire un document, envoyer un message, guider un utilisateur, enregistrer une trace. Les deux se combinent très bien. Pour l'arbitrage avec les formules, voyez [Power Query ou formules Excel](/blog/power-query-vs-formules-excel-quand-utiliser-lun-ou-lautre).

## Premier nettoyage : sept étapes sur un export

Prenons un export classique : trois lignes de titre inutiles, des en-têtes en ligne 4, des espaces parasites, des lignes de total au milieu.

1. **Importer.** Données > Obtenir des données > À partir d'un fichier, puis choisissez le type de fichier. Cliquez sur « Transformer les données », pas sur « Charger ».
2. **Retirer les lignes du haut.** Accueil > Supprimer les lignes > Supprimer les lignes du haut, et indiquez 3.
3. **Nommer les colonnes.** Accueil > Utiliser la première ligne pour les en-têtes.
4. **Garder les colonnes utiles.** Sélectionnez-les avec Ctrl, puis clic droit > Supprimer les autres colonnes. Une colonne ajoutée plus tard dans l'export sera ignorée au lieu de perturber la suite.
5. **Retirer totaux et lignes vides.** Avec la flèche de filtre de la colonne « Référence », décochez les valeurs vides et ajoutez un filtre « Ne commence pas par » Total.
6. **Nettoyer le texte.** Transformer > Format > Supprimer les espaces, puis Nettoyer.
7. **Fixer les types.** Cliquez sur l'icône à gauche de chaque nom de colonne : texte pour les codes, nombre décimal pour les montants, date pour les dates.

Terminez par Accueil > Fermer et charger. Le résultat arrive dans un tableau structuré. La semaine suivante, remplacez le fichier par le nouveau, sous le même nom, puis cliquez sur Données > Actualiser tout.

## Les transformations qui font gagner le plus de temps

**Dépivoter.** Un tableau avec une colonne par mois se lit bien, mais se calcule mal. Sélectionnez les colonnes à conserver (référence, site), puis clic droit > Dépivoter les autres colonnes. Vous obtenez une ligne par référence et par mois, prête pour un tableau croisé.

**Remplir vers le bas.** Quand un nom de client n'apparaît que sur la première ligne de son groupe, Transformer > Remplissage > Bas le recopie sur les suivantes.

**Fractionner une colonne.** « LYON-A3-012 » devient trois colonnes avec Transformer > Fractionner la colonne > Par délimiteur.

**Combiner un dossier.** Douze fichiers mensuels de même structure s'assemblent en une seule requête : la méthode est dans [automatiser l'import de fichiers CSV](/blog/automatiser-limport-de-fichiers-csv-avec-power-query).

**Fusionner deux tables.** C'est l'équivalent d'une RECHERCHEV sur toute une table, expliqué dans [fusionner des tables avec Power Query](/blog/fusionner-des-tables-avec-power-query-guide-pas-a-pas).

## Pourquoi ma requête échoue-t-elle le mois suivant ?

Une requête suit les noms de colonnes à la lettre. Elle casse donc dans des cas prévisibles :

- **Une colonne renommée dans l'export.** « Réf. » au lieu de « Référence », et la requête s'arrête avec « La colonne … de la table est introuvable ». Rien ne s'adapte tout seul.
- **Le chemin du fichier.** Power Query enregistre un chemin complet, comme `C:\Users\…`. Sur un autre poste, le fichier est introuvable. Il n'existe pas de chemin relatif : on lit le chemin dans une cellule du classeur (voir plus bas).
- **Un nombre lu avec le mauvais format.** « 1,234.50 » ou « 04/03/2026 » venus d'un logiciel anglais. Dans la liste des types, la dernière option permet d'indiquer les paramètres régionaux d'origine.
- **Des codes transformés en nombres.** « 00123 » devient 123. Power Query ajoute souvent une étape « Type modifié » automatique juste après l'import. Supprimez-la et fixez vous-même les types.

## Lire le chemin du fichier dans une cellule

Nommez une cellule du classeur `CheminSource`, saisissez-y le chemin complet, puis dans Accueil > Éditeur avancé, remplacez le début de la requête :

```
let
    Chemin = Excel.CurrentWorkbook(){[Name="CheminSource"]}[Content]{0}[Column1],
    Source = Csv.Document(File.Contents(Chemin), [Delimiter=";", Encoding=65001]),
    Entetes = Table.PromoteHeaders(Source, [PromoteAllScalars=true])
in
    Entetes
```

Chacun peut alors indiquer son chemin sans ouvrir Power Query. `65001` correspond à l'encodage UTF-8. Si les accents s'affichent mal, essayez `1252`.

## Actualiser depuis une macro, et attendre la fin

Le bouton Actualiser tout rend la main avant la fin du chargement. Une macro qui lit le résultat juste après risque de lire les données de la veille. Il faut actualiser le tableau lui-même, sans arrière-plan :

```vba
Option Explicit

' Actualise la requête chargée dans un tableau et attend la fin du chargement.
Public Function ActualiserTableau(ByVal feuille As Worksheet, _
                                  ByVal nomTableau As String) As Boolean
    On Error GoTo Echec

    feuille.ListObjects(nomTableau).QueryTable.Refresh BackgroundQuery:=False
    ActualiserTableau = True
    Exit Function

Echec:
    MsgBox "Actualisation impossible pour " & nomTableau & " : " & _
           Err.Description, vbExclamation
End Function
```

La fonction renvoie `False` si le fichier est absent ou si une colonne manque : la macro qui l'appelle peut alors s'arrêter au lieu de continuer avec d'anciens chiffres.

## Vérifier le résultat avant de s'en servir

Power Query remplace les valeurs qu'il ne peut pas convertir par des erreurs, qui arrivent dans la feuille sous forme de **cellules vides**. Un montant manquant ne se voit donc pas. Deux contrôles rapides :

- dans le volet « Requêtes et connexions », le nombre de lignes chargées et le nombre d'erreurs sont affichés sous le nom de la requête ;
- comparez le total d'une colonne avec celui du fichier d'origine.

## En résumé

Importer, garder les colonnes utiles, fixer les types, contrôler le total : avec ces gestes, un nettoyage hebdomadaire se réduit à un clic. Quand plusieurs requêtes s'enchaînent et que le résultat part à la direction ou à un client, il devient utile de faire construire un [reporting automatisé](/services/automatisation-reporting-excel) avec ses contrôles, plutôt que d'empiler les étapes.
