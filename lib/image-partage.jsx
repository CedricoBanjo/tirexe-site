// Image de partage (LinkedIn, WhatsApp, e-mail) de l'accueil, des pages services et des articles, créée à la
// construction du site dans le style du site : fond clair, halos vert et or, logo, titre, et le dessin de
// l'expertise quand il y en a un (sinon la grande étoile du logo, au trait). Taille standard : 1200 × 630.
import { ImageResponse } from 'next/og'
import fs from 'fs'
import path from 'path'
import { ILLUSTRATIONS } from '../components/Illustrations'
import { ETOILE, GRIFFES } from '../components/logoMorceaux'

export const TAILLE = { width: 1200, height: 630 }

// Police Manrope (celle du site), en TTF, téléchargée une fois par construction.
// Si le téléchargement échoue, l'image utilise la police par défaut au lieu de bloquer le site.
let polices
function chargerPolices() {
  if (!polices) {
    polices = Promise.all([600, 800].map(async weight => {
      const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Manrope:wght@${weight}`, { headers: { 'User-Agent': 'Mozilla/4.0' } })).text()
      const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1]
      if (!url) throw new Error('police introuvable')
      return { name: 'Manrope', data: await (await fetch(url)).arrayBuffer(), weight, style: 'normal' }
    })).catch(() => [])
  }
  return polices
}

const enImage = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`

let logo
function chargerLogo() {
  if (!logo) logo = enImage(fs.readFileSync(path.join(process.cwd(), 'public', 'logo-tirexe.svg'), 'utf8'))
  return logo
}

// Couleurs des dessins (les mêmes que dans app/styles/accueil-haut.css, « ILLUSTRATIONS », sans variables CSS)
const COULEURS = {
  'i-carte': 'fill:#fff;stroke:#D5DCD0;stroke-width:1.5',
  'i-doux': 'fill:#EEF6E4',
  'i-bord': 'stroke:#D5DCD0;stroke-width:1.5',
  'i-ligne': 'fill:none;stroke:#E6EAE2;stroke-width:1.5',
  'i-pointille': 'stroke-dasharray:4 6',
  'i-texte': 'fill:#E4E9E0',
  'i-texte-fonce': 'fill:#CBD3C6',
  'i-barre': 'fill:#E0EFCD',
  'i-barre-forte': 'fill:#92D14F',
  'i-vert': 'fill:#92D14F',
  'i-or': 'fill:#FFC000',
  'i-or-pale': 'fill:#FFF6D6;stroke:#F1D27B;stroke-width:1',
  'i-trait-encre': 'fill:none;stroke:#0F130E;stroke-width:2;stroke-linecap:round;stroke-linejoin:round',
  'i-trait-vert': 'fill:none;stroke:#6BAD2E;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round',
  'i-scan': 'fill:#92D14F;fill-opacity:.2',
  'i-champ': 'fill:#fff;stroke:#D5DCD0;stroke-width:1.2',
  'i-saisie': 'fill:#B9C3B3',
  'i-encre-doux': 'fill:#0F130E;fill-opacity:.6',
  'i-curseur': 'fill:#0F130E;stroke:#fff;stroke-width:1.2;stroke-linejoin:round',
  'i-courbe': 'fill:none;stroke:#FFC000;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round',
  'i-point-or': 'fill:#fff;stroke:#FFC000;stroke-width:2.2',
  'i-flux': 'fill:none;stroke:#6BAD2E;stroke-width:2.6;stroke-linecap:round;stroke-dasharray:2 9',
  'i-cellule': 'fill:#CDE6AE',
}

// Le dessin d'une expertise, en image autonome : chaque classe CSS est remplacée par ses couleurs.
// Les mots du dessin (« SQL ») sont rendus à part : une image SVG n'a pas accès à la police.
async function dessin(service) {
  const Illustration = ILLUSTRATIONS[service]
  if (!Illustration) return null
  const { renderToStaticMarkup } = await import('react-dom/server')
  const mots = []
  const svg = renderToStaticMarkup(<Illustration />)
    .replace(/<text[^>]* x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]*)<\/text>/g, (_, x, y, mot) => { mots.push({ x: Number(x), y: Number(y), mot }); return '' })
    .replace(/ style="[^"]*"/g, '')
    .replace(/class="([^"]+)"/g, (_, classes) => `style="${classes.split(' ').map(c => COULEURS[c]).filter(Boolean).join(';')}"`)
    .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="360" ')
  return { src: enImage(svg), mots }
}

// La grande étoile du logo, au trait, pour les images sans dessin
const ETOILE_TRAIT = enImage(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="262 -4 116 132" width="696" height="792"><g fill="none" stroke-width="1.6" stroke-linejoin="round"><path stroke="#92D14F" d="${GRIFFES}"/><path stroke="#FFC000" d="${ETOILE}"/></g></svg>`
)

const halo = (couleur, taille, place) => ({ position: 'absolute', width: taille, height: taille, borderRadius: taille, backgroundImage: `radial-gradient(circle at center, ${couleur}, rgba(255,255,255,0) 70%)`, ...place })

// titre et étiquette ; service : le dessin à montrer (adresse de la page service) ; sous : une phrase sous le titre
export async function imagePartage({ titre, etiquette, service, sous }) {
  const image = await dessin(service)
  const taille = image
    ? (titre.length <= 34 ? 66 : titre.length <= 60 ? 56 : 48)
    : (titre.length <= 40 ? 74 : titre.length <= 70 ? 62 : 54)

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#FFFFFF', padding: 22, fontFamily: 'Manrope' }}>
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', height: '100%', padding: '46px 54px 42px', borderRadius: 40, overflow: 'hidden', backgroundImage: 'linear-gradient(180deg, #FAFCF6, #F1F6E9)' }}>
          <div style={halo('rgba(146,209,79,.36)', 900, { right: -320, top: -480 })} />
          <div style={halo('rgba(255,192,0,.2)', 640, { left: -260, bottom: -440 })} />
          {!image && <img src={ETOILE_TRAIT} width={500} height={569} alt="" style={{ position: 'absolute', right: -128, bottom: -170, opacity: 0.55 }} />}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <img src={chargerLogo()} width={238} height={62} alt="" />
            <div style={{ display: 'flex', fontSize: 23, fontWeight: 800, color: '#3F7A14', background: '#FFFFFF', border: '2px solid #D5DCD0', borderRadius: 100, padding: '10px 26px' }}>
              {etiquette}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexDirection: 'column', width: image ? 560 : 770 }}>
              <div style={{ display: 'flex', fontSize: taille, fontWeight: 800, color: '#0F130E', lineHeight: 1.12, letterSpacing: -taille * 0.03 }}>{titre}</div>
              {sous && <div style={{ display: 'flex', marginTop: 22, fontSize: 28, fontWeight: 600, color: '#3A4237', lineHeight: 1.4 }}>{sous}</div>}
            </div>
            {image && (
              <div style={{ display: 'flex', position: 'relative', width: 480, height: 240, marginRight: -14 }}>
                <img src={image.src} width={480} height={240} alt="" />
                {image.mots.map(({ x, y, mot }) => (
                  <div key={mot} style={{ position: 'absolute', display: 'flex', justifyContent: 'center', left: x * 4 / 3 - 40, top: y * 4 / 3 - 15, width: 80, fontSize: 15, lineHeight: 1.2, fontWeight: 800, letterSpacing: 1, color: '#8A5A00' }}>{mot}</div>
                ))}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 24, fontWeight: 600, color: '#3A4237' }}>
            <div style={{ display: 'flex' }}>Cédric Femminino · Consultant et développeur VBA Excel senior</div>
            <div style={{ display: 'flex', color: '#3F7A14', fontWeight: 800 }}>tirexe.com</div>
          </div>
        </div>
      </div>
    ),
    { ...TAILLE, fonts: await chargerPolices() }
  )
}
