---
title: "Fonction SI Excel : SI.CONDITIONS, SI.MULTIPLE en pratique"
date: "2026-06-08"
updated: "2026-12-26"
slug: "formules-conditionnelles-excel-if-ifs-switch-et-cas-pratiques"
description: "Fonction SI dans Excel avec plusieurs conditions : ET, OU, SI imbriqués, SI.CONDITIONS, SI.MULTIPLE ou table de correspondance. Exemples et règle de choix."
service: "application-excel-sur-mesure"
---

# Fonction SI Excel : SI.CONDITIONS, SI.MULTIPLE en pratique

Pour un test à deux issues, utilisez SI. Pour des seuils successifs, SI.CONDITIONS. Pour traduire un code en libellé, SI.MULTIPLE. Et dès que la liste des cas change dans le temps, sortez-la de la formule et mettez-la dans un tableau. SI fonctionne partout ; les deux autres demandent Excel 2019, une version plus récente ou Microsoft 365.

## SI avec plusieurs conditions : ET et OU

La fonction SI s'écrit `=SI(test; si vrai; si faux)`. Pour une mesure en B2 qui doit rester entre 9,8 et 10,2 :

```
=SI(ET(B2>=9,8;B2<=10,2);"Conforme";"Non conforme")
```

`ET` exige que tout soit vrai. `OU` se contente d'un seul test vrai. Pour signaler une commande en retard ou bloquée :

```
=SI(OU(C2<AUJOURDHUI();D2="Bloquée");"À traiter";"")
```

**Attention aux cellules vides.** Si C2 est vide, Excel la considère comme égale à 0, donc antérieure à aujourd'hui : la ligne apparaît en retard. Il faut l'exclure :

```
=SI(C2="";"";SI(OU(C2<AUJOURDHUI();D2="Bloquée");"À traiter";""))
```

C'est l'erreur la plus courante dans les suivis d'échéances.

## SI.CONDITIONS : des seuils dans l'ordre

SI.CONDITIONS (IFS en anglais) teste les conditions l'une après l'autre et s'arrête à la première qui est vraie. Exemple de frais de port selon le poids en C2 :

```
=SI.CONDITIONS(C2<=1;5;C2<=5;8;C2<=10;12;VRAI;15)
```

Pour 5 kg, la formule renvoie 8. Pour 12 kg, elle renvoie 15.

Deux points à retenir :

- **L'ordre compte.** Si `C2<=10` était placé en premier, un colis de 1 kg paierait 12.
- **Il n'y a pas de cas « sinon ».** Sans le `VRAI` final, une valeur non prévue donne `#N/A`. Ce `VRAI` joue ce rôle.

La même formule avec des SI imbriqués fonctionne dans toutes les versions, mais se relit moins bien :

```
=SI(C2<=1;5;SI(C2<=5;8;SI(C2<=10;12;15)))
```

## SI.MULTIPLE : traduire un code

SI.MULTIPLE (SWITCH en anglais) compare une cellule à une liste de valeurs exactes :

```
=SI.MULTIPLE(D2;"M01";"Découpe";"M02";"Pliage";"M03";"Soudure";"Atelier inconnu")
```

Le dernier argument, seul, est la valeur par défaut. Ne l'oubliez pas : sans lui, un code nouveau donne `#N/A`. Et avec lui, choisissez un texte visible comme « Atelier inconnu » plutôt qu'un vide, pour qu'un oubli saute aux yeux.

SI.MULTIPLE ne sait pas faire de comparaison comme `>` ou `<=`. Pour des seuils, c'est SI.CONDITIONS.

## Quelle fonction conditionnelle choisir ?

| Besoin | Solution | Versions |
|---|---|---|
| Un test, deux issues | `SI` | Toutes |
| Plusieurs critères ensemble | `SI` avec `ET` ou `OU` | Toutes |
| Trois à six seuils stables | `SI.CONDITIONS` | 2019 et plus |
| Quelques codes fixes | `SI.MULTIPLE` | 2019 et plus |
| Liste longue, ou qui évolue | Table de correspondance | Toutes |

## Pourquoi une table vaut souvent mieux qu'une formule

Une grille de frais écrite dans une formule est invisible. Pour la changer, il faut ouvrir la formule, la corriger sans erreur, puis la recopier partout. Le jour où un tarif change, une partie du fichier garde l'ancien.

Placez plutôt les seuils dans un petit tableau :

| | H | I |
|---|---|---|
| **1** | À partir de (kg) | Frais |
| **2** | 0 | 5 |
| **3** | 1 | 8 |
| **4** | 5 | 12 |
| **5** | 10 | 15 |

```
=RECHERCHEV(C2;$H$2:$I$5;2;VRAI)
```

Ici le `VRAI` est voulu : on cherche la tranche, pas la valeur exacte, et la première colonne est bien triée. Pour 3 kg, la formule renvoie 8. Attention aux bornes : dans ce tableau, 5 kg tombe dans la tranche « à partir de 5 », donc 12, alors que `C2<=5` donnait 8. Ce genre de détail se vérifie avec le métier avant de coder.

Pour une correspondance exacte de codes, [RECHERCHEX](/blog/comment-utiliser-recherchex-la-nouvelle-formule-de-recherche-excel) ou [INDEX EQUIV](/blog/index-et-equiv-la-combinaison-la-plus-flexible-dexcel) jouent le même rôle. N'importe qui peut alors modifier la grille sans toucher à une formule.

## Trois erreurs fréquentes avec la fonction SI

- **Comparer un nombre à du texte.** `=SI(B2="10";…)` est faux si B2 contient le nombre 10. Retirez les guillemets.
- **Écrire `9<B2<11`.** Excel ne comprend pas l'encadrement : il calcule autre chose, sans erreur. Il faut `ET(B2>9;B2<11)`.
- **Renvoyer `"0"` au lieu de `0`.** Entre guillemets, c'est du texte, que SOMME ignore.

Pour compter ou additionner selon une condition, SI n'est pas le bon outil : voyez [NB.SI et SOMME.SI](/blog/nbsi-et-sommesi-formules-de-comptage-et-somme-conditionnelle).

## En résumé

Une formule conditionnelle doit pouvoir être relue par quelqu'un d'autre. Au-delà de quelques cas, une table de correspondance est plus sûre que n'importe quelle fonction. Quand les règles métier se comptent par dizaines, avec des exceptions, elles ont leur place dans un [outil Excel sur mesure](/services/application-excel-sur-mesure), documentées et testées, et mieux vaut alors être accompagné.
