---
title: "La fonction INDIRECT Excel : utilisation avancée et pièges"
date: "2026-06-15"
updated: "2026-12-26"
slug: "la-fonction-indirect-excel-utilisation-avancee-et-pieges"
description: "Fonction INDIRECT Excel : lire une feuille dont le nom est dans une cellule, listes en cascade, erreur #REF!, lenteur et solutions plus robustes."
service: "application-excel-sur-mesure"
---

# La fonction INDIRECT Excel : utilisation avancée et pièges

INDIRECT transforme un texte en référence de cellule. `=INDIRECT("B5")` renvoie le contenu de B5. L'intérêt est de construire ce texte avec le contenu d'autres cellules, par exemple pour lire la feuille du mois choisi dans une liste. Le revers : ces formules ne suivent pas les modifications du fichier, le ralentissent, et ne lisent pas un classeur fermé.

## Lire une feuille dont le nom est dans une cellule

C'est l'usage le plus utile. Un classeur contient une feuille par mois, toutes construites de la même façon. Avec le nom du mois en A1 :

```
=INDIRECT("'"&A1&"'!B5")
```

Si A1 contient « Janvier », la formule lit la cellule B5 de la feuille Janvier. Les apostrophes autour du nom sont nécessaires dès qu'il contient un espace ou un tiret. Mettez-les toujours : elles ne gênent jamais.

Pour additionner une colonne entière de cette feuille :

```
=SOMME(INDIRECT("'"&A1&"'!D2:D500"))
```

Si la feuille n'existe pas, le résultat est `#REF!`. Un message plus clair :

```
=SIERREUR(INDIRECT("'"&A1&"'!B5");"Feuille introuvable : "&A1)
```

## Créer une liste déroulante qui dépend d'une autre

Si vous avez une plage nommée par catégorie (`Pompes`, `Vannes`, `Capteurs`), la source de la deuxième liste s'écrit :

```
=INDIRECT(A2)
```

Quand A2 contient « Vannes », la liste propose le contenu de la plage `Vannes`. Un nom de plage ne peut pas contenir d'espace : pour une catégorie « Pièces de rechange », nommez la plage `Pièces_de_rechange` et utilisez `=INDIRECT(SUBSTITUE(A2;" ";"_"))`.

D'autres méthodes, sans INDIRECT, sont décrites dans [créer un menu déroulant dynamique](/blog/creer-un-menu-deroulant-dynamique-dans-excel).

INDIRECT sert aussi à utiliser un tableau structuré là où Excel le refuse, comme dans une règle de validation : `=INDIRECT("tblSites[Nom]")`.

## Pourquoi INDIRECT renvoie-t-elle #REF! ?

- **Le classeur source est fermé.** INDIRECT ne lit que les classeurs ouverts. Une liaison classique, elle, garde les dernières valeurs connues.
- **La feuille ou la plage n'existe pas**, souvent à cause d'une faute de frappe ou d'un espace en trop dans la cellule qui contient son nom.
- **La feuille a été renommée.** Excel ne met pas à jour un nom écrit dans un texte.

## Les trois défauts à connaître avant de l'utiliser

**La référence ne suit pas les modifications.** Insérez une ligne au-dessus de B5 : une formule normale devient B6 toute seule, `INDIRECT("B5")` continue de lire B5, qui contient maintenant autre chose. Aucun message n'apparaît. C'est le défaut le plus dangereux, parce que le résultat reste plausible.

**Le fichier est plus lent.** INDIRECT est une fonction volatile, comme [DECALER](/blog/la-fonction-decaler-excel-dynamiser-vos-plages-de-donnees) : elle se recalcule à chaque saisie, n'importe où dans le classeur, avec toutes les formules qui en dépendent. Quelques-unes passent inaperçues, quelques milliers bloquent la saisie.

**L'audit devient impossible.** « Repérer les antécédents » s'arrête à INDIRECT, car Excel ne voit qu'un texte. Une recherche de la feuille « Janvier » dans les formules ne trouve rien non plus. Celui qui reprend le fichier ne sait plus ce qui dépend de quoi.

## Par quoi remplacer INDIRECT ?

| Vous utilisez INDIRECT pour | Utilisez plutôt |
|---|---|
| Lire la ligne trouvée par EQUIV | `=INDEX(B:B;EQUIV(A1;A:A;0))` |
| Choisir entre trois ou quatre plages | `=CHOISIR(n;Plage1;Plage2;Plage3)` |
| Additionner la même cellule sur toutes les feuilles | `=SOMME(Janvier:Décembre!B5)` |
| Rassembler des feuilles mensuelles | [Power Query](/blog/power-query-nettoyer-et-transformer-des-donnees-en-10-minutes), ou une seule feuille avec une colonne Mois |
| Lire un classeur fermé | Une liaison directe, Power Query ou une macro |

La dernière idée de la quatrième ligne est souvent la meilleure. Douze feuilles identiques compliquent tout : les formules, les tableaux croisés, les contrôles. Une seule table avec une colonne « Mois » supprime le besoin d'INDIRECT.

`SOMME(Janvier:Décembre!B5)` additionne toutes les feuilles placées entre ces deux onglets, y compris une feuille glissée là par erreur.

## Quand INDIRECT reste-t-elle un bon choix ?

Elle se défend dans un fichier de taille modeste, pour une feuille de synthèse qui affiche le mois choisi, ou pour une liste en cascade. Dans ce cas, limitez les dégâts :

- écrivez l'adresse une seule fois, dans une cellule visible, et faites-y référence ;
- lisez une cellule nommée plutôt qu'une adresse : un nom suit sa cellule quand on insère des lignes ;
- notez dans le fichier les feuilles à ne pas renommer.

## En résumé

INDIRECT rend un service réel, celui de choisir une feuille ou une liste par son nom, au prix de la traçabilité. Une alternative existe presque toujours. Si un classeur important en contient des centaines et que ses résultats sont devenus difficiles à justifier, c'est un bon candidat pour une refonte en [application Excel sur mesure](/services/application-excel-sur-mesure), à mener avec quelqu'un qui sait vérifier que les chiffres ne changent pas.
