---
title: "Fusionner des tables avec Power Query : guide pas à pas"
date: "2026-08-10"
updated: "2026-12-26"
slug: "fusionner-des-tables-avec-power-query-guide-pas-a-pas"
description: "Fusionner deux tables avec Power Query : quelle jointure choisir, comment lister les écarts, éviter les lignes en double et les clés qui ne se trouvent pas."
service: "automatisation-reporting-excel"
---

# Fusionner des tables avec Power Query : guide pas à pas

Fusionner deux tables, c'est ajouter à la première les colonnes de la seconde quand une clé commune correspond. C'est l'équivalent d'une RECHERCHEV sur toute la table, avec deux possibilités en plus : lister ce qui manque d'un côté ou de l'autre, et travailler sur plusieurs colonnes clés. Le point à surveiller est le nombre de lignes avant et après.

## Fusionner ou ajouter : quelle différence ?

- **Fusionner** ajoute des colonnes. On complète des commandes avec le nom du client.
- **Ajouter** empile des lignes. On met bout à bout les commandes de janvier et de février.

Si vos deux tables ont les mêmes colonnes, c'est « Ajouter des requêtes » qu'il vous faut, pas une fusion.

## Quelle jointure choisir ?

Prenons une table Commandes (clients A, B, D) et une table Clients (A, B, C) :

| Type de jointure | Lignes obtenues | Usage |
|---|---|---|
| Externe gauche | A, B, D | Compléter une liste sans rien perdre. Le choix par défaut |
| Externe droite | A, B, C | La même chose, depuis la seconde table |
| Externe entière | A, B, C, D | Voir tout, des deux côtés |
| Interne | A, B | Garder seulement ce qui existe des deux côtés |
| Anti gauche | D | Lister les commandes sans client connu |
| Anti droite | C | Lister les clients sans commande |

Les deux dernières sont les plus sous-utilisées, alors que ce sont elles qui trouvent les écarts. L'interne est la plus risquée : la commande D disparaît sans message.

## La fusion étape par étape

1. **Chargez les deux tables.** Cliquez dans la première, puis Données > À partir de Tableau/Plage. Faites de même pour la seconde. Donnez un nom clair à chaque requête : `Commandes`, `Clients`.
2. **Préparez la clé des deux côtés.** Même type (texte, le plus souvent), sans espaces : Transformer > Format > Supprimer les espaces, puis MAJUSCULES.
3. **Lancez la fusion.** Depuis la requête Commandes : Accueil > Fusionner des requêtes. Choisissez la seconde table, puis cliquez sur la colonne clé dans chaque aperçu.
4. **Lisez la ligne du bas** avant de valider. Elle indique combien de lignes ont trouvé une correspondance, par exemple « 482 des 500 lignes ». Les 18 autres méritent une explication.
5. **Développez la nouvelle colonne** avec l'icône à double flèche. Cochez seulement les colonnes utiles.

Pour une clé sur plusieurs colonnes, comme article et dépôt, cliquez sur les colonnes avec Ctrl, **dans le même ordre** des deux côtés. Un petit numéro s'affiche dans l'en-tête pour le vérifier.

## Pourquoi Power Query ne trouve-t-il pas de correspondance ?

Contrairement à RECHERCHEV, Power Query distingue les majuscules : `ref-12` et `REF-12` sont deux clés différentes. Les causes, dans l'ordre à vérifier :

- **la casse et les espaces**, réglés par l'étape 2 ;
- **les types** : le texte « 001 » n'est pas le nombre 1 ;
- **l'espace insécable** des données copiées depuis le web, que « Supprimer les espaces » ne retire pas partout. Remplacez-le avec Transformer > Remplacer les valeurs > Options avancées > caractère spécial ;
- **des libellés vraiment différents**, comme « SARL Dupont » et « Dupont ».

Dans le dernier cas, la case « Utiliser la correspondance approximative » peut aider. Elle rapproche des textes ressemblants selon un seuil, 0,8 par défaut. C'est une aide à la recherche, pas une preuve : relisez chaque rapprochement et construisez ensuite une vraie table de correspondance.

## Pourquoi ai-je plus de lignes après la fusion ?

Parce que la clé n'est pas unique dans la seconde table. Si le client A y figure deux fois, chaque commande de A apparaît deux fois après le développement, et tous les totaux sont faux. C'est l'erreur la plus coûteuse, car le tableau semble normal.

Le contrôle est rapide. Dans la seconde table, sélectionnez la clé, puis Accueil > Conserver les lignes > Conserver les doublons. S'il reste des lignes, réglez le problème avant de fusionner, en choisissant la bonne ligne ou en regroupant. [Supprimer les doublons](/blog/power-query-supprimer-les-doublons-et-nettoyer-les-donnees) sans regarder revient à en choisir une au hasard.

## Contrôler les écarts entre deux fichiers

Les jointures « anti » donnent un contrôle complet en trois requêtes :

1. Commandes **anti gauche** Clients : les commandes dont le client est inconnu.
2. Commandes **anti droite** Clients : les clients sans aucune commande.
3. Commandes **interne** Clients, avec une colonne personnalisée qui compare les montants : les lignes présentes des deux côtés mais différentes.

Chargez chaque résultat dans sa propre feuille. Une feuille vide veut dire que tout va bien. C'est le principe d'un [contrôle de données](/services/controle-donnees-excel-vba) automatisé.

## Et sur de gros volumes ?

- **Filtrez et retirez les colonnes inutiles avant** la fusion, pas après.
- **Désactivez le chargement des requêtes intermédiaires** : clic droit sur la requête > Charger dans… > Ne créer que la connexion. Sinon chaque étape est écrite dans une feuille.
- **Si la source est une base de données**, commencez par les filtres et la fusion : Power Query peut souvent les faire exécuter par le serveur.
- **Si le résultat dépasse 1 048 576 lignes**, une feuille ne peut pas le contenir. Chargez-le dans le modèle de données, ou passez à [Access ou SQL](/services/access-sql-excel-vba).

## En résumé

Externe gauche pour compléter, anti gauche pour trouver ce qui manque, et un comptage de lignes avant et après : cette discipline évite la plupart des consolidations fausses. Quand la fusion porte sur des clés de mauvaise qualité ou des dizaines de sources, faites valider les règles de rapprochement avec un spécialiste avant d'automatiser le [reporting](/services/automatisation-reporting-excel).
