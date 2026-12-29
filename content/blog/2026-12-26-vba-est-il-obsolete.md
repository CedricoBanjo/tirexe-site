---
title: "VBA est-il obsolète ? Ce qui change pour vos macros"
date: "2026-12-26"
slug: "vba-est-il-obsolete"
description: "VBA est-il obsolète ? Non, mais Excel web, VBScript et Office 64 bits touchent certaines macros. Lesquelles garder, lesquelles remplacer, et par quoi."
service: "reprise-macros-vba"
---

# VBA est-il obsolète ? Ce qui change pour vos macros

Non, VBA n'est pas obsolète. Il est toujours intégré à Excel pour Windows et pour Mac, et Microsoft n'a annoncé aucune date de fin. En revanche, il n'évolue presque plus, ne fonctionne pas dans Excel pour le web, et certaines de ses habitudes disparaissent. La bonne question n'est donc pas « faut-il tout réécrire ? » mais « quelles macros sont exposées, et à quoi ? ».

## Pourquoi entend-on que VBA va disparaître ?

Parce que l'on mélange plusieurs annonces réelles, qui ne concernent pas VBA lui-même :

- **VBScript**, un autre langage, est en cours de retrait de Windows ;
- **le nouvel Outlook** ne prend pas en charge les macros ;
- **les macros des fichiers venus d'internet** sont bloquées par défaut ;
- **Office Scripts et Python** sont apparus dans Excel, et l'on parle beaucoup d'eux.

Aucune de ces nouvelles n'arrête une macro Excel qui lit, calcule et écrit dans un classeur.

## Quelles macros sont réellement exposées ?

| Votre macro… | Risque | Que faire |
|---|---|---|
| calcule et met en forme dans Excel | Faible | Rien, sinon la documenter |
| doit fonctionner dans le navigateur | Bloquant | Office Scripts, ou une autre solution |
| utilise `VBScript.RegExp` ou un fichier `.vbs` | À traiter | Version récente de Microsoft 365, ou réécriture de cette partie |
| envoie des mails par Outlook | À surveiller | Garder l'Outlook classique, ou prévoir Power Automate |
| contient `Declare` sans `PtrSafe` | Bloquant en 64 bits | Adapter les déclarations |
| s'appuie sur un composant ancien (`.ocx`, Jet) | Fort | Remplacer le composant |
| tourne seule la nuit sur un serveur | Non pris en charge | Déplacer ce traitement |

Quelques précisions utiles :

**VBScript.** Les [versions 2508 et suivantes de Microsoft 365](https://devblogs.microsoft.com/microsoft365dev/how-to-prepare-vba-projects-for-vbscript-deprecation/) intègrent les expressions régulières directement dans VBA. Les dictionnaires, `Scripting.Dictionary`, ne sont pas concernés : ils viennent d'une autre bibliothèque.

**Outlook.** L'inquiétude était légitime, mais Microsoft [a annoncé en décembre 2026](https://mc.merill.net/message/MC1594989) que l'Outlook classique restera pris en charge jusqu'en 2035 au moins. Les macros d'[envoi depuis Excel](/blog/envoyer-un-mail-outlook-depuis-excel-vba) ont donc du temps devant elles, tant que l'entreprise garde cette version.

## Par quoi remplace-t-on VBA ?

Aucun outil ne le remplace entièrement. Chacun couvre une partie :

- **Power Query** pour importer, nettoyer et assembler. C'est le remplacement le plus fréquent, et souvent le plus rentable : beaucoup d'anciennes macros ne font que cela.
- **Office Scripts** pour automatiser un classeur partagé en ligne, éventuellement déclenché par Power Automate. Il fonctionne dans le navigateur, mais n'accède qu'au classeur : ni fichiers du poste, ni Outlook, ni Word, ni [réaction à une saisie](https://learn.microsoft.com/en-us/office/dev/scripts/resources/vba-differences).
- **Python dans Excel** pour des analyses statistiques et des graphiques. Il calcule dans des cellules et ne pilote pas Excel.
- **Power Automate** pour enchaîner des actions entre services en ligne, sans poste allumé.
- **Une base de données et une application** quand le besoin a dépassé Excel.

VBA garde l'avantage pour tout ce qui se passe sur le poste : formulaires de saisie, traitement de fichiers dans un dossier, production de documents Word ou PDF, dialogue avec Access.

## Faut-il encore développer en VBA aujourd'hui ?

Oui, dans ces conditions :

- les utilisateurs travaillent avec Excel installé sur leur poste ;
- le besoin est centré sur un classeur et des fichiers locaux ou réseau ;
- l'outil doit être utilisable tout de suite, sans nouvelle infrastructure ;
- quelqu'un pourra le maintenir.

Non, si l'outil doit fonctionner sur téléphone ou dans un navigateur, s'il doit tourner sans utilisateur, ou si des dizaines de personnes saisissent en même temps.

Un bon compromis consiste à limiter VBA à ce qu'il fait le mieux. Power Query prépare les données, une base les stocke si nécessaire, et VBA fournit les boutons, les contrôles et les documents. Le jour où une partie devra changer, le reste ne bougera pas.

## Comment préparer un parc de macros existant ?

1. **Lister** les classeurs `.xlsm` et `.xls` encore utilisés, avec leur responsable. Beaucoup ne servent plus.
2. **Classer** par importance : que se passe-t-il si celui-ci s'arrête demain ?
3. **Chercher dans le code** les mots `VBScript`, `.vbs`, `Declare`, `Outlook.Application`, `.ocx` et `Jet.OLEDB`. Quelques minutes par fichier suffisent.
4. **Tester** les plus importants sur un poste à jour, en Office 64 bits.
5. **Traiter** dans l'ordre : ce qui est critique et exposé d'abord. Le reste peut attendre.

Cette revue évite les deux erreurs opposées : tout réécrire dans la panique, ou tout découvrir le jour d'une mise à jour. Pour l'examen détaillé d'un fichier, suivez [la méthode de reprise de macros](/blog/faire-reprendre-des-macros-vba-existantes-par-ou-commencer).

## Et l'intelligence artificielle ?

Les assistants écrivent aujourd'hui du VBA correct pour des tâches courtes, et expliquent bien un code ancien. Ils ne connaissent ni vos règles métier ni les cas particuliers de vos données. Le travail se déplace : moins de frappe, plus de définition du besoin, de tests et de contrôle. Une macro produite en une minute, que personne ne sait vérifier, reste un risque.

## En résumé

VBA est un outil mature, pas un outil mort. Gardez les macros qui fonctionnent sur des postes équipés d'Excel, remplacez par Power Query celles qui ne font que nettoyer des données, et traitez en priorité celles qui dépendent de VBScript, de composants anciens ou du 32 bits. Si vous avez des dizaines de fichiers et aucun inventaire, une [reprise de macros](/services/reprise-macros-vba) menée avec un développeur commence justement par là.
