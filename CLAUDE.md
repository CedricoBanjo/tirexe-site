# Site tirexe.com

Site vitrine de Cédric Femminino (Tirexe), consultant et développeur VBA Excel senior : missions en régie, basé à Martigues, région PACA et remote France. L'utilisateur est Cédric, le propriétaire : réponds en français et tutoie-le, en phrases courtes et sans jargon. Il ne retient pas les commandes : il dit les choses avec ses mots.

## À chaque session
Commence ta première réponse par ce rappel, en deux lignes :
« Site tirexe : dis « améliore le site » pour un bilan complet puis des améliorations par étapes, ou demande un changement précis avec tes mots. Rien ne part en ligne sans ton OK. »

## Ce que Cédric dit
- Bilan, audit, SEO, « améliore le site » → compétence `ameliorer-site` ; visuel, design, UX → compétence `design-ux`.
- Un changement précis (un texte, une page, une couleur, un article) → fais-le sur une branche, montre l'aperçu, attends son OK.
- « OK » sur une proposition → fusionne sur `main` : Vercel met le site en ligne.

## Règles
- `main` = le site en ligne : Vercel publie chaque envoi sur `main`. Tout passe par une branche et une PR (aperçu Vercel), fusionnée seulement sur le « OK » de Cédric.
- Ne casse pas le robot du blog : `.github/workflows/generate-blog.yml` lance `scripts/generate-article.js` chaque lundi, qui écrit un article dans `content/blog/` (`AAAA-MM-JJ-slug.md`, en-tête `title`, `date`, `slug`, `description`, `service`), lu par `lib/blog.js`. Après un changement, `npm run build` passe et tous les articles s'affichent.
- N'invente rien : ni avis, ni clients, ni chiffres, ni références. Demande à Cédric ce qui manque.
- Cédric ne raconte pas ses missions : pas de cas concrets, et aucun texte (articles du robot compris) ne dit ce qu'il aurait fait, vu ou mesuré en mission. Il fait généralement des missions longues ; son tarif est sur devis.
- Cédric ne fait plus de facturation (réforme de la facturation électronique) : aucune offre ni aucun article sur des outils de facturation.
- Outils gratuits. Aucun secret affiché ni écrit : la clé Anthropic du robot est dans les secrets GitHub. Le dépôt est public : rien de personnel ni de sensible dans les fichiers.
- Vérifie avant de dire que c'est fait : `npm run build` puis `npm test` (ici avec `CHROME=/opt/pw-browsers/chromium`), captures ordinateur et téléphone (Playwright), Lighthouse. GitHub refait ces tests sur chaque PR (`verifications.yml`).
- Le navigateur bloque tout ce qui vient d'un autre site (politique de contenu dans `next.config.js`) : un nouveau service extérieur s'y ajoute, et se déclare dans la page légale.
- Fluidité : on n'anime que l'opacité et le déplacement, jamais de flou ni la taille d'un bloc. Une animation en boucle va dans un bloc `.boucle` (en pause hors écran) ; dans un dessin SVG, elle s'arrête après quelques tours. Pas de `scroll-behavior: smooth` fixe sur `html` : `Effets.jsx` l'active après le chargement (sinon une arrivée sur `/#contact` déroule toute la page). Le formulaire de contact s'affiche pas à pas dès le premier affichage (sans JavaScript : style `SANS_JS`).

## Économiser les jetons
- N'ouvre que les fichiers utiles, une fois. Dans un gros fichier (`scripts/generate-article.js`, `lib/services.js`, `app/blog/[slug]/page.jsx`), cherche avec grep et lis les lignes utiles. Jamais `package-lock.json`.
- Mémoire du dépôt : `.claude/historique.md`, à lire seulement si besoin. En fin de chantier, ajoutes-y 3 à 5 lignes datées ; ici et dans les compétences, seulement les règles en vigueur.

## Où sont les choses
- Accueil : `app/page.jsx`, sections dans `components/` (haut de page : `Hero.jsx`, logo qui s'écrit au trait : `LogoTrait.jsx` (morceaux du logo dans `logoMorceaux.js`) ; méthode et dessins au trait qui changent à chaque étape : `Methode.jsx`, `MethodeTrait.jsx` (étape active : `useEtape.js`) ; secteurs : `Bandeau.jsx` ; illustrations des expertises : `Illustrations.jsx`) ; apparitions au défilement, pause des animations hors écran, défilement doux et halo des cartes : `components/Effets.jsx` ; barre d'appel sur téléphone : `components/CtaMobile.jsx` ; logo : `public/logo-tirexe.svg` (vectoriel, à utiliser partout) ; métadonnées et scripts communs : `app/layout.jsx`.
- Styles (CSS pur) : `app/globals.css` est le sommaire ordonné des morceaux de `app/styles/` (jetons dans `base.css`, téléphone dans `ecrans.css`) ; n'ouvre que le morceau utile.
- Services (5) : textes, exemple de code et questions dans `lib/services.js`, page `app/services/[slug]/page.jsx` ; un nouveau service demande aussi un dessin (`Illustrations.jsx`) et un besoin dans `Contact.jsx`. FAQ de l'accueil : `components/Faq.jsx`.
- Zone d'intervention (Marseille, Aix, PACA) : `app/consultant-vba-excel-marseille/page.jsx`, carte `components/CarteZone.jsx`. Une seule page pour toute la zone, jamais une page par ville (Google le sanctionne).
- Images de partage, créées à la construction : `lib/image-partage.jsx` (celle par défaut : `app/og-image.png/route.jsx`) ; police : `lib/polices/` (aucun appel à Google Fonts) ; icônes : `app/icon.svg`, `app/apple-icon.jsx`, `public/favicon.ico`.
- Liens internes : toujours `components/Lien.jsx` (navigation sans rechargement, ancres comprises).
- Blog : `app/blog/` (liste par thème, flux RSS `flux.xml/route.js`), `lib/blog.js`, thèmes déduits de l'adresse de l'article dans `lib/themes.js` (un sujet du robot sans thème reconnu fait échouer les tests : ajouter un mot à `REGLES`), articles dans `content/blog/` (champs facultatifs `updated` : date de mise à jour ; `service` : le service lié, sinon déduit de l'adresse) ; liens entre articles et services : `lib/maillage.js`. Sujets du robot : liste `PROCHAINS_SUJETS` de `scripts/generate-article.js`, chacun rattaché à un service et à une requête Google visée (elle donne l'adresse de l'article et le début de son titre) ; pas de tutoriel de formule seul. Chaque article fait un lien vers son service et vers 1 ou 2 articles proches (le robot retire tout autre lien), et écrit les fonctions Excel en français (SI, NBVAL, JOINDRE.TEXTE…).
- Contact (Formspree, formulaire en 3 étapes ; `?besoin=<service>` dans l'adresse préremplit le besoin) : `components/Contact.jsx`, envoi et erreurs dans `lib/formulaire.js` ; page légale : `app/mentions-legales/page.jsx` ; plan du site : `app/sitemap.js`.
- Tests : `tests/`. Surveillance du site en ligne chaque matin (`surveillance.yml`, `scripts/verifier-site.mjs`) et tickets d'alerte (`scripts/alerte.sh`).
- Code coloré (VBA, formules) des articles et de l'accueil : `lib/coloration.jsx` ; sommaire des articles : `app/blog/[slug]/page.jsx`.
