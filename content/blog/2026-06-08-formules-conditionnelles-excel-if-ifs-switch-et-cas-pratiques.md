---
title: "Fonction SI Excel : SI.CONDITIONS, SI.MULTIPLE en pratique"
date: "2026-06-08"
updated: "2026-12-01"
slug: "formules-conditionnelles-excel-if-ifs-switch-et-cas-pratiques"
description: "SI, SI.CONDITIONS ou SI.MULTIPLE ? Les formules conditionnelles Excel comparées, avec des cas pratiques en production, logistique et finance."
---

# Fonction SI Excel : SI.CONDITIONS, SI.MULTIPLE en pratique

Les formules conditionnelles sont au cœur de tout tableau de bord industriel digne de ce nom. Utiliser la bonne fonction conditionnelle au bon endroit fait la différence entre un [outil Excel maintenable](/services/application-excel-sur-mesure) et une usine à gaz. SI, SI.CONDITIONS et SI.MULTIPLE ont chacune leur domaine d'excellence, et les confondre coûte cher en lisibilité et en performance. Leurs noms anglais (IF, IFS, SWITCH) sont donnés entre parenthèses : dans un Excel en français, seuls les noms français fonctionnent.

Cet article détaille quand utiliser quelle fonction, avec des cas pratiques en production, qualité et logistique. Pas de théorie creuse : uniquement ce qui marche sur le terrain. Pour compter ou additionner selon des conditions, voyez plutôt [NB.SI et SOMME.SI](/blog/nbsi-et-sommesi-formules-de-comptage-et-somme-conditionnelle).

## SI (IF) : la base incontournable mais limitée

La fonction SI reste le couteau suisse des conditions simples. Sa syntaxe `=SI(condition; valeur_si_vrai; valeur_si_faux)` est limpide pour des cas binaires.

**Cas pratique qualité** : validation d'une mesure par rapport à une tolérance.

```
=SI(B2<=10; "Conforme"; "Non conforme")
```

Le problème surgit avec les SI imbriqués. Une formule à 7 niveaux d'imbrication pour gérer des catégories de prix devient impossible à maintenir : erreurs de parenthèses garanties, et recalcul plus lent sur de gros volumes.

**Limite concrète** : au-delà de 2 niveaux d'imbrication, SI devient contre-productif. C'est exactement là que SI.CONDITIONS ou SI.MULTIPLE prennent le relais.

## SI.CONDITIONS (IFS) : la clarté pour les conditions multiples séquentielles

SI.CONDITIONS évalue une série de conditions dans l'ordre et retourne le résultat de la première condition vraie. Syntaxe : `=SI.CONDITIONS(condition1; résultat1; condition2; résultat2; ...)`.

**Cas pratique logistique** : calcul des frais de port selon le poids.

```
=SI.CONDITIONS(C2<=1; 5; C2<=5; 8; C2<=10; 12; C2>10; 15)
```

Cette formule est infiniment plus lisible que quatre SI imbriqués. Sur un fichier de 20 000 commandes, la différence de maintenabilité est spectaculaire.

**Point d'attention** : SI.CONDITIONS n'a pas de valeur par défaut intégrée. Si aucune condition n'est vraie, vous obtenez une erreur #N/A. La solution professionnelle consiste à ajouter une dernière condition `VRAI` qui sert de filet de sécurité :

```
=SI.CONDITIONS(C2<=1; 5; C2<=5; 8; C2<=10; 12; VRAI; 15)
```

**Quand choisir SI.CONDITIONS** : conditions numériques avec des seuils multiples, hiérarchies de critères qui s'excluent mutuellement, ou toute situation où l'ordre d'évaluation compte.

## SI.MULTIPLE (SWITCH) : l'efficacité pour les correspondances exactes

SI.MULTIPLE compare une expression à une liste de valeurs et retourne le résultat correspondant. Syntaxe : `=SI.MULTIPLE(expression; valeur1; résultat1; valeur2; résultat2; ...; défaut)`.

**Cas pratique production** : traduction des codes machines en noms d'atelier.

```
=SI.MULTIPLE(D2; "M01"; "Découpe"; "M02"; "Pliage"; "M03"; "Soudure"; "M04"; "Peinture"; "Non affecté")
```

L'avantage décisif : SI.MULTIPLE est fait pour les correspondances exactes. La valeur testée n'est écrite qu'une fois, là où une série de SI ou SI.CONDITIONS la répète à chaque condition : la formule reste courte et lisible.

**Autre exemple finance** : calcul de primes selon le service.

```
=SI.MULTIPLE(E2; "Commercial"; F2*0,15; "Production"; F2*0,10; "Qualité"; F2*0,12; "Support"; F2*0,08; 0)
```

Le dernier argument sert de valeur par défaut si aucune correspondance n'est trouvée. Contrairement à SI.CONDITIONS, c'est natif dans SI.MULTIPLE.

**Quand choisir SI.MULTIPLE** : correspondances exactes avec des codes, catégories fixes, ou toute situation où vous cherchez une égalité stricte plutôt qu'une condition de comparaison.

## Tableau comparatif et critères de choix

Pour résumer concrètement :

- **SI** : 1 à 2 conditions maximum, tests simples, structures binaires.
- **SI.CONDITIONS** : 3 à 10 conditions avec comparaisons (>, <, >=), seuils numériques, hiérarchies.
- **SI.MULTIPLE** : correspondances exactes sur codes/catégories, 5 à 50 valeurs possibles.

**Erreur fréquente** : utiliser SI.CONDITIONS pour des correspondances exactes alors que SI.MULTIPLE est plus adapté. Remplacez `=SI.CONDITIONS(A2="PARIS"; 75; A2="LYON"; 69; ...)` par `=SI.MULTIPLE(A2; "PARIS"; 75; "LYON"; 69; ...)` : la formule est plus courte, et A2 n'est écrit qu'une fois.

**Astuce terrain** : dans un contexte multilingue ou avec des référentiels évolutifs, préférez une vraie table de correspondance avec [RECHERCHEX](/blog/comment-utiliser-recherchex-la-nouvelle-formule-de-recherche-excel) plutôt que de multiplier les SI.MULTIPLE. Au-delà de 15-20 valeurs, la maintenance devient laborieuse.

## Conclusion

Choisir la bonne fonction conditionnelle n'est pas qu'une question d'élégance : c'est un enjeu de maintenabilité et de performance sur les gros volumes. SI pour le simple, SI.CONDITIONS pour les seuils multiples, SI.MULTIPLE pour les codes fixes. Cette distinction simple évite la plupart des formules illisibles. Testez, chronométrez sur vos volumes réels, et privilégiez toujours la clarté : dans six mois, c'est vous ou votre successeur qui devrez comprendre cette formule en trois secondes.