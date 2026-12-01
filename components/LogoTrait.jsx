'use client'
// Sous le haut de l'accueil, le logo Tirexe s'écrit d'un seul geste, lettre après lettre, comme au feutre
// (en moins de 2 secondes, dès qu'il arrive à l'écran) ; puis l'étoile d'or éclot, scintille et un reflet passe
// sur les lettres, trois fois, avant que le logo se repose (plus léger pour les téléphones). Les morceaux du logo viennent de components/logoMorceaux.js.
// Trois calques (ombre, lettres, étoile) bougent un peu différemment avec la souris : un relief léger.
// Décoratif (aria-hidden). Vectoriel : net à toutes les tailles, très léger, sans carte graphique.
import { useRef, useEffect } from 'react'
import { CADRE, TRAITS, POINTS, PLEINS, GRIFFES, ETOILE } from './logoMorceaux'
import { useVu } from './useEtape'

// ordre et moment (en secondes) de chaque morceau : on écrit « t », « i », « r », « e », « x », « e », « . »
const T_TRAITS = [[0, 0.26], [0.15, 0.15], [0.27, 0.15], [0.42, 0.24], [0.72, 0.28], [1.24, 0.28]]
const T_POINTS = [0.38, 0.98, 1.5, 1.6]
const T_PLEINS = [[0.64, 0.13], [1.16, 0.13]]
const T_GRIFFES = 1.0, T_ETOILE = 1.06

function Lettres({ couleur, anime }) {
  return (
    <>
      {TRAITS.map(([d, l, bout], i) => (
        <path key={`t${i}`} d={d} fill="none" stroke={couleur} strokeWidth={l} strokeLinecap={bout} strokeLinejoin="round"
          pathLength={anime ? 1 : undefined} className={anime ? 'lt-trait' : undefined}
          style={anime ? { '--d': `${T_TRAITS[i][0]}s`, '--duree': `${T_TRAITS[i][1]}s` } : undefined} />
      ))}
      {PLEINS.map((d, i) => (
        <path key={`p${i}`} d={d} fill={couleur} className={anime ? 'lt-barre' : undefined}
          style={anime ? { '--d': `${T_PLEINS[i][0]}s`, '--duree': `${T_PLEINS[i][1]}s` } : undefined} />
      ))}
      {POINTS.map(([cx, cy, r], i) => (
        <circle key={`c${i}`} cx={cx} cy={cy} r={r} fill={couleur} className={anime ? 'lt-point' : undefined}
          style={anime ? { '--d': `${T_POINTS[i]}s` } : undefined} />
      ))}
    </>
  )
}

export default function LogoTrait() {
  const ref = useRef(null)
  const vu = useVu(ref, 0.3)

  // relief : les calques suivent la souris, chacun à sa profondeur
  useEffect(() => {
    const el = ref.current
    const section = el?.closest('section')
    if (!section || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let prevu = 0, x = 0, y = 0
    const maj = () => { prevu = 0; el.style.setProperty('--px', x.toFixed(3)); el.style.setProperty('--py', y.toFixed(3)) }
    const bouge = e => {
      const b = el.getBoundingClientRect()
      x = Math.max(-1, Math.min(1, (e.clientX - (b.left + b.width / 2)) / (b.width / 2)))
      y = Math.max(-1, Math.min(1, (e.clientY - (b.top + b.height / 2)) / (window.innerHeight / 2)))
      if (!prevu) prevu = requestAnimationFrame(maj)
    }
    const quitte = () => { x = 0; y = 0; if (!prevu) prevu = requestAnimationFrame(maj) }
    section.addEventListener('pointermove', bouge, { passive: true })
    section.addEventListener('pointerleave', quitte)
    return () => { section.removeEventListener('pointermove', bouge); section.removeEventListener('pointerleave', quitte); cancelAnimationFrame(prevu) }
  }, [])

  const vb = `0 0 ${CADRE[0]} ${CADRE[1]}`
  return (
    <div ref={ref} className={`logo-trait${vu ? ' est-vu' : ''}`} aria-hidden="true">
      <div className="lt-flotte">
        <svg className="lt-calque lt-ombre" viewBox={vb}>
          <Lettres couleur="#2E5A10" />
          <path d={GRIFFES} fill="#2E5A10" /><path d={ETOILE} fill="#2E5A10" />
        </svg>
        <svg className="lt-calque lt-lettres" viewBox={vb}>
          <defs>
            <linearGradient id="lt-reflet-degrade" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset=".5" stopColor="#fff" stopOpacity=".75" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id="lt-masque" maskUnits="userSpaceOnUse" x="0" y="0" width={CADRE[0]} height={CADRE[1]}>
              <Lettres couleur="#fff" />
            </mask>
          </defs>
          <linearGradient id="lt-vert" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="130">
            <stop offset="0" stopColor="#A9DF6E" /><stop offset="1" stopColor="#7DBE3C" />
          </linearGradient>
          <Lettres couleur="url(#lt-vert)" anime />
          <g mask="url(#lt-masque)"><rect className="lt-reflet" x="-120" y="-20" width="110" height="170" fill="url(#lt-reflet-degrade)" /></g>
        </svg>
        <svg className="lt-calque lt-avant" viewBox={vb}>
          <defs>
            <linearGradient id="lt-or" gradientUnits="userSpaceOnUse" x1="0" y1="30" x2="0" y2="123">
              <stop offset="0" stopColor="#FFD23D" /><stop offset="1" stopColor="#F2AE00" />
            </linearGradient>
          </defs>
          <path d={GRIFFES} fill="url(#lt-vert)" className="lt-griffes" style={{ '--d': `${T_GRIFFES}s` }} />
          <path d={ETOILE} fill="url(#lt-or)" className="lt-etoile" style={{ '--d': `${T_ETOILE}s` }} />
        </svg>
      </div>
    </div>
  )
}
