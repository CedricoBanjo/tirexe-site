# Tirexe — Site vitrine

## Améliorer le site avec Claude

1. Ouvre l'application Claude (ou claude.ai/code dans le navigateur), onglet **Code**.
2. Environnement : **Default** (sous Cloud).
3. Dépôt : **CedricoBanjo/tirexe-site**, seul.
4. Écris « améliore le site », « rends le site beau » (pour le visuel), ou ce que tu veux changer, avec tes mots.

Claude fait un bilan, puis propose les améliorations par étapes, chacune avec un aperçu. Rien n'est mis en ligne sans ton « OK ». Ses consignes : `CLAUDE.md`, `.claude/skills/ameliorer-site/SKILL.md` et, pour le visuel, `.claude/skills/design-ux/SKILL.md`. Ce qui a été fait, et pourquoi : `.claude/historique.md`.

## Stack
- Next.js 16 (App Router, pages statiques générées à chaque mise en ligne)
- CSS pur (pas de Tailwind) : `app/globals.css` appelle, dans l'ordre, les morceaux de `app/styles/`
- Formspree pour le formulaire de contact

## Mise en ligne

### 1. Préparer le formulaire de contact
1. Créer un compte gratuit sur [formspree.io](https://formspree.io)
2. Créer un nouveau formulaire → copier l'ID
3. Dans `lib/formulaire.js`, mettre cet ID à la fin de `FORMSPREE_URL`

La version gratuite de Formspree accepte 50 messages par mois et prévient par e-mail quand on s'en approche.

### 2. Ajouter le logo
- Copier `logo.png` (fond transparent) dans le dossier `public/`

### 3. Pusher sur GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/TON_USER/tirexe-site.git
git push -u origin main
```

### 4. Déployer sur Vercel
1. Aller sur [vercel.com](https://vercel.com) → New Project
2. Importer le repo GitHub `tirexe-site`
3. Settings : Framework = Next.js, tout le reste par défaut
4. Cliquer Deploy → le site est en ligne en 2 minutes

### 5. Pointer tirexe.com vers Vercel
Dans la console Hostinger (DNS) :
- Supprimer les enregistrements A et CNAME existants
- Ajouter : `A @ 76.76.21.21`
- Ajouter : `CNAME www cname.vercel-dns.com`

Dans Vercel → Settings → Domains → ajouter `tirexe.com`

Propagation DNS : 5 min à 48h (généralement < 1h)

## Développement local
```bash
npm install
npm run dev
# → http://localhost:3000
```

## Contrôles automatiques
- **À chaque changement** (`.github/workflows/verifications.yml`) : le site est construit puis testé (`npm run build`, `npm test`). Les tests couvrent le formulaire de contact dans un vrai navigateur, les liens de toutes les pages, les articles et le robot du blog. Rien n'est envoyé ni dépensé : Formspree et Anthropic sont simulés.
- **Chaque matin** (`.github/workflows/surveillance.yml`) : les pages de tirexe.com répondent, le formulaire est ouvert chez Formspree, le robot publie, aucune faille grave n'est connue. En cas de problème, un ticket GitHub t'est assigné (donc un e-mail), une seule fois ; il se ferme tout seul quand c'est réglé.
- Pour lancer les tests ailleurs que sur GitHub : `CHROME=/chemin/vers/chrome npm test`.

## Blog automatisé

### Configuration
1. Dans GitHub → Settings → Secrets → Actions, ajouter :
   - `ANTHROPIC_API_KEY` : ta clé API Anthropic

2. Le workflow `.github/workflows/generate-blog.yml` tourne automatiquement chaque lundi (prévu vers 6h20 l'hiver, mais GitHub le lance souvent avec plusieurs heures de retard), et repasse le mardi pour rattraper un lundi raté (s'il trouve l'article de la semaine, il ne fait rien). Il écrit l'article avec Claude Opus 5.5 (`scripts/generate-article.js`).

3. Pour tester manuellement : GitHub → Actions → "Générer article blog" → Run workflow (lancé à la main, il publie toujours un article)

4. Avant de publier, il contrôle l'article et construit le site avec ; après, il vérifie que l'article est bien en ligne. Un article écrit mais refusé est gardé 90 jours dans GitHub (page du passage, fichier « article-non-publie »).

5. Si le robot échoue ou ne publie rien, il ouvre un ticket GitHub qui t'est assigné : tu reçois un e-mail qui donne la cause en clair (plafond de dépense Anthropic atteint, clé refusée, service surchargé…). Le ticket se ferme tout seul au prochain article publié.

### Ajouter des sujets
Dans `scripts/generate-article.js`, ajoute tes sujets dans le tableau `PROCHAINS_SUJETS` : le sujet, le service lié et la recherche Google visée. Le robot prend le premier sujet de la liste qui n'a pas encore d'article ; quand la liste est épuisée, Claude propose lui-même un nouveau sujet. Les consignes d'écriture lui interdisent d'inventer des chiffres ou de raconter des missions.

## Pages services
Les 4 pages `/services/…` (une par expertise de l'accueil) sont écrites dans `lib/services.js` : textes, secteurs, outils. Un article du blog est relié au service le plus proche grâce aux `motsCles` de chaque service.
