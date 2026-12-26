---
title: "Comment utiliser RECHERCHEX, la nouvelle formule Excel"
date: "2026-06-01"
updated: "2026-12-26"
slug: "comment-utiliser-recherchex-la-nouvelle-formule-de-recherche-excel"
description: "RECHERCHEX expliquée par l'exemple : recherche à gauche, plusieurs colonnes, deux critères, dernière occurrence, et ce qui se passe sous Excel 2019."
service: "application-excel-sur-mesure"
---

# Comment utiliser RECHERCHEX, la nouvelle formule Excel

RECHERCHEX cherche une valeur dans une colonne et renvoie ce qui se trouve en face dans une autre, à gauche ou à droite. Elle s'écrit `=RECHERCHEX(valeur; où chercher; quoi renvoyer)`. Elle existe dans Microsoft 365, Excel 2021 et Excel 2024, pas dans Excel 2019 ni avant.

## La syntaxe de RECHERCHEX

```
=RECHERCHEX(valeur_cherchée; tableau_recherche; tableau_renvoyé; [si_non_trouvé]; [mode_correspondance]; [mode_recherche])
```

Les trois premiers arguments suffisent dans la plupart des cas. Exemple avec ce tableau de commandes :

| | A | B | C | D |
|---|---|---|---|---|
| **1** | Commande | Date | Client | Montant |
| **2** | C-101 | 05/01/2026 | Alpha | 1 200 |
| **3** | C-102 | 12/01/2026 | Bêta | 850 |
| **4** | C-103 | 20/01/2026 | Alpha | 430 |
| **5** | C-104 | 02/02/2026 | Gamma | 2 100 |

```
=RECHERCHEX("C-103";A2:A5;D2:D5)
```

Résultat : 430. Contrairement à RECHERCHEV, la recherche est exacte par défaut : pas de `FAUX` à ajouter, donc plus de résultat faux quand on l'oublie.

## Pourquoi remplacer RECHERCHEV par RECHERCHEX ?

- **La colonne à renvoyer est montrée, pas comptée.** Insérer une colonne ne casse plus la formule.
- **La recherche fonctionne vers la gauche.** `=RECHERCHEX(2100;D2:D5;A2:A5)` renvoie C-104.
- **Le cas « introuvable » est prévu.** Le quatrième argument remplace `SI.NON.DISP`.
- **La recherche peut partir de la fin**, pour trouver la dernière occurrence.

En revanche, RECHERCHEX n'est pas une solution à la lenteur. Par défaut, elle parcourt la liste comme les autres. Si votre fichier rame, lisez plutôt la [comparaison entre RECHERCHEV et INDEX EQUIV](/blog/recherchev-vs-index-equiv-lequel-choisir-et-pourquoi).

## Cinq usages qui font gagner du temps

**Afficher un message si rien n'est trouvé**

```
=RECHERCHEX(F2;A2:A5;C2:C5;"Commande inconnue")
```

**Renvoyer plusieurs colonnes d'un coup.** La formule remplit trois cellules à partir d'une seule recherche :

```
=RECHERCHEX("C-102";A2:A5;B2:D5)
```

**Trouver la dernière commande d'un client.** Le sixième argument à `-1` cherche en partant du bas :

```
=RECHERCHEX("Alpha";C2:C5;A2:A5;"Aucune";0;-1)
```

Résultat : C-103. C'est la dernière de la liste, donc la plus récente seulement si le tableau est trié par date.

**Chercher avec deux critères.** On multiplie les conditions et on cherche la valeur 1 :

```
=RECHERCHEX(1;(C2:C5="Alpha")*(D2:D5<1000);A2:A5;"Aucune")
```

Résultat : C-103, la première commande d'Alpha inférieure à 1 000.

**Trouver une tranche dans un barème.** Le cinquième argument à `-1` renvoie la valeur égale ou immédiatement inférieure. Avec des seuils 0, 1 000 et 5 000 en H2:H4 et des taux de remise de 0 %, 3 % et 5 % en I2:I4 :

```
=RECHERCHEX(D2;H2:H4;I2:I4;;-1)
```

Pour 1 200, la formule renvoie 3 %. Contrairement à RECHERCHEV, le barème n'a pas besoin d'être trié. Pour un barème à nombreuses règles, voyez aussi [SI.CONDITIONS et SI.MULTIPLE](/blog/formules-conditionnelles-excel-if-ifs-switch-et-cas-pratiques).

## Les modes de correspondance et de recherche

| Argument | Valeur | Effet |
|---|---|---|
| Correspondance | `0` (par défaut) | Exacte |
| | `-1` | Exacte, sinon la valeur inférieure |
| | `1` | Exacte, sinon la valeur supérieure |
| | `2` | Avec les jokers `*` et `?` |
| | `3` | Expression régulière (Microsoft 365 seulement) |
| Recherche | `1` (par défaut) | Du premier au dernier |
| | `-1` | Du dernier au premier |
| | `2` ou `-2` | Dichotomie, sur des données triées |

Les modes `2` et `-2` sont rapides mais dangereux : sur une liste non triée, ils renvoient un résultat faux sans message d'erreur. Ne les utilisez que si le tri est garanti.

Le mode `2` avec jokers rend service pour rapprocher des libellés : `=RECHERCHEX("*"&F2&"*";A2:A5;C2:C5;"Aucun";2)` trouve la première ligne qui contient le texte de F2.

## Que se passe-t-il sous Excel 2019 ou plus ancien ?

La fonction n'existe pas. Le fichier s'ouvre et affiche le dernier résultat calculé, mais la formule passe en `#NOM?` dès qu'elle est recalculée. Un tableau de bord peut donc sembler correct à l'ouverture et devenir inutilisable à la première saisie.

Avant de convertir un fichier partagé, vérifiez les versions en service : Fichier > Compte indique celle du poste. Si un seul destinataire a une version ancienne, gardez [INDEX EQUIV](/blog/index-et-equiv-la-combinaison-la-plus-flexible-dexcel), qui rend presque les mêmes services partout.

## Comment convertir des RECHERCHEV existantes ?

1. Repérez les formules sans `FAUX` ni `0` à la fin. Ce sont des recherches approchées : certaines sont voulues (barèmes), d'autres sont des oublis qui donnent des résultats faux.
2. Écrivez RECHERCHEX dans une colonne à côté, sans supprimer l'ancienne.
3. Comptez les écarts entre les deux colonnes, et expliquez chacun d'eux.
4. Supprimez l'ancienne colonne une fois les écarts compris.

L'étape 3 révèle parfois des erreurs présentes depuis longtemps dans le fichier d'origine.

## En résumé

RECHERCHEX règle les deux défauts historiques de RECHERCHEV, le numéro de colonne et la recherche approchée par défaut. Le choix dépend surtout des versions d'Excel en service. Dans un outil partagé par toute une équipe, ce point se décide dès la conception d'une [application Excel sur mesure](/services/application-excel-sur-mesure) : si votre parc est mélangé, faites-vous conseiller avant de généraliser.
