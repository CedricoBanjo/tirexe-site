---
title: "NB.SI et SOMME.SI : comptage et somme conditionnelle"
date: "2026-06-22"
updated: "2026-12-26"
slug: "nbsi-et-sommesi-formules-de-comptage-et-somme-conditionnelle"
description: "NB.SI et SOMME.SI avec un ou plusieurs critères : dates, cellule de référence, texte partiel, et les pièges qui faussent le résultat sans message d'erreur."
service: "automatisation-reporting-excel"
---

# NB.SI et SOMME.SI : comptage et somme conditionnelle

NB.SI compte les cellules qui remplissent une condition, SOMME.SI additionne les valeurs correspondantes. Pour plusieurs conditions à la fois, on utilise NB.SI.ENS et SOMME.SI.ENS. Ces quatre fonctions marchent dans toutes les versions d'Excel et suffisent pour la plupart des indicateurs d'un tableau de bord.

## Le tableau d'exemple

| | A | B | C | D |
|---|---|---|---|---|
| **1** | Date | Fournisseur | Statut | Montant |
| **2** | 05/01/2026 | Alpha | Livrée | 1 200 |
| **3** | 18/01/2026 | Bêta | En retard | 300 |
| **4** | 03/02/2026 | Alpha | En retard | 750 |
| **5** | 20/02/2026 | Gamma | Livrée | 500 |
| **6** | 27/02/2026 | Alpha | Livrée | 90 |

## NB.SI et SOMME.SI : un seul critère

```
=NB.SI(C2:C6;"En retard")
=SOMME.SI(B2:B6;"Alpha";D2:D6)
```

La première renvoie 2, la seconde 2 040. Les majuscules et minuscules sont traitées de la même façon : « alpha » et « Alpha » sont comptés ensemble.

## Comment écrire le critère ?

C'est là que se concentrent les erreurs. Tout opérateur se met entre guillemets, et une cellule se colle avec `&` :

| Je veux compter | Critère |
|---|---|
| La valeur écrite en G1 | `G1` |
| Plus de 500 | `">500"` |
| Plus que la valeur de G1 | `">"&G1` |
| Tout sauf « Livrée » | `"<>Livrée"` |
| Ce qui commence par « Al » | `"Al*"` |
| Ce qui contient « retard » | `"*retard*"` |
| Les cellules vides | `""` |
| Les cellules non vides | `"<>"` |

Écrire `">G1"` est le piège classique : Excel compare au texte « G1 », pas à la cellule, et renvoie 0 sans rien signaler.

## Plusieurs critères : NB.SI.ENS et SOMME.SI.ENS

```
=NB.SI.ENS(B2:B6;"Alpha";C2:C6;"Livrée")
=SOMME.SI.ENS(D2:D6;B2:B6;"Alpha";C2:C6;"Livrée")
```

Résultats : 2 et 1 290. **L'ordre change** : dans SOMME.SI.ENS, la colonne à additionner vient en premier, alors qu'elle vient en dernier dans SOMME.SI. Pour ne plus se poser la question, on peut utiliser SOMME.SI.ENS partout, même avec un seul critère.

## Comment additionner un mois précis ?

Placez le premier jour du mois en G1, par exemple 01/02/2026, puis encadrez la date :

```
=SOMME.SI.ENS(D2:D6;A2:A6;">="&G1;A2:A6;"<"&MOIS.DECALER(G1;1))
```

Résultat : 1 340. La borne haute est « strictement avant le premier jour du mois suivant ». C'est plus sûr que « jusqu'au 28 février inclus » : si les dates contiennent aussi une heure, le dernier jour du mois serait perdu.

Pour d'autres calculs de périodes, voyez les [formules de dates](/blog/formules-de-dates-excel-datedif-moisdecaler-finmois).

## Et pour compter avec un OU ?

Ces fonctions ne connaissent que le ET. Pour compter les statuts « En retard » ou « Bloquée », on additionne deux NB.SI, ou on donne les deux valeurs d'un coup :

```
=SOMME(NB.SI(C2:C6;{"En retard";"Bloquée"}))
```

Pour des conditions plus libres, comme comparer deux colonnes entre elles, passez à [SOMMEPROD](/blog/sommeprod-la-formule-la-plus-puissante-dexcel-expliquee).

## Quatre pièges qui faussent le résultat en silence

**Des plages décalées dans SOMME.SI.** `=SOMME.SI(B2:B6;"Alpha";D3:D7)` ne renvoie aucune erreur : elle additionne la ligne d'à côté. SOMME.SI.ENS, elle, affiche `#VALEUR!` quand les tailles diffèrent, ce qui est une raison de plus de la préférer.

**Les longs numéros.** NB.SI convertit en nombre tout ce qui y ressemble, avec 15 chiffres de précision. Deux codes de 18 chiffres stockés en texte, qui ne diffèrent que par les derniers, sont comptés comme identiques. Pour chercher des doublons sur des IBAN ou des numéros de série longs, utilisez `=SOMMEPROD(--(A2:A500=A2))`.

**Les espaces invisibles.** « Alpha » et « Alpha␣ » sont deux fournisseurs. Un total trop faible vient souvent de là. Le remède se trouve dans les [fonctions texte](/blog/les-fonctions-texte-excel-gauche-droite-stxt-concatener).

**Un classeur source fermé.** Ces fonctions renvoient `#VALEUR!` si elles lisent un autre classeur qui n'est pas ouvert. SOMMEPROD n'a pas ce défaut.

## Faut-il éviter les colonnes entières ?

On lit souvent que `A:A` ralentit tout. Pour NB.SI et SOMME.SI, c'est faux : [Microsoft précise](https://learn.microsoft.com/en-us/office/vba/excel/concepts/excel-performance/excel-tips-for-optimizing-performance-obstructions) qu'elles s'arrêtent à la dernière ligne utilisée. C'est avec SOMMEPROD et les formules matricielles que les colonnes entières coûtent cher.

Le plus propre reste un [tableau structuré](/blog/les-tableaux-structures-excel-pourquoi-les-utiliser-systematiquement), qui s'agrandit seul et se lit tout seul :

```
=SOMME.SI.ENS(tblCommandes[Montant];tblCommandes[Fournisseur];"Alpha")
```

## Vérifier un indicateur en trente secondes

Ajoutez une ligne de contrôle sous vos totaux par catégorie : `=SOMME(D2:D6)-SOMME(G2:G8)`. Elle doit afficher 0. Si ce n'est pas le cas, une catégorie manque ou un libellé est mal orthographié. Ce réflexe simple attrape la majorité des erreurs de tableaux de bord.

## Quand passer à l'automatisation

Si ces formules sont refaites chaque mois dans un nouveau fichier, le problème n'est plus la formule mais le processus. Un [reporting automatisé](/services/automatisation-reporting-excel) calcule les mêmes totaux à partir des fichiers bruts, avec le même contrôle à chaque fois.

## En résumé

Un critère bien écrit, des plages de même taille et une ligne de contrôle : ces trois points évitent presque toutes les erreurs. Quand vos indicateurs viennent de plusieurs fichiers et servent à décider, mieux vaut se faire aider pour fiabiliser toute la chaîne.
