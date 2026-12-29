---
title: "SOMMEPROD : la formule la plus puissante d'Excel expliquée"
date: "2026-05-18"
updated: "2026-12-26"
slug: "sommeprod-la-formule-la-plus-puissante-dexcel-expliquee"
description: "SOMMEPROD Excel expliquée sur un exemple : plusieurs conditions, ET et OU, moyenne pondérée, comptage de valeurs uniques, et les erreurs à éviter."
service: "application-excel-sur-mesure"
---

# SOMMEPROD : la formule la plus puissante d'Excel expliquée

SOMMEPROD multiplie des colonnes ligne par ligne, puis additionne les résultats. Comme une condition vraie vaut 1 et une condition fausse vaut 0, elle permet aussi de compter et d'additionner avec n'importe quel critère, y compris ceux que [SOMME.SI.ENS](/blog/nbsi-et-sommesi-formules-de-comptage-et-somme-conditionnelle) ne sait pas exprimer. Elle fonctionne dans toutes les versions d'Excel.

## Le tableau d'exemple

| | A | B | C | D |
|---|---|---|---|---|
| **1** | Site | Type | Quantité | Prix unitaire |
| **2** | Martigues | Achat | 10 | 12,00 |
| **3** | Lyon | Achat | 4 | 25,00 |
| **4** | Martigues | Retour | 2 | 12,00 |
| **5** | Fos | Achat | 7 | 30,00 |
| **6** | Lyon | Achat | 5 | 8,00 |

## Comment fonctionne SOMMEPROD ?

L'usage de base évite une colonne intermédiaire. Pour le montant total, quantité × prix :

```
=SOMMEPROD(C2:C6;D2:D6)
```

Résultat : 494, soit 120 + 100 + 24 + 210 + 40.

## SOMMEPROD avec plusieurs conditions

Pour le montant des achats de Martigues :

```
=SOMMEPROD((A2:A6="Martigues")*(B2:B6="Achat")*C2:C6*D2:D6)
```

Résultat : 120. Chaque test entre parenthèses produit une série de VRAI et de FAUX. La multiplication les transforme en 1 et 0, donc seules les lignes où tout est vrai gardent leur montant.

**La multiplication vaut un ET, l'addition vaut un OU.** Pour les quantités de Martigues ou de Lyon :

```
=SOMMEPROD(((A2:A6="Martigues")+(A2:A6="Lyon"))*C2:C6)
```

Résultat : 21. Ici, une ligne ne peut pas être à la fois à Martigues et à Lyon. Quand les deux conditions peuvent être vraies ensemble, la somme donnerait 2 et la ligne serait comptée deux fois. On écrit alors :

```
=SOMMEPROD((((A2:A6="Lyon")+(C2:C6>4))>0)*C2:C6)
```

Résultat : 26. La ligne 6, à Lyon et supérieure à 4, n'est comptée qu'une fois.

## Pourquoi SOMMEPROD renvoie-t-elle 0 ?

C'est l'erreur la plus fréquente. Cette formule, qui devrait compter les lignes de Lyon, renvoie 0 :

```
=SOMMEPROD(A2:A6="Lyon")
```

SOMMEPROD ne convertit pas les VRAI et FAUX toute seule : elle les ignore. C'est une opération qui fait la conversion. Il suffit d'ajouter un double signe moins :

```
=SOMMEPROD(--(A2:A6="Lyon"))
```

Résultat : 2. Dès qu'il y a une multiplication entre deux conditions, ce double signe devient inutile.

## Quatre calculs que SOMME.SI.ENS ne sait pas faire

**Comparer deux colonnes entre elles.** Compter les lignes où la quantité dépasse le prix : `=SOMMEPROD(--(C2:C6>D2:D6))`, soit 0 dans l'exemple.

**Filtrer sur une partie de date.** Pour additionner une année : `=SOMMEPROD((ANNEE(E2:E500)=2026)*F2:F500)`. Avec SOMME.SI.ENS, il faut deux critères, le début et la fin de l'année.

**Calculer une moyenne pondérée.** Le prix moyen pondéré par les quantités : `=SOMMEPROD(C2:C6;D2:D6)/SOMME(C2:C6)`, soit 17,64.

**Compter des valeurs différentes.** Le nombre de sites distincts : `=SOMMEPROD(1/NB.SI(A2:A6;A2:A6))`, soit 3. La plage ne doit contenir aucune cellule vide. Avec Microsoft 365 ou Excel 2021, `=NBVAL(UNIQUE(A2:A6))` fait la même chose plus vite.

## Point-virgule ou multiplication : quelle différence ?

Les deux écritures `=SOMMEPROD(C2:C6;D2:D6)` et `=SOMMEPROD(C2:C6*D2:D6)` donnent le même résultat, sauf sur deux points :

| Situation | Avec `;` | Avec `*` |
|---|---|---|
| Du texte dans une colonne de nombres | Compte pour 0 | `#VALEUR!` |
| Plages de tailles différentes | `#VALEUR!` | `#N/A` |

En pratique, gardez `*` entre les conditions et `;` avant la colonne à additionner. La formule résiste alors à un texte égaré, comme un tiret saisi à la place d'un zéro :

```
=SOMMEPROD((A2:A6="Martigues")*(B2:B6="Achat");C2:C6;D2:D6)
```

## Les pièges sur un vrai fichier

- **Les colonnes entières.** `A:A` oblige Excel à calculer plus d'un million de lignes à chaque fois. Limitez la plage, ou mieux, utilisez un [tableau structuré](/blog/les-tableaux-structures-excel-pourquoi-les-utiliser-systematiquement) : `tblMouvements[Site]`.
- **Une seule erreur contamine tout.** Un `#N/A` dans la plage donne `#N/A` en résultat. Corrigez la source plutôt que de masquer l'erreur.
- **Les conditions sans parenthèses.** `(A2:A6="Lyon"*C2:C6)` ne fait pas ce qu'on croit : la multiplication passe avant le signe égal.
- **La lenteur.** Quand SOMME.SI.ENS sait faire le calcul, elle est nettement plus rapide. Réservez SOMMEPROD à ce qu'elle seule peut exprimer.

## Quand passer à autre chose ?

Des centaines de SOMMEPROD sur des dizaines de milliers de lignes ralentissent chaque saisie. Un tableau croisé dynamique, une requête [Power Query](/blog/power-query-vs-formules-excel-quand-utiliser-lun-ou-lautre) ou une macro qui calcule à la demande prennent alors le relais. Quand les règles s'accumulent au point que personne ne relit plus les formules, c'est le moment d'envisager un [outil Excel sur mesure](/services/application-excel-sur-mesure), où chaque règle est écrite une seule fois, à un seul endroit.

## En résumé

Une condition vaut 1 ou 0, la multiplication vaut ET, l'addition vaut OU, et le double signe moins évite le résultat nul. Avec ces quatre repères, SOMMEPROD couvre presque tous les calculs conditionnels. Si vos formules pilotent des décisions et que leur logique n'est écrite nulle part, faites-les vérifier par quelqu'un qui ne les a pas construites.
