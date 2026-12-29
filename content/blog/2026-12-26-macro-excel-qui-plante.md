---
title: "Macro Excel qui plante : diagnostiquer avant de réécrire"
date: "2026-12-26"
slug: "macro-excel-qui-plante"
description: "Macro Excel qui plante : lire le message d'erreur, trouver la ligne fautive, les causes par numéro (9, 13, 91, 1004) et les gestes à éviter."
service: "reprise-macros-vba"
---

# Macro Excel qui plante : diagnostiquer avant de réécrire

Une macro qui fonctionnait et ne fonctionne plus a presque toujours une cause simple : une feuille renommée, un fichier déplacé, une donnée inattendue ou un poste mis à jour. Avant de toucher au code, faites une copie, notez le message exact, puis cherchez ce qui a changé. Ce guide donne la marche à suivre et la signification des erreurs les plus courantes.

## Les quatre premières questions

1. **Qu'est-ce qui a changé ?** Nouvelle version d'Office, nouveau PC, export modifié, feuille renommée, fichier déplacé vers SharePoint.
2. **La panne touche-t-elle tout le monde ?** Un seul poste concerné : le problème vient du poste. Tous les postes : il vient du fichier ou des données.
3. **Touche-t-elle toutes les données ?** Si la macro passe avec le fichier du mois dernier et échoue avec celui du jour, la cause est dans les données.
4. **La macro s'arrête-t-elle, ou donne-t-elle un résultat faux ?** Le second cas est plus grave : arrêtez de l'utiliser.

Ces quatre réponses orientent le diagnostic mieux qu'une lecture du code.

## La macro ne se lance pas du tout

- **Bandeau rouge « Microsoft a bloqué l'exécution des macros ».** Le fichier vient d'internet ou d'un mail. Si vous êtes sûr de sa provenance, fermez-le, clic droit sur le fichier > Propriétés > Débloquer. Ne le faites jamais pour un fichier inattendu : c'est une voie d'entrée classique des virus.
- **Bandeau jaune.** Cliquez sur « Activer le contenu ».
- **Rien ne se passe au clic.** Le bouton n'est peut-être plus relié : clic droit > Affecter une macro.
- **Le fichier est en `.xlsx`.** Ce format ne contient pas de macros. Elles ont été perdues à l'enregistrement : il faut repartir d'une version `.xlsm`.
- **Excel est ouvert dans le navigateur.** Les macros VBA ne s'y exécutent pas. Ouvrez le classeur dans l'application de bureau.

## Comment trouver la ligne qui bloque ?

Quand le message apparaît, cliquez sur **Débogage**. La ligne fautive est surlignée en jaune. Passez la souris sur les variables pour voir leur contenu : une valeur vide, un `0` ou un `Erreur 2042` (c'est un `#N/A`) donne souvent la réponse.

Trois gestes utiles dans l'éditeur (Alt+F11) :

- **F8** exécute la macro ligne par ligne ;
- **F9** pose un point d'arrêt sur une ligne ;
- **Affichage > Fenêtre Exécution**, puis `? NomVariable` et Entrée, affiche une valeur pendant l'arrêt.

Si le bouton Débogage est grisé, le projet est protégé par un mot de passe.

## Que signifient les numéros d'erreur ?

| Message | Cause habituelle | Que vérifier |
|---|---|---|
| **9** : l'indice n'appartient pas à la sélection | Une feuille, un classeur ou un tableau introuvable | Le nom exact, y compris un espace à la fin |
| **13** : incompatibilité de type | Du texte ou un `#N/A` là où un nombre est attendu | La cellule lue à ce moment-là |
| **91** : variable objet non définie | Une recherche (`Find`) qui n'a rien trouvé | La valeur cherchée existe-t-elle ? |
| **1004** : erreur définie par l'application | Feuille protégée, plage incorrecte, tableau croisé absent | La feuille active, la protection |
| **6** : dépassement de capacité | Un compteur `Integer` au-delà de 32 767 | Remplacer par `Long` |
| **53** ou **76** : fichier ou chemin introuvable | Dossier déplacé, lecteur réseau absent | Ouvrir le chemin à la main |
| **429** : un composant ActiveX ne peut pas créer d'objet | Outlook, Access ou un pilote manquant | Le logiciel est-il installé ? |
| **Projet ou bibliothèque introuvable** | Une référence manquante | Outils > Références, ligne « MANQUANT » |
| **Le code doit être mis à jour pour les systèmes 64 bits** | Appels Windows anciens | Ajouter `PtrSafe` et adapter les types |

## Pourquoi la macro échoue-t-elle seulement parfois ?

C'est le cas le plus agaçant, et il a peu de causes :

- **Elle dépend de la feuille active.** `Range("A1")` sans nom de feuille désigne celle qui est affichée. Si l'utilisateur a cliqué ailleurs, la macro travaille au mauvais endroit. Il faut écrire `ThisWorkbook.Worksheets("Donnees").Range("A1")`.
- **Elle n'attend pas la fin d'une actualisation.** Power Query ou une connexion externe charge encore pendant que la macro lit les anciennes données.
- **Un autre classeur est ouvert**, avec des feuilles du même nom.
- **Une cellule en erreur** apparaît certains jours dans l'export.
- **Le presse-papiers.** `Copy` et `Paste` échouent si un autre programme s'en sert au même instant. Écrire directement `cible.Value = source.Value` supprime le problème.

## Excel reste figé après la macro

Si la macro s'est arrêtée en route, elle a pu laisser Excel dans un état anormal : écran figé, calcul en mode manuel, événements désactivés. Tapez ces trois lignes dans la fenêtre Exécution, en validant chacune :

```
Application.ScreenUpdating = True
Application.EnableEvents = True
Application.Calculation = xlCalculationAutomatic
```

Pour arrêter une macro qui tourne sans fin, essayez Échap, puis Ctrl+Pause. Une macro qui « ne répond pas » n'est pas forcément plantée, elle est peut-être seulement lente. Les boucles cellule par cellule en sont la première cause, et la lecture en mémoire avec un [dictionnaire](/blog/les-dictionnaires-vba-scriptingdictionary-pour-la-performance) le premier remède.

## Les fausses bonnes idées

- **Ajouter `On Error Resume Next` en haut de la macro.** Le message disparaît, l'erreur reste. La macro continue avec des données incomplètes et livre un résultat faux.
- **Faire réécrire le tout par une IA à partir du message d'erreur.** Le code proposé peut fonctionner et supprimer au passage une règle métier que personne n'avait notée. Utilisez-la pour comprendre, puis vérifiez le résultat.
- **Corriger directement dans le fichier en service.** Travaillez sur une copie, avec un résultat de référence pour comparer.
- **Réinstaller Office.** Cela ne règle presque jamais un problème de code.

## Corriger ou reprendre l'ensemble ?

Corrigez simplement si la cause est identifiée, si la panne est isolée et si le résultat est vérifié ensuite.

Envisagez une reprise plus large si les pannes se répètent à chaque changement, si le code contient beaucoup de `Select` et d'adresses fixes, ou si plus personne ne sait ce que la macro est censée produire. La méthode est décrite dans [reprise de macros VBA : par où commencer](/blog/faire-reprendre-des-macros-vba-existantes-par-ou-commencer).

## En résumé

Copie, message exact, dernier changement, ligne fautive : dans cet ordre, la plupart des pannes se règlent sans réécrire quoi que ce soit. Quand la macro est importante et que son auteur n'est plus là, confiez le diagnostic à un spécialiste de la [reprise de macros](/services/reprise-macros-vba) plutôt que d'accumuler les rustines : chacune rend la suivante plus difficile.
