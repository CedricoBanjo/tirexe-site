/** @type {import('next').NextConfig} */

// Politique de contenu : le navigateur refuse tout ce qui ne vient pas de tirexe.com. Seule exception,
// Formspree, qui reçoit le formulaire de contact. Pour utiliser un nouveau service (police, vidéo, statistiques…),
// il faut l'ajouter ici, sinon le navigateur le bloque sans rien afficher.
// Les pages sont fixes (pas de jeton par visite) : les scripts et styles écrits dans la page restent permis.
const APERCU = process.env.VERCEL_ENV === 'preview' // la barre d'outils Vercel ne s'affiche que sur les aperçus
const LOCAL = process.env.NODE_ENV === 'development'
const POLITIQUE_CONTENU = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${APERCU ? ' https://vercel.live' : ''}${LOCAL ? " 'unsafe-eval'" : ''}`,
  `style-src 'self' 'unsafe-inline'${APERCU ? ' https://vercel.live' : ''}`,
  `img-src 'self' data:${APERCU ? ' blob: https://vercel.live https://vercel.com' : ''}`,
  `font-src 'self'${APERCU ? ' https://vercel.live https://assets.vercel.com' : ''}`,
  `connect-src 'self' https://formspree.io${APERCU ? ' https://vercel.live wss://ws-us3.pusher.com' : ''}`,
  `frame-src ${APERCU ? 'https://vercel.live' : "'none'"}`,
  "form-action 'self' https://formspree.io",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join('; ')

// En-têtes de sécurité envoyés avec chaque page
const ENTETES_SECURITE = [
  // le navigateur ne devine pas le type des fichiers
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // les autres sites ne voient que « tirexe.com », jamais l'adresse complète de la page
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // le site n'a besoin ni de la caméra, ni du micro, ni de la position, ni du paiement
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  // ce que les pages ont le droit de charger, et où le formulaire peut partir (voir plus haut)
  { key: 'Content-Security-Policy', value: POLITIQUE_CONTENU },
  // aucun autre site ne peut afficher tirexe.com dans un cadre (anciens navigateurs)
  { key: 'X-Frame-Options', value: 'DENY' },
  // une page ouverte depuis un autre site ne garde aucune prise sur l'onglet de tirexe.com
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
]

const nextConfig = {
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ['react-markdown'],
  },
  async headers() {
    return [{ source: '/:path*', headers: ENTETES_SECURITE }]
  },
  // /services seul n'a pas de page : on renvoie vers la liste des expertises de l'accueil
  async redirects() {
    return [{ source: '/services', destination: '/#expertises', permanent: false }]
  },
}
module.exports = nextConfig
