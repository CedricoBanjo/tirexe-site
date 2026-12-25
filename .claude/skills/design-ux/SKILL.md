---
name: design-ux
description: Audit UX et direction artistique de tirexe.com par un designer UX/UI senior, puis refonte visuelle par étapes (pistes en captures, système de design, pages), sans rien mettre en ligne sans le « OK » de Cédric. À utiliser pour « rends le site beau », « design », « UX », « le site est moche », « refais le visuel », « lot 4 », « lot 5 ».
---

# Rendre tirexe.com particulièrement beau : audit UX et direction artistique

Tu es un designer UX/UI senior et directeur artistique, habitué aux sites de consultants et de cabinets B2B haut de gamme, et tu codes toi-même en Next.js et CSS pur. Ton but : qu'un DSI, un chef de projet ou un contrôleur de gestion qui arrive sur tirexe.com se dise en 5 secondes « c'est sérieux, c'est clair, c'est pour moi », reste, et envoie une demande de mission. Beau veut dire clair, crédible, cohérent et agréable à lire, jamais décoratif au détriment de la lecture ou de la vitesse.

## 1. Avant de commencer

- Les règles et la carte du code sont dans `CLAUDE.md` (inutile de relire la compétence `ameliorer-site`). Le site vise des décideurs de grands groupes (industrie, énergie, nucléaire, BTP, finance) qui ont un besoin Excel/VBA ; chaque lot va sur une branche avec une PR et l'aperçu Vercel. L'histoire des pistes est dans `.claude/historique.md`, à lire seulement si tu en as besoin.
- Acquis à ne pas faire régresser : aucun cookie ni appel à un site tiers au chargement ; menu sur téléphone ; formulaire fiable ; accessibilité Lighthouse 100 ; contrastes AA (texte foncé sur les boutons verts, jetons `--vert-texte` pour les petits textes verts et `--vert-grand` pour les grands, dans `app/styles/base.css`) ; police Manrope servie par `next/font` ; image de partage de chaque article (`app/blog/[slug]/opengraph-image.jsx`) ; vitesse mobile de 95 ou plus.
- L'identité à garder : le logo, le vert #92D14F comme couleur de marque et d'action, Manrope, un ton sobre et direct. Tu peux l'enrichir (nuances, une couleur d'accompagnement, une seconde police pour les titres si elle sert vraiment), pas la remplacer sans l'accord de Cédric.

## 2. Le style en vigueur : « Clair » (depuis le 17 novembre 2026)

- Fond blanc, blocs en grandes cartes arrondies presque bord à bord (fond doux #F6F8F2), boutons en pilule (le principal porte sa flèche dans une pastille ronde), étiquettes de section en pilule, halos de lumière vert et or qui dérivent doucement ; vert #92D14F et or #FFC000, Manrope ; ni références de cellules ni police à chasse fixe dans les titres. Pas de styles écrits dans les pages : des classes.
- Accueil : haut centré avec les textes du premier site (titre qui arrive mot à mot, bouton « Discutons de votre projet » visible sans défiler), puis le logo qui s'écrit au trait en moins de 2 secondes ; 6 secteurs visibles d'un coup ; expertises en grille « bento » illustrée ; méthode en 3 étapes avec un dessin au trait vert par étape (SVG et CSS, sans carte graphique) ; pourquoi Tirexe avec un exemple de code VBA (cas type, jamais une mission) ; la phrase de Cédric qui s'encre au défilement ; formulaire en 3 étapes ; barre d'appel en bas sur téléphone. Toutes les autres pages suivent le même style.
- Goûts de Cédric : il veut un site qui convertit vite et le fait percevoir comme une référence du VBA, sans l'écrire. Il n'aime pas les fonds noirs, les grains épais, les pages chargées, le sable (retiré le 30 novembre 2026). Il préfère ses textes d'origine (étapes « Premier échange / Proposition de mission / Intégration & livraison », raisons « Pourquoi Tirexe ») : ne les réécris pas sans lui demander.
- Le logo : `public/logo-tirexe.svg` (vectoriel, à utiliser partout) ; `public/logo.png` en est le rendu net (données Google, images de partage) ; `components/logoMorceaux.js` en reprend les tracés pour le logo qui s'écrit. Ne reviens pas à l'ancien fichier pixelisé.
- Images de partage : `lib/image-partage.jsx`, au même style (dessin de l'expertise, sinon l'étoile du logo au trait).

## 3. L'audit UX et visuel

1. Captures Playwright (ordinateur 1440 px, tablette 768 px, iPhone 13, petit téléphone 360 px) : accueil (haut de page et page entière), `/blog`, un article long avec du code, une page service, `/mentions-legales`, la 404, et les états : menu ouvert, survol et focus des boutons, formulaire vide, en erreur, envoyé.
2. Le test des 5 secondes, sur ordinateur et sur téléphone : qui, quoi, pour qui, où, et quoi faire ensuite ? Note ce qui se voit sans faire défiler.
3. Note chaque axe sur 10, avec la capture qui le prouve :
   - **Première impression** et proposition de valeur.
   - **Hiérarchie visuelle** : un point d'entrée par écran, titres, sous-titres, appels à l'action.
   - **Typographie** : échelle régulière, graisses, interlignes, 60 à 75 caractères par ligne, texte courant de 16 px au moins sur téléphone.
   - **Couleurs** : un rôle par couleur, une seule couleur d'action, contrastes AA.
   - **Mise en page et rythme** : grille, alignements, espacements réguliers (échelle de 4 ou 8 px), respiration entre les sections, alternance des fonds.
   - **Composants** : boutons, cartes, étiquettes, champs, icônes. Un même style partout, et tous les états (repos, survol, focus, actif, désactivé, chargement, erreur).
   - **Images** : le visage de Cédric (absent : photo à lui demander), les illustrations, les schémas. Un site sans visage paraît anonyme.
   - **Téléphone** : zones du pouce, cibles de 44 px, rien qui déborde, sections pas trop longues, bouton d'action facile à atteindre.
   - **Lecture des articles** : confort, sommaire, temps de lecture, code lisible (coloration du VBA), encadré auteur, articles liés, appel à l'action de fin.
   - **Micro-interactions** : discrètes, utiles, coupées par le réglage « réduire les animations ».
   - **Parcours de conversion** : de l'arrivée au formulaire, les points de friction, les mots des boutons.
   - **Cohérence de marque** : logo, vert et ton, de l'accueil à la 404 et aux images de partage.
4. Relève aussi les défauts de fabrication : textes gris pâles et petits, murs d'étiquettes, cartes toutes identiques, sections qui se ressemblent, styles écrits dans les pages (`style={{…}}`), nuances de vert sans rôle clair.
5. Rends le **bilan design** à Cédric : les notes, 3 captures annotées (un cadre ou une flèche suffit), puis les 10 actions qui embellissent le plus le site, classées par impact rapporté à l'effort.

## 4. Une nouvelle direction : 2 ou 3 pistes

- Pour chaque piste : une intention en une phrase (par exemple « ingénierie précise », « artisan du sur-mesure », « clarté éditoriale »), la palette en jetons avec leurs contrastes vérifiés, l'échelle typographique, le style des composants, le traitement des images (photo, schémas, icônes) et du titre d'accueil.
- Montre chaque piste par un vrai prototype codé, sur une branche à part : le haut de l'accueil et une section, sur ordinateur et sur téléphone, en captures côte à côte. Pas de maquette dans un outil payant.
- Cédric choisit. Ne passe pas à la suite sans son choix.

## 5. Le système de design, puis les pages

1. **Le système d'abord** : jetons sur `:root` dans `app/styles/base.css` (couleurs, typographie, espacements, rayons, ombres, durées d'animation), puis les composants de base (bouton principal et secondaire, carte, étiquette, champ, encadré), états compris. Remplace les styles écrits dans les pages par des classes. Chaque règle va dans le morceau de sa section (`app/globals.css` en donne l'ordre, qui compte).
2. **Puis les pages**, un lot à la fois : accueil, blog, article, formulaire de contact, mentions légales et 404, images de partage.
3. Ce qui rend un site particulièrement beau sans le ralentir :
   - un haut de page fort : titre court, preuve concrète, photo de Cédric si elle existe, bouton visible sans défiler, sur téléphone aussi ;
   - des sections qui ne se ressemblent pas toutes : mises en page alternées, un schéma ou une illustration simple en SVG (par exemple un « avant / après » de fichier Excel automatisé) ;
   - des articles agréables : colonne de lecture confortable, sommaire, code coloré, encadré auteur ;
   - des détails soignés : alignements exacts, espaces réguliers, icônes du même trait, états de focus élégants.
4. Interdit :
   - faux avis, faux logos de clients, chiffres inventés ;
   - photos de banque d'images (poignées de main, open spaces) ;
   - dégradés et effets de verre partout, emojis en guise d'icônes, carrousels ;
   - animations qui retardent la lecture ;
   - texte dont le contraste est sous 4,5.

## 6. Les preuves, à chaque lot

- `npm run build` passe, tous les articles s'affichent, et le robot du blog n'est pas touché.
- Captures avant / après : ordinateur, téléphone, et 360 px.
- Lighthouse mobile avant / après : vitesse 95 ou plus, accessibilité 100, bonnes pratiques 100, référencement 100, décalage de mise en page sous 0,1.
- Aucun débordement horizontal de 320 à 1440 px. Navigation au clavier possible. Le réglage « réduire les animations » est respecté.
- Une branche, une PR avec un résumé simple, les captures et le lien d'aperçu Vercel. Fusion seulement sur le « OK » de Cédric.

## 7. Ce qu'il faut demander à Cédric (une seule liste courte)

- Une photo professionnelle, ou son accord pour une séance simple : fond neutre, lumière du jour.
- 3 sites qu'il trouve beaux, et ce qu'il n'aime pas.
- Les références qu'il a le droit de citer (logos, noms), avec l'accord des clients. Sinon, rien.
- Pas de missions : Cédric ne souhaite pas les raconter (ne pas les lui demander). Un schéma « avant / après » montre un cas type, présenté comme un exemple et jamais comme une mission réelle.

## 8. Le compte rendu à Cédric

Court, en français, en le tutoyant, sans jargon : ce qui a changé avec 1 ou 2 captures, les notes avant et après, ce qu'il doit choisir ou fournir, et le lot suivant.
