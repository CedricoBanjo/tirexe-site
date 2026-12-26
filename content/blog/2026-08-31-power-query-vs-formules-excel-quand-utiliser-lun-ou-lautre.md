---
title: "Power Query vs formules Excel : que choisir et quand ?"
date: "2026-08-31"
updated: "2026-12-26"
slug: "power-query-vs-formules-excel-quand-utiliser-lun-ou-lautre"
description: "Power Query, formules, VBA ou base de données : un tableau de choix clair selon l'origine des données, le volume et le besoin de temps réel."
service: "automatisation-reporting-excel"
---

# Power Query vs formules Excel : que choisir et quand ?

Utilisez des formules quand le résultat doit changer dès qu'on saisit une valeur. Utilisez Power Query quand les données viennent d'un fichier extérieur qu'il faut nettoyer et recharger régulièrement. La plupart des bons classeurs utilisent les deux : Power Query prépare, les formules calculent.

## Le tableau de décision

| Votre situation | Choix |
|---|---|
| Quelqu'un saisit des valeurs et veut voir le résultat tout de suite | Formules |
| Un export arrive chaque semaine, à nettoyer de la même façon | Power Query |
| Il faut assembler plusieurs fichiers | Power Query |
| Il faut expliquer un calcul cellule par cellule | Formules |
| Il faut produire un PDF, envoyer un mail, garder une trace | VBA |
| Plusieurs personnes saisissent en même temps des données liées | Base de données |

## Les formules : le temps réel et la transparence

Leur force est l'immédiateté. On change un taux, tout le tableau suit. On clique sur une cellule, on voit d'où vient le chiffre.

Elles conviennent très bien :

- aux simulations et aux chiffrages, où l'on teste des hypothèses ;
- aux indicateurs calculés sur des données déjà propres, avec [SOMME.SI.ENS](/blog/nbsi-et-sommesi-formules-de-comptage-et-somme-conditionnelle) ;
- aux listes filtrées en direct, avec FILTRE ou UNIQUE dans les versions récentes.

Leurs limites apparaissent quand on leur demande de **nettoyer**. Une colonne pour retirer les espaces, une pour convertir la date, une pour corriger le code, et le fichier compte bientôt plus de colonnes de réparation que de données. À chaque nouvel export, il faut recoller les données au bon endroit et recopier les formules jusqu'à la bonne ligne. C'est là que les erreurs arrivent.

## Power Query : la répétition sans copier-coller

Power Query enregistre une suite d'étapes et la rejoue. Il convient :

- à l'import régulier de fichiers CSV, Excel ou d'une base ;
- au nettoyage : types, espaces, doublons, colonnes inutiles ;
- à la [fusion de tables](/blog/fusionner-des-tables-avec-power-query-guide-pas-a-pas) et à l'assemblage d'un dossier de fichiers ;
- à la transformation d'un tableau croisé en liste exploitable.

Ses limites :

- **le résultat date de la dernière actualisation.** Affichez cette date dans le classeur ;
- **on ne corrige pas une valeur dans le tableau produit.** Elle serait écrasée à l'actualisation suivante. La correction se fait dans la source ou dans une table de corrections ;
- **un commentaire saisi à côté du tableau se décale** quand l'ordre des lignes change. C'est un piège courant : il faut conserver ces commentaires dans une autre table, reliée par un identifiant.

## À partir de combien de lignes faut-il changer ?

Il n'y a pas de seuil officiel, car tout dépend du nombre de formules et de leur type. Quelques repères :

- quelques milliers de lignes : les deux fonctionnent, choisissez selon le besoin ;
- quelques dizaines de milliers de lignes avec plusieurs colonnes de recherche : les formules commencent à ralentir la saisie ;
- au-delà de 1 048 576 lignes : une feuille ne peut plus les contenir. Power Query peut alors charger les données dans le modèle de données d'Excel, sur lequel on construit un tableau croisé.

Avant de tout changer pour une question de vitesse, vérifiez l'origine de la lenteur. Une colonne de [RECHERCHEV mal écrites](/blog/recherchev-vs-index-equiv-lequel-choisir-et-pourquoi) ou une [fonction volatile](/blog/la-fonction-decaler-excel-dynamiser-vos-plages-de-donnees) se corrige parfois en dix minutes.

## Combiner les deux : l'organisation qui dure

1. **Import** : Power Query charge les fichiers bruts et les nettoie. Une feuille par table, que personne ne modifie.
2. **Paramètres** : une feuille contient les taux, les seuils et la période, dans des cellules nommées.
3. **Calculs** : les formules s'appuient sur les tableaux produits, jamais sur des plages fixes.
4. **Restitution** : tableaux croisés et graphiques, sans aucune formule métier.

Cette séparation a un grand avantage : quand un chiffre paraît faux, on sait dans quelle étape chercher.

Attention à l'ordre des actualisations. Un tableau croisé branché sur un tableau Power Query peut se rafraîchir **avant** lui et afficher les anciens chiffres. Une petite macro qui actualise la requête, attend la fin, puis actualise les tableaux croisés évite ce décalage.

## Et VBA dans tout ça ?

VBA complète les deux. Il lance les actualisations dans le bon ordre, vérifie les totaux, produit le PDF et prévient en cas de problème. Il est moins adapté au nettoyage que Power Query, car chaque règle doit être programmée. L'article [automatiser un reporting mensuel](/blog/comment-automatiser-un-reporting-mensuel-excel-en-vba) montre comment assembler le tout.

## Quelles versions d'Excel ?

Power Query est intégré à Excel depuis la version 2016 sous Windows. Sur Mac, il est disponible avec Microsoft 365, avec moins de sources possibles. Dans Excel pour le web, les possibilités sont plus réduites et dépendent de l'abonnement. Une personne qui consulte seulement le fichier n'a besoin de rien : elle voit les données déjà chargées.

## En résumé

La question utile n'est pas « quel outil est le meilleur » mais « d'où viennent les données et à quel moment ai-je besoin du résultat ». Formules pour le calcul vivant, Power Query pour la préparation, VBA pour l'enchaînement. Si votre classeur mélange les trois sans que personne sache dire où se fait quoi, une remise à plat du [reporting](/services/automatisation-reporting-excel) avec un spécialiste coûte moins cher qu'une erreur découverte en réunion.
