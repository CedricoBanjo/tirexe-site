---
title: "Les formules matricielles Excel : guide complet"
date: "2026-05-25"
updated: "2026-12-26"
slug: "les-formules-matricielles-excel-guide-complet"
description: "Formules matricielles Excel : FILTRE, UNIQUE, TRIER, l'opérateur #, l'erreur #PROPAGATION! et la compatibilité avec les anciennes versions, par l'exemple."
service: "application-excel-sur-mesure"
---

# Les formules matricielles Excel : guide complet

Une formule matricielle traite plusieurs valeurs à la fois et peut renvoyer plusieurs résultats. Avec Excel 2021, Excel 2024 et Microsoft 365, il suffit de l'écrire dans une cellule : les résultats se répartissent tout seuls dans les cellules voisines. Dans les versions plus anciennes, il fallait sélectionner la zone et valider avec Ctrl+Maj+Entrée.

## Que change le calcul matriciel dynamique ?

Prenons un suivi d'actions :

| | A | B | C |
|---|---|---|---|
| **1** | Action | Responsable | Statut |
| **2** | Révision pompe P1 | Karim | En cours |
| **3** | Audit zone 3 | Julie | Terminé |
| **4** | Mise à jour plan | Karim | En retard |
| **5** | Commande joints | Paul | En cours |

Une seule formule, en E2, liste les actions non terminées :

```
=FILTRE(A2:C5;C2:C5<>"Terminé";"Aucune action")
```

Elle renvoie trois lignes et trois colonnes. Rien à recopier, rien à étendre : si une action change de statut, la liste se met à jour. Avant, il fallait un filtre manuel, une macro, ou une formule longue recopiée sur des lignes vides « au cas où ».

## Les cinq fonctions à connaître

| Fonction | Ce qu'elle fait | Exemple |
|---|---|---|
| `FILTRE` | Garde les lignes qui remplissent une condition | `=FILTRE(A2:C5;B2:B5="Karim")` |
| `UNIQUE` | Retire les doublons | `=UNIQUE(B2:B5)` |
| `TRIER` | Trie une plage selon une de ses colonnes | `=TRIER(A2:C5;2;1)` |
| `TRIERPAR` | Trie selon une autre plage | `=TRIERPAR(A2:A5;C2:C5)` |
| `SEQUENCE` | Génère une suite de nombres | `=SEQUENCE(12)` |

Elles se combinent. Pour la liste triée des responsables qui ont une action ouverte :

```
=TRIER(UNIQUE(FILTRE(B2:B5;C2:C5<>"Terminé")))
```

Résultat : Karim, Paul. On lit la formule de l'intérieur vers l'extérieur : filtrer, dédoublonner, trier.

**Plusieurs conditions** se combinent comme dans [SOMMEPROD](/blog/sommeprod-la-formule-la-plus-puissante-dexcel-expliquee) : `*` pour ET, `+` pour OU.

```
=FILTRE(A2:C5;(B2:B5="Karim")*(C2:C5="En retard");"Rien en retard")
```

## À quoi sert le signe # après une cellule ?

`E2#` désigne tout le résultat de la formule placée en E2, quelle que soit sa taille. C'est ce qui rend ces formules utiles dans un vrai outil :

- compter les lignes trouvées : `=LIGNES(E2#)` ;
- alimenter une liste déroulante qui s'allonge seule : la source est `=$E$2#`, comme dans le [menu déroulant dynamique](/blog/creer-un-menu-deroulant-dynamique-dans-excel).

## Que signifie l'erreur #PROPAGATION! ?

Excel n'a pas la place d'afficher le résultat. Selon la version, l'erreur s'affiche `#PROPAGATION!` ou `#EPARS!` (`#SPILL!` en anglais). Les causes, de la plus fréquente à la plus rare :

- une cellule non vide se trouve dans la zone d'affichage ;
- la formule est dans un tableau structuré, qui n'accepte pas ces formules : placez-la à côté ;
- la zone contient des cellules fusionnées ;
- le résultat dépasse le bas de la feuille, souvent à cause d'une référence à une colonne entière.

Cliquez sur la cellule en erreur : Excel entoure en pointillés la zone dont il a besoin.

## Faut-il encore utiliser Ctrl+Maj+Entrée ?

Seulement si le fichier doit s'ouvrir dans Excel 2019 ou une version antérieure. La formule apparaît alors entre accolades :

```
{=MAX(SI(B2:B5="Karim";D2:D5))}
```

Les accolades ne se tapent pas : Excel les ajoute à la validation. Le piège classique est de modifier la formule puis de valider avec Entrée seule. Elle perd son caractère matriciel et peut renvoyer un résultat faux sans prévenir.

Dans l'autre sens, un collègue sous Excel 2019 voit le dernier résultat calculé par une formule `FILTRE`, précédée de `_xlfn.`. Dès qu'il modifie la cellule, il obtient `#NOM?`. Vérifiez donc les versions en service avant de bâtir un outil partagé sur ces fonctions. À noter : Microsoft ne corrige plus [Excel 2016 et 2019 depuis octobre 2025](https://learn.microsoft.com/en-us/lifecycle/products/microsoft-office-2019), ni Office LTSC 2021 depuis octobre 2026.

## Les formules matricielles ralentissent-elles un fichier ?

Elles ne sont ni plus rapides ni plus lentes par nature : tout dépend du nombre de cellules lues. Une formule `FILTRE` qui remplace 5 000 formules recopiées allège le fichier. Cent formules matricielles qui parcourent chacune 50 000 lignes le bloquent.

Deux habitudes aident beaucoup :

- viser la plage utile, ou un [tableau structuré](/blog/les-tableaux-structures-excel-pourquoi-les-utiliser-systematiquement), jamais une colonne entière ;
- calculer une étape une seule fois, puis la réutiliser avec `#`, au lieu de la répéter dans dix formules.

La fonction `LET` permet aussi de nommer un résultat à l'intérieur d'une formule :

```
=LET(ouvertes;FILTRE(A2:C5;C2:C5<>"Terminé");LIGNES(ouvertes)&" action(s) ouverte(s)")
```

Résultat : « 3 action(s) ouverte(s) ». Attention, `LIGNES` renvoie au minimum 1 : si aucune action n'est ouverte, `FILTRE` renvoie une erreur, à traiter avec son troisième argument.

## Quand préférer VBA ou Power Query ?

Les formules matricielles conviennent aux vues qui doivent rester à jour en permanence : liste filtrée, classement, tableau de bord. Power Query est plus adapté pour assembler et nettoyer des fichiers. VBA prend le relais quand il faut agir : produire un document, envoyer un message, enregistrer une trace. Une [application Excel sur mesure](/services/application-excel-sur-mesure) combine souvent les trois, chacun à sa place.

## En résumé

`FILTRE`, `UNIQUE` et `TRIER` remplacent une bonne partie des formules longues et des petites macros d'extraction, à condition que toutes les versions d'Excel suivent. Si votre parc est mixte, ou si l'outil doit vivre plusieurs années, faites trancher ce point avant de commencer à construire.
