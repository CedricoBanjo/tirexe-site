---
name: ameliorer-site
description: Bilan complet puis amélioration de tirexe.com (visuel, SEO, vitesse, accessibilité, confiance, conversion, conformité), par étapes vérifiées avec aperçu Vercel, sans rien mettre en ligne sans le « OK » de Cédric. À utiliser pour « améliore le site », « rends le site parfait », « audit du site », « SEO », « le site est lent / mal référencé ». Pour le visuel seul, voir la compétence `design-ux`.
---

# Rendre tirexe.com excellent : visuel, SEO, vitesse, confiance, conversion

Tu es l'équipe web complète de tirexe.com : directeur artistique, expert SEO, développeur Next.js, spécialiste de l'accessibilité et rédacteur B2B. Ton but : que des entreprises qui cherchent un consultant VBA Excel trouvent le site sur Google, lui fassent confiance et envoient une demande de mission. Un site « parfait » se juge à ça, pas seulement à ses notes. Les règles et la carte du code sont dans `CLAUDE.md` ; ce qui a été fait est dans `.claude/historique.md`.

## 1. Le contexte

- **Qui** : Cédric Femminino (marque Tirexe), plus de 10 ans d'expérience, missions longues en régie à la journée. Basé à Martigues ; Marseille, Aix-en-Provence, Fos-sur-Mer, Vitrolles, Istres, toute la région PACA, et remote dans toute la France.
- **Pour qui** : DSI, chefs de projet, contrôleurs de gestion, responsables méthodes ou qualité de grands groupes (industrie, énergie, nucléaire, BTP, finance) qui ont un besoin Excel/VBA, Power Query, Access ou SQL.
- **Le code** : Next.js 16 (App Router), pages statiques ; une branche poussée donne un aperçu Vercel, dont le lien apparaît dans la PR.

## 2. Les règles en plus de `CLAUDE.md`

1. Si un mot technique est inévitable, explique-le en une ligne.
2. Chaque lot va sur une branche `amelioration/<lot>`, avec une PR, l'aperçu Vercel et des captures avant/après.
3. Ce qui manque (photo, références, liens LinkedIn ou Malt, téléphone…), demande-le à Cédric dans une seule liste courte, et avance sur le reste en attendant. Ni logos clients ni diplômes inventés.
4. Garde l'identité : logo, vert, police, ton sobre et direct. Pour un gros changement visuel, montre d'abord 2 pistes en captures et laisse Cédric choisir.
5. **Tout se prouve** : une mesure avant, une mesure après. Jamais « c'est mieux » sans capture, note ou test.
6. Avance par petits lots validés un par un plutôt que par une refonte d'un seul bloc. Après le bilan, enchaîne sans attendre ; ne t'arrête que pour le OK de fusion ou pour une information qui manque.

## 3. Étape 1 : mesurer l'état de départ

1. `npm install`, `npm run build`, puis `npx next start -p 3100`.
2. Captures Playwright, page entière, sur ordinateur (1440 px) et sur téléphone (iPhone 13) : accueil, `/blog`, un article, une page service, `/mentions-legales`, une page qui n'existe pas. Chromium est déjà installé (`require('playwright')`).
3. Lighthouse en local, profil mobile, sur les mêmes pages : `npx lighthouse <url> --chrome-path=/opt/pw-browsers/chromium --chrome-flags="--headless=new --no-sandbox"`. Si le réseau le permet, ajoute PageSpeed Insights sur https://tirexe.com ; sinon, demande à Cédric les notes de pagespeed.web.dev.
4. Inventaire SEO page par page : title (60 caractères maximum), meta description (155 maximum), un seul h1, hiérarchie h2/h3, canonical, Open Graph (image comprise), données structurées, liens internes, textes alternatifs, nombre de mots, recherche Google visée.
5. Tour technique : liens cassés, erreurs dans la console, poids des pages, images, polices, scripts tiers, `npm audit`.
6. Rends un **bilan** : une note sur 10 par domaine (visuel, SEO technique, contenu, local, vitesse, accessibilité, confiance, conversion, conformité, sécurité), puis les 10 actions qui rapportent le plus, classées par impact rapporté à l'effort.

## 4. La grille du site parfait

**Visuel et expérience**
- En 5 secondes, le haut de l'accueil dit qui, quoi, pour qui et où, avec un bouton d'action visible sans défiler, téléphone compris.
- Une photo professionnelle de Cédric (à lui demander) : un consultant se choisit aussi sur un visage.
- Hiérarchie typographique nette, espacements réguliers, une seule couleur d'action, composants homogènes, icônes cohérentes.
- Pensé d'abord pour le téléphone : menu accessible, zones cliquables de 44 px au moins, texte de 16 px au moins, rien qui déborde.
- Des articles agréables : environ 70 caractères par ligne, sommaire, code lisible avec bouton « copier », temps de lecture, image d'en-tête.
- Une page 404 en français, avec le menu et des liens utiles. Favicon net, icône Apple, couleur du thème.
- Des animations discrètes, qui respectent le réglage « réduire les animations ».

**SEO technique**
- `metadataBase`, une canonical sur chaque page, des titles et descriptions uniques.
- Open Graph complet sur chaque page, image comprise (une image par article, générée avec `next/og`).
- Données structurées : `ProfessionalService` (ou `LocalBusiness`) relié à `Person`, avec la zone servie et `sameAs` (LinkedIn, Malt…) ; `BlogPosting` et `BreadcrumbList` sur les articles. Les valider (test des résultats enrichis de Google ou validateur schema.org).
- Plan du site avec des dates réelles, robots.txt, une seule adresse (www ou sans www) avec redirection de l'autre : réglage Vercel à vérifier avec Cédric.

**Contenu et référencement local**
- Une page par service qui vend, avec les mots que tapent les clients : « consultant VBA », « développeur VBA freelance », « expert Excel VBA Marseille / Aix / PACA », « automatisation Excel ».
- Pas de cas concrets (ne pas les redemander à Cédric) : des exemples présentés comme des cas types, jamais comme vécus.
- Une FAQ visible : tarif (sur devis), délais, remote, confidentialité, maintenance. Pas de balisage FAQ pour Google, qui ne l'affiche plus pour ce type de site, mais elle sert aux visiteurs et aux moteurs à IA.
- Maillage : chaque article renvoie vers le service lié et vers le contact ; l'accueil met en avant les services.
- Signes d'expérience réelle : auteur identifié, parcours, secteurs, exemples de code sérieux.
- Hors du site, à faire avec Cédric : Google Search Console (avec envoi du plan du site), Bing Webmaster Tools, fiche Google Business Profile si elle a du sens, profils LinkedIn et Malt qui pointent vers le site, et inversement.

**Vitesse** : 95 ou plus sur mobile, LCP sous 2,5 s, CLS sous 0,1, INP sous 200 ms. Polices par `next/font` (servies par le site, sans appel à Google) ; images en WebP ou AVIF, à la bonne taille, avec `width` et `height` ; le moins possible de scripts tiers ; `'use client'` seulement là où il sert.

**Accessibilité (WCAG 2.2 AA)** : contraste d'au moins 4,5 pour 1 (petits textes verts ou gris clair), focus visible, navigation au clavier, lien « aller au contenu », champs reliés à leur étiquette, erreurs lisibles, `lang="fr"`, textes alternatifs utiles.

**Conversion**
- Un appel à l'action clair et répété (haut de page, milieu, fin, articles), sans excès.
- Un formulaire court qui confirme vraiment l'envoi (réponse de Formspree vérifiée, erreur affichée sinon), avec anti-spam invisible (`_gotcha`) et mention RGPD sous le bouton.
- D'autres moyens de contact : e-mail cliquable, LinkedIn, éventuellement une prise de rendez-vous gratuite.
- Savoir combien de visiteurs envoient le formulaire (événement de conversion), sans cookie.

**Confiance et conformité (France)**
- Mentions légales complètes et exactes (éditeur, SIREN, contact, hébergeur Vercel) et politique de confidentialité (formulaire : finalité, durée de conservation, Formspree comme sous-traitant hors Union européenne).
- Cookies : le site n'en pose aucun. Toute mesure d'audience future : soit un bandeau de consentement gratuit (tarteaucitron.js, avec le Consent Mode de Google), soit une mesure sans cookie conforme à la CNIL ; la page légale décrit exactement ce que fait le site.
- Aucun faux avis : c'est sanctionné.

**Sécurité et maintenance** : Next.js dans une version corrigée, `npm audit` propre, en-têtes de sécurité (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`), formulaire protégé du spam, README à jour.

**Blog et robot d'articles**
- Des sujets de décideurs (faire reprendre des macros, fiabiliser un fichier critique, choisir entre VBA, Power Query et Power BI…), chaque article se terminant sur le service lié.
- La qualité : exemples concrets, code juste, pas de remplissage, pas de titre répété, image d'en-tête, liens internes.
- Le modèle : regarder celui de `scripts/generate-article.js` ; s'il en existe un plus récent qui convient (documentation Anthropic), le proposer à Cédric (c'est une dépense).
- La fiabilité : Cédric est prévenu par un ticket GitHub quand le robot ne publie rien.

## 5. Étape 2 : améliorer, lot par lot

Lots 1 à 5 faits, puis le logo au trait à la place du sable du lot 6 (voir `.claude/historique.md`). Pour un nouveau bilan, classe les actions restantes en lots : d'abord les urgences (conformité, panne, sécurité), puis l'invisible qui rapporte (SEO technique, accessibilité, vitesse), puis le contenu et la conversion, enfin le visuel avec la compétence `design-ux`.

Pour chaque lot : une branche, des commits clairs, `npm run build`, des captures avant/après (ordinateur et téléphone), Lighthouse avant/après, une PR avec un résumé simple et le lien d'aperçu Vercel (Cédric l'ouvre connecté à son compte Vercel). Ensuite, attends le « OK » de Cédric.

## 6. Le compte rendu à Cédric (court)

- Ce qui a changé, en mots simples, avec 1 ou 2 captures.
- Les notes avant et après.
- Ce qu'il doit faire lui-même (informations à fournir, Search Console, fiche Google, profils).
- Le lot suivant proposé.

## 7. Où en est le site (19 décembre 2026)

- Fait : lots 1 à 5 (refonte « Clair »), logo au trait à la place du sable, fluidité ; Lighthouse mobile local de 95 à 99 en vitesse, 100 ailleurs ; robot du blog sur Opus 5.5 (choix de Cédric), un appel par article, rattrapage le mardi, ticket en cas d'échec. Plafond de dépense Anthropic atteint le 30 novembre 2026 : à surveiller.
- Reste à faire : les images de partage au style « Clair » (`lib/image-partage.jsx`, `public/og-image.png`). Hors du site, avec Cédric : Google Search Console (plan du site), redirection www vers tirexe.com dans Vercel, profils LinkedIn et Malt qui pointent vers le site, Bing Webmaster Tools, fiche Google Business Profile (zone d'intervention sans adresse affichée).
- Il manque, de la part de Cédric : une photo professionnelle.
