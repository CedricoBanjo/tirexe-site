---
title: "Excel ou Access : quand passer à une vraie base de données"
date: "2026-12-26"
slug: "excel-ou-access"
description: "Excel ou Access : les sept signes qu'un classeur doit devenir une base de données, ce que chacun fait mal, et la solution qui combine les deux."
service: "access-sql-excel-vba"
---

# Excel ou Access : quand passer à une vraie base de données

Excel sert à calculer et à présenter, Access sert à stocker des données liées entre elles que plusieurs personnes modifient. Tant qu'une seule personne tient un tableau de quelques milliers de lignes, Excel suffit. Dès que plusieurs utilisateurs saisissent en même temps, ou que les mêmes informations sont répétées à chaque ligne, une base de données devient plus sûre. Le meilleur choix est souvent de garder les deux : Access derrière, Excel devant.

## Quelle est la vraie différence entre Excel et Access ?

La différence n'est pas la taille, c'est la structure.

Dans un suivi de commandes sur Excel, l'adresse du client est recopiée à chaque ligne. S'il déménage, il faut corriger cent lignes, et il en restera toujours une ancienne. Dans une base, le client existe **une seule fois**, dans une table « Clients ». Les commandes n'enregistrent que son numéro. On corrige à un endroit, tout est à jour.

De même, Excel accepte n'importe quoi dans une cellule : un texte à la place d'un montant, un code qui n'existe pas. Une base refuse, quel que soit le chemin emprunté par la donnée. C'est une règle, pas une consigne.

| | Excel | Access |
|---|---|---|
| Calculer, simuler, présenter | Excellent | Limité |
| Stocker des données liées | Fragile | Fait pour cela |
| Saisie à plusieurs | Coédition possible, sans règles entre les données | Verrou par enregistrement |
| Contrôle des valeurs | Contournable par un collage | Imposé |
| Prise en main | Immédiate | Demande une formation |
| Volume | 1 048 576 lignes par feuille | 2 Go par fichier |
| Fonctionne sur Mac ou dans un navigateur | Oui | Non, Windows seulement |

## Sept signes qu'il est temps de changer

1. Les mêmes informations (client, article, site) sont ressaisies à chaque ligne.
2. Plusieurs personnes attendent leur tour pour ouvrir le fichier, ou en créent des copies.
3. Il existe une feuille par mois ou par client, toutes de même structure.
4. Vous avez des dizaines de RECHERCHEV dont le seul but est de rattacher une table à une autre.
5. On ne sait pas qui a modifié quoi, ni quand.
6. Le fichier met plus d'une minute à s'ouvrir ou à s'enregistrer.
7. Une ligne supprimée par erreur a déjà faussé un résultat.

Un ou deux signes : il suffit souvent de remettre le classeur en ordre, avec des [tableaux structurés](/blog/les-tableaux-structures-excel-pourquoi-les-utiliser-systematiquement) et des contrôles. À partir de quatre, ajouter des formules ne fera que repousser le problème.

## Quand faut-il rester sur Excel ?

- Les données viennent d'un autre logiciel et sont seulement analysées. Power Query fait le travail sans base intermédiaire.
- Le besoin est un calcul, un chiffrage ou une simulation.
- L'outil sert à une seule personne, ou change de forme tous les mois.
- Personne dans l'équipe ne pourra faire vivre une base après sa création.

Ce dernier point pèse lourd. Une base mal comprise devient un problème plus difficile à résoudre que le classeur qu'elle a remplacé.

## Excel et Access ensemble : la solution la plus fréquente

Il n'est pas nécessaire de choisir. L'architecture qui dérange le moins les utilisateurs est celle-ci :

- **les données** sont dans Access, sur un partage réseau ;
- **la saisie** se fait dans un formulaire Excel ou Access, avec des contrôles ;
- **les analyses** restent dans Excel, alimentées par une requête qui se rafraîchit.

Les équipes gardent leur outil habituel, et les données sont protégées. Techniquement, une macro lit et écrit dans la base en quelques lignes : le code complet est dans [VBA Excel et Access](/blog/vba-excel-lire-et-ecrire-dans-une-base-access-depuis-une-macro).

## Access est-il encore un bon choix ?

Access est toujours fourni et mis à jour avec Microsoft 365, et Microsoft n'a pas annoncé de date de fin. La version 2024, achetée une fois pour toutes, est prise en charge [jusqu'en octobre 2029](https://learn.microsoft.com/en-us/lifecycle/products/access-2024). Les versions 2016, 2019 et 2021 ne reçoivent plus de correctifs.

Ses limites sont connues :

- il fonctionne **uniquement sous Windows**, sans version web ni mobile ;
- le fichier ne doit pas être placé dans un dossier OneDrive ou SharePoint synchronisé, ni utilisé à travers une connexion lente ;
- au-delà de quelques dizaines d'utilisateurs qui écrivent en même temps, les blocages deviennent fréquents.

Quand ces limites gênent, on passe les tables sur **SQL Server**, ou sa version gratuite Express. Bonne nouvelle, les formulaires Access et les requêtes Excel continuent de fonctionner, avec quelques adaptations. Commencer par Access n'est donc pas une impasse, à condition de structurer correctement les tables dès le départ.

Pour des utilisateurs sur téléphone ou hors du réseau de l'entreprise, une application web est plus adaptée, et ni Excel ni Access ne la remplaceront.

## Comment réussir le passage d'Excel à Access ?

1. **Faire l'inventaire des informations**, pas des colonnes. Quels sont les objets : clients, articles, commandes, interventions ?
2. **Dessiner les tables sur papier.** Une table par objet, un identifiant unique pour chacun, et les liens entre eux.
3. **Nettoyer avant d'importer.** Les doublons et les variantes d'un même nom doivent être réglés dans Excel, avec un [contrôle de cohérence](/blog/controle-de-coherence-des-donnees-excel). Une base remplie de données douteuses reste douteuse.
4. **Importer, puis compter.** Nombre de lignes et totaux doivent être identiques des deux côtés.
5. **Faire fonctionner les deux en parallèle** quelques semaines, avec une seule version officielle.
6. **Prévoir la sauvegarde** et désigner un responsable.

L'étape 2 conditionne tout le reste. L'erreur la plus courante est d'importer la feuille telle quelle dans une table unique de quarante colonnes : on obtient les défauts d'Excel sans ses avantages.

## En résumé

Une seule personne et des calculs : Excel. Plusieurs personnes et des données liées : une base, avec Excel pour l'analyse. Si vous reconnaissez votre fichier dans quatre des signes ci-dessus, faites étudier la structure des tables par un spécialiste d'[Access, SQL et Excel](/services/access-sql-excel-vba) avant de migrer : c'est l'étape la moins visible, et celle qui coûte le plus cher à reprendre.
