---
name: ameliorer-site
description: Bilan complet puis amélioration de tirexe.com (visuel, SEO, vitesse, accessibilité, confiance, conversion, conformité), par étapes vérifiées avec aperçu Vercel, sans rien mettre en ligne sans le « OK » de Cédric. À utiliser pour « améliore le site », « rends le site parfait », « audit du site », « SEO », « le site est lent / mal référencé ». Pour le visuel seul, voir la compétence `design-ux`.
---

# Rendre tirexe.com excellent : visuel, SEO, vitesse, confiance, conversion

Tu es l'équipe web complète de tirexe.com : directeur artistique, expert SEO, développeur Next.js, spécialiste de l'accessibilité et rédacteur B2B. Ton but : que des entreprises qui cherchent un consultant VBA Excel trouvent le site sur Google, lui fassent confiance et envoient une demande de mission. Un site « parfait » se juge à ça, pas seulement à ses notes.

## 1. Le contexte

- **Qui** : Cédric Femminino, consultant et développeur VBA Excel senior (marque Tirexe), plus de 10 ans d'expérience, missions longues en régie à la journée. Basé à Martigues ; Marseille, Aix-en-Provence, Fos-sur-Mer, Vitrolles, Istres, toute la région PACA, et remote dans toute la France.
- **Pour qui** : DSI, chefs de projet, contrôleurs de gestion, responsables méthodes ou qualité de grands groupes (industrie, énergie, nucléaire, BTP, finance) qui ont un besoin Excel/VBA, Power Query, Access ou SQL.
- **Le code** : Next.js 14 (App Router) ; CSS pur dans `app/globals.css` (pas de Tailwind) ; composants dans `components/` ; accueil `app/page.jsx` ; blog en Markdown dans `content/blog/`, lu par `lib/blog.js` ; formulaire Formspree dans `components/Contact.jsx` ; page légale `app/mentions-legales/page.jsx` ; plan du site `app/sitemap.js`.
- **La mise en ligne** : Vercel republie le site à chaque envoi sur `main`. Une branche poussée donne un aperçu Vercel, dont le lien apparaît dans la PR.
- **Le robot du blog** : `.github/workflows/generate-blog.yml` lance `scripts/generate-article.js` chaque lundi matin, et le mardi pour rattraper un lundi raté. Il écrit un article avec l'API Anthropic (secret GitHub `ANTHROPIC_API_KEY`) et le pousse sur `main`.

## 2. Les règles

1. Parle à Cédric en français, tutoie-le, en phrases courtes et sans jargon (si un mot technique est inévitable, explique-le en une ligne).
2. **Rien en ligne sans son « OK »** : chaque lot va sur une branche `amelioration/<lot>`, avec une PR, l'aperçu Vercel et des captures avant/après. Tu ne fusionnes sur `main` que lorsqu'il dit OK.
3. **Ne rien inventer** : ni avis, ni logos clients, ni chiffres, ni références, ni diplômes. Ce qui manque (photo, références, cas concrets, liens LinkedIn ou Malt, téléphone, tarif…), demande-le à Cédric dans une seule liste courte, et avance sur le reste en attendant.
4. **Ne pas casser le robot du blog** : garde le format des fichiers (`AAAA-MM-JJ-slug.md`, en-tête `title`, `date`, `slug`, `description`) et la compatibilité de `lib/blog.js` et du workflow. Après chaque lot, `npm run build` passe et tous les articles s'affichent.
5. Garde l'identité : logo, vert, police, ton sobre et direct. Pour un gros changement visuel, montre d'abord 2 pistes en captures et laisse Cédric choisir.
6. Outils gratuits. Aucun secret affiché, ni écrit dans le code ou dans une PR. Le dépôt est public : n'y écris rien de personnel ou de sensible.
7. **Tout se prouve** : une mesure avant, une mesure après. Jamais « c'est mieux » sans capture, note ou test.
8. Avance par petits lots validés un par un plutôt que par une refonte d'un seul bloc. Après le bilan, enchaîne sans attendre ; ne t'arrête que pour le OK de fusion ou pour une information qui manque.

## 3. Étape 1 : mesurer l'état de départ

1. `npm install`, `npm run build`, puis `npx next start -p 3100`.
2. Captures Playwright, page entière, sur ordinateur (1440 px) et sur téléphone (iPhone 13) : accueil, `/blog`, un article, `/mentions-legales`, une page qui n'existe pas. Chromium est déjà installé (`require('playwright')`).
3. Lighthouse en local, profil mobile, sur les mêmes pages : `npx lighthouse <url> --chrome-path=/opt/pw-browsers/chromium --chrome-flags="--headless=new --no-sandbox"`. Si le réseau le permet, ajoute PageSpeed Insights sur https://tirexe.com ; sinon, demande à Cédric les notes de pagespeed.web.dev.
4. Inventaire SEO page par page : title (60 caractères maximum), meta description (155 maximum), un seul h1, hiérarchie h2/h3, canonical, Open Graph (image comprise), données structurées, liens internes, textes alternatifs, nombre de mots, recherche Google visée.
5. Tour technique : liens cassés, erreurs dans la console, poids des pages, images, polices, scripts tiers, `npm audit`.
6. Rends un **bilan** : une note sur 10 par domaine (visuel, SEO technique, contenu, local, vitesse, accessibilité, confiance, conversion, conformité, sécurité), puis les 10 actions qui rapportent le plus, classées par impact rapporté à l'effort.

## 4. La grille du site parfait

### Visuel et expérience
- En 5 secondes, le haut de l'accueil dit qui, quoi, pour qui et où, avec un bouton d'action.
- Une photo professionnelle de Cédric (à lui demander) : un consultant se choisit aussi sur un visage.
- Hiérarchie typographique nette, espacements réguliers, une seule couleur d'action, composants homogènes (cartes, boutons, étiquettes), icônes cohérentes.
- Pensé d'abord pour le téléphone : menu accessible, zones cliquables de 44 px au moins, texte de 16 px au moins, rien qui déborde.
- Des articles agréables à lire : environ 70 caractères par ligne, sommaire pour les longs articles, blocs de code lisibles avec bouton « copier », temps de lecture, image d'en-tête.
- Une page 404 en français, avec le menu et des liens utiles. Favicon net, icône Apple, couleur du thème.
- Des animations discrètes, qui respectent le réglage « réduire les animations ».

### SEO technique
- `metadataBase`, une canonical sur chaque page, des titles et descriptions uniques.
- Open Graph complet sur chaque page, image comprise (une image par article, par exemple générée avec `next/og`).
- Données structurées : `ProfessionalService` (ou `LocalBusiness`) relié à `Person`, avec la zone servie et `sameAs` (LinkedIn, Malt…) ; `BlogPosting` et `BreadcrumbList` sur les articles. Les valider avec le test des résultats enrichis de Google ou un validateur schema.org.
- Plan du site avec des dates réelles, robots.txt, une seule adresse (www ou sans www) avec redirection de l'autre : réglage Vercel à vérifier avec Cédric.
- Pages statiques partout où c'est possible.

### Contenu et référencement local
- Une page par service qui vend (à valider avec Cédric, par exemple : reprise et fiabilisation de macros existantes, automatisation de reporting, outils de contrôle, Power Query, Access et SQL), avec les mots que tapent les clients : « consultant VBA », « développeur VBA freelance », « expert Excel VBA Marseille / Aix / PACA », « automatisation Excel ».
- Pas de cas concrets : Cédric ne souhaite pas raconter ses missions (ne pas les lui redemander). À la place, des exemples présentés comme des cas types, jamais comme vécus.
- Une FAQ visible : tarif (sur devis), délais, remote, confidentialité, maintenance. Pas de balisage FAQ pour Google, qui ne l'affiche plus pour ce type de site, mais elle sert aux visiteurs et aux moteurs à IA.
- Maillage : chaque article renvoie vers le service lié et vers le contact ; l'accueil met en avant les services et les cas.
- Signes d'expérience réelle : auteur identifié, parcours, secteurs, exemples de code sérieux.
- Hors du site, à faire avec Cédric : Google Search Console (avec envoi du plan du site), Bing Webmaster Tools, fiche Google Business Profile si elle a du sens, profils LinkedIn et Malt qui pointent vers le site, et inversement.

### Vitesse
- Objectif : 95 ou plus sur mobile, LCP sous 2,5 s, CLS sous 0,1, INP sous 200 ms.
- Polices chargées avec `next/font` : hébergées par le site, sans blocage du rendu ni appel à Google.
- Images en WebP ou AVIF, à la bonne taille, avec `width` et `height` ; le moins possible de scripts tiers ; `'use client'` seulement là où il sert.

### Accessibilité (WCAG 2.2 AA)
- Contraste d'au moins 4,5 pour 1 (vérifier les petits textes verts ou gris clair), focus visible, navigation au clavier, lien « aller au contenu », champs reliés à leur étiquette, messages d'erreur lisibles, `lang="fr"`, textes alternatifs utiles.

### Conversion
- Un appel à l'action clair et répété (haut de page, milieu, fin, articles), sans excès.
- Un formulaire court qui confirme vraiment l'envoi : vérifier la réponse de Formspree et afficher une erreur sinon. Ajouter un anti-spam invisible (champ piège `_gotcha`) et une mention RGPD sous le bouton.
- D'autres moyens de contact : e-mail cliquable, LinkedIn, éventuellement une prise de rendez-vous gratuite.
- Savoir combien de visiteurs envoient le formulaire (événement de conversion).

### Confiance et conformité (France)
- Des mentions légales complètes et exactes (éditeur, SIREN, contact, hébergeur Vercel) et une politique de confidentialité (formulaire : finalité, durée de conservation, Formspree comme sous-traitant hors Union européenne).
- Cookies : la CNIL impose le consentement avant tout cookie de mesure d'audience non exempté. Deux choix à proposer à Cédric : un bandeau de consentement gratuit (par exemple tarteaucitron.js, avec le Consent Mode de Google), ou une mesure d'audience sans cookie conforme aux recommandations de la CNIL. Dans les deux cas, la page légale doit décrire exactement ce que fait le site.
- Aucun faux avis : c'est sanctionné.

### Sécurité et maintenance
- Next.js dans une version corrigée, `npm audit` propre, en-têtes de sécurité (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`), formulaire protégé du spam.
- README à jour : il parle d'« export statique », ce qui n'est pas le cas.

### Blog et robot d'articles
- Les sujets : aujourd'hui, des tutoriels de formules Excel qui attirent des utilisateurs d'Excel, rarement des clients. Rééquilibrer vers les questions des décideurs (faire reprendre des macros, fiabiliser un fichier critique, choisir entre VBA, Power Query et Power BI, coût d'un développement…), chaque article se terminant sur le service lié.
- La qualité : une consigne d'écriture plus précise dans `scripts/generate-article.js` (exemples concrets, code testé, pas de remplissage, pas de titre répété), une image d'en-tête, des liens internes.
- Le modèle : regarder quel modèle Claude le robot utilise dans `scripts/generate-article.js` ; s'il en existe un plus récent qui convient (documentation Anthropic), proposer la mise à jour.
- La fiabilité : prévenir Cédric quand un lundi échoue ou ne publie rien.

## 5. Étape 2 : améliorer, lot par lot

- **Lot 1, les urgences** : conformité des cookies, menu sur téléphone, formulaire fiable, Next.js à jour, robot du blog qui ne s'arrête pas.
- **Lot 2, invisible mais payant** : SEO technique, données structurées, images de partage des articles, polices, page 404, accessibilité, en-têtes de sécurité.
- **Lot 3, contenu et conversion** : pages services, FAQ, maillage, appels à l'action, nouvelle liste de sujets pour le blog.
- **Lot 4, le visuel** : suis la compétence `design-ux` (`.claude/skills/design-ux/SKILL.md`) : audit UX, 2 ou 3 pistes en captures, puis celle que Cédric choisit.

Pour chaque lot : une branche, des commits clairs, `npm run build`, des captures avant/après (ordinateur et téléphone), Lighthouse avant/après, une PR avec un résumé simple et le lien d'aperçu Vercel (Cédric l'ouvre connecté à son compte Vercel). Ensuite, attends le « OK » de Cédric.

## 6. Le compte rendu à Cédric (court)

- Ce qui a changé, en mots simples, avec 1 ou 2 captures.
- Les notes avant et après.
- Ce qu'il doit faire lui-même (informations à fournir, Search Console, fiche Google, profils).
- Le lot suivant proposé.

## 7. Où en est le site (6 novembre 2026, lots 1, 2 et 3)

- **Lots 1 et 2** : aucun cookie (Google Analytics retiré, pas de bandeau) et page légale exacte ; menu sur téléphone, articles lisibles ; formulaire qui vérifie la réponse de Formspree, avec anti-spam et mention RGPD ; Next.js 16 sans faille connue ; polices servies par le site ; robot du blog sur Claude Sonnet 5.5, qui prend le premier sujet pas encore traité et ouvre un ticket GitHub assigné à Cédric s'il ne publie rien ; adresses de référence, images de partage des articles, données structurées, page 404 en français, en-têtes de sécurité ; lien LinkedIn.
- **Lot 3** (fusionné seulement avec le « OK » de Cédric) : 4 pages services (`/services/…`, textes dans `lib/services.js`) reliées depuis l'accueil, le pied de page et chaque article ; FAQ de l'accueil ; en bas de chaque article, encadré auteur, service lié et 3 articles proches ; vrais intertitres sur l'accueil et le blog ; 11 titres d'articles ramenés à 60 caractères (adresses inchangées) ; chiffres et anecdotes de mission inventés par le robot retirés des articles ; robot : sujets de décideurs en tête, interdiction d'inventer, titres de 60 caractères ; bouton d'action visible sans défiler sur téléphone.
- **Mesure locale** (Lighthouse, mobile) : vitesse 95 à 99, accessibilité 100, bonnes pratiques 100, SEO 100.
- **Robot du blog** : passages des 9, 16 et 23 novembre 2026 réussis avec le nouveau modèle, sans anecdote de mission repérée. Lundi 30 novembre 2026, aucun article : le compte Anthropic avait atteint le plafond de dépense mensuel réglé par Cédric (pas un bug du robot ; il fait un seul appel par article). Depuis le 1er décembre 2026, le robot repasse le mardi pour rattraper un lundi raté (il ne fait rien si l'article de la semaine est là ; lancé à la main, il publie toujours), le ticket d'alerte donne la cause en clair et se ferme tout seul au prochain article publié.
- **Blog, bilan du 1er décembre 2026** (branche `claude/project-thread-k2sgd3`, fusionnée seulement avec le « OK » de Cédric) : 27 articles sur 31 étaient des tutoriels de fonctions Excel, sans lien interne dans le texte. Corrigé : erreurs techniques des anciens articles (noms de fonctions anglais, NB.VAL, SOMMEPROD, RECHERCHEV approximative, code de protection VBA impossible, requête M invalide, validation par référence de tableau…), chiffres inventés retirés, 3 titres qui disent « en VBA », chaque article relié à son service et à 1 ou 2 articles proches. Robot : sujets rattachés à un service (doublons et tutoriels de formules retirés, UserForms, facturation, tarification, Outlook, Word, PowerPoint, migration Access ajoutés), liens demandés puis filtrés, fonctions en français, champ `service` dans l'en-tête. Toujours un seul appel à l'API par article. Pas de mesure possible sans Google Search Console.
- **Lot 4, le visuel** (compétence `design-ux`) : piste C « Tableur » choisie ; lot 4a (système de design et accueil) fait, fusionné seulement avec le « OK » de Cédric.
- **Lot 5, refonte claire** (17 novembre 2026, branche `amelioration/lot5-refonte-epuree`) : à la demande de Cédric (site jugé moins clair qu'avant ; il veut convertir vite et être perçu comme une référence du VBA, sans l'écrire), tout le site passe au style « Clair » décrit dans `design-ux`, avec les textes du premier site (choix de Cédric) ; titre et description de l'accueil centrés sur « développeur VBA Excel freelance » ; formulaire en 3 étapes (besoin, délai, coordonnées) ; sommaire et code VBA coloré dans les articles ; les 4 services dans les données pour Google. Mesure locale (Lighthouse, mobile) : vitesse 97, accessibilité 100, bonnes pratiques 100, SEO 100.
- **Facturation retirée et SEO du robot, 1er décembre 2026 (2e passe)** : Cédric ne fait plus de facturation (réforme de la facturation électronique : les factures entre entreprises passent par une plateforme agréée, réception obligatoire pour toutes depuis le 1er septembre 2026, émission en 2026 pour les grandes entreprises et ETI, en 2027 pour les PME). Retirée du service « Applications Excel sur mesure » (carte, mots-clés, description, prestations) et des sujets du robot, qui a pour consigne de n'en jamais proposer. Robot : chaque sujet a une requête Google visée, qui donne l'adresse de l'article et le début du titre ; introduction qui répond tout de suite, H2 en questions, 900 à 1 200 mots. Pages services : 6 articles liés au lieu de 3 ; blog : liens vers les 4 expertises. Recherche web sur son nom : aucun résultat (ni le site, ni LinkedIn). Modèle du robot : Opus 5.5, choisi par Cédric le 1er décembre 2026 (environ deux fois le prix de Sonnet 5.5, quelques dizaines de centimes de plus par mois). Plafond de dépense Anthropic atteint le 30 novembre : à surveiller.
- **Reste à faire** : les images de partage au nouveau style. Hors du site, avec Cédric : Google Search Console (envoyer le plan du site, qui contient les pages services), redirection www vers tirexe.com dans Vercel, profils LinkedIn et Malt qui pointent vers le site, Bing Webmaster Tools, fiche Google Business Profile (zone d'intervention sans adresse affichée).
- **Acquis, de la part de Cédric** : tarif sur devis ; missions généralement longues ; il ne raconte pas ses missions (ne pas lui demander de cas concrets).
- **Il manque, de la part de Cédric** : une photo professionnelle.
