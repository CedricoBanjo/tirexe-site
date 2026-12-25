import './globals.css'
import localFont from 'next/font/local'
import Effets from '../components/Effets'
import { SITE_URL, IMAGE_PARTAGE, DONNEES_SITE, jsonLd } from '../lib/seo'

// Police Manrope, rangée dans lib/polices (licence libre OFL) et servie par le site lui-même : aucun appel à
// Google Fonts, ni depuis le navigateur des visiteurs, ni pendant la construction du site.
const manrope = localFont({
  src: '../lib/polices/Manrope-latin.woff2',
  weight: '200 800',
  display: 'swap',
  variable: '--font-manrope',
})

// Titre et description de l'accueil (les mots que tapent les clients en tête)
const TITRE = 'Développeur VBA Excel freelance · Consultant senior | Tirexe'
const DESCRIPTION = 'Développeur VBA Excel senior à Martigues : outils sur mesure, automatisation de reporting, contrôle de données. En régie, en PACA ou à distance.'
const PARTAGE = 'Je conçois vos outils Excel sur mesure, j’automatise vos reportings et je fiabilise vos données. Missions longues en régie, PACA et remote France.'

// Valeurs par défaut (celles de l'accueil). Chaque page fixe sa propre adresse de référence.
export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITRE,
  description: DESCRIPTION,
  keywords: 'développeur VBA, développeur VBA freelance, consultant VBA Excel, expert VBA Excel, développeur Excel, automatisation Excel, macro Excel, Cédric Femminino, Tirexe, Martigues, Marseille, Aix-en-Provence, Fos-sur-Mer, Vitrolles, Istres, PACA',
  authors: [{ name: 'Cédric Femminino', url: SITE_URL }],
  openGraph: {
    title: 'Cédric Femminino · Développeur VBA Excel senior',
    description: PARTAGE,
    url: '/',
    siteName: 'Tirexe',
    locale: 'fr_FR',
    type: 'website',
    images: [IMAGE_PARTAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cédric Femminino · Développeur VBA Excel senior',
    description: PARTAGE,
    images: [IMAGE_PARTAGE.url],
  },
}

export const viewport = {
  themeColor: '#ffffff',
}

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={manrope.variable} data-scroll-behavior="smooth">
      <head>
        {/* anciens navigateurs et Google ; les autres prennent app/icon.svg et app/apple-icon.jsx */}
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(DONNEES_SITE)} />
      </head>
      <body>
        <a href="#contenu" className="skip-link">Aller au contenu</a>
        {children}
        <Effets />
      </body>
    </html>
  )
}
