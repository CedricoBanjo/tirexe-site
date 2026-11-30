'use client'
// Piste « Aperçu » : sous le texte du haut, la fenêtre d'un outil Excel sur mesure, épurée (exemple type,
// sans vraies données : des barres grises à la place des valeurs). En boucle : on lance le contrôle,
// chaque ligne passe au vert, puis la synthèse se remplit et la coche apparaît.
// La fenêtre se redresse quand elle arrive à l'écran et s'incline un peu vers la souris. Décoratif (aria-hidden).
import { useEffect, useRef, useState } from 'react'
import { useVu } from './useEtape'

const LIGNES = [
  [62, 38, 22], [48, 54, 30], [70, 30, 26], [40, 46, 18], [58, 34, 28], [66, 42, 24], [44, 50, 20],
]
const CORRIGEE = 3 // la ligne que l'outil corrige (pastille or)
const BARRES = [38, 56, 46, 72, 60, 84]

export default function ApercuOutil() {
  const ref = useRef(null)
  const vu = useVu(ref, 0.25)
  const [phase, setPhase] = useState(0)

  // la boucle : repos, contrôle ligne par ligne, synthèse
  useEffect(() => {
    if (!vu) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setPhase(2); return }
    let p = 0, minuteur
    const suite = () => {
      p = (p + 1) % 3
      setPhase(p)
      minuteur = setTimeout(suite, [1200, 3400, 4200][p])
    }
    minuteur = setTimeout(suite, 700)
    return () => clearTimeout(minuteur)
  }, [vu])

  // inclinaison vers la souris
  useEffect(() => {
    const el = ref.current
    const section = el?.closest('section')
    if (!section || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let prevu = 0, x = 0, y = 0
    const maj = () => { prevu = 0; el.style.setProperty('--px', x.toFixed(3)); el.style.setProperty('--py', y.toFixed(3)) }
    const bouge = e => {
      const b = el.getBoundingClientRect()
      x = Math.max(-1, Math.min(1, (e.clientX - (b.left + b.width / 2)) / (b.width / 2)))
      y = Math.max(-1, Math.min(1, (e.clientY - (b.top + b.height / 2)) / window.innerHeight))
      if (!prevu) prevu = requestAnimationFrame(maj)
    }
    const quitte = () => { x = 0; y = 0; if (!prevu) prevu = requestAnimationFrame(maj) }
    section.addEventListener('pointermove', bouge, { passive: true })
    section.addEventListener('pointerleave', quitte)
    return () => { section.removeEventListener('pointermove', bouge); section.removeEventListener('pointerleave', quitte); cancelAnimationFrame(prevu) }
  }, [])

  return (
    <div ref={ref} className={`apercu${vu ? ' est-vu' : ''} ao-p${phase}`} aria-hidden="true">
      <div className="ao-fenetre">
        <div className="ao-barre">
          <span className="ao-feux"><i /><i /><i /></span>
          <span className="ao-nom"><svg viewBox="0 0 16 16"><rect x="1" y="1" width="14" height="14" rx="3" /><path d="M5 5l6 6M11 5l-6 6" /></svg>Contrôle des données.xlsm</span>
          <span className="ao-vide" />
        </div>
        <div className="ao-ruban">
          <span className="ao-onglet">Accueil</span><span className="ao-onglet">Données</span><span className="ao-onglet est-actif">Contrôle</span>
          <span className="ao-lancer"><svg viewBox="0 0 12 12"><path d="M3 2l7 4-7 4z" /></svg>Lancer le contrôle</span>
        </div>
        <div className="ao-corps">
          <div className="ao-table">
            <div className="ao-ligne ao-tete"><span /><span>A</span><span>B</span><span>C</span><span>Contrôle</span></div>
            {LIGNES.map((l, i) => (
              <div className="ao-ligne" key={i} style={{ '--i': i }}>
                <span className="ao-num">{i + 2}</span>
                {l.map((w, j) => <span key={j}><b style={{ width: `${w}%` }} /></span>)}
                <span><em className={`ao-statut${i === CORRIGEE ? ' ao-corrige' : ''}`}><i>En attente</i><i>{i === CORRIGEE ? 'Corrigé' : 'OK'}</i></em></span>
              </div>
            ))}
            <div className="ao-balayage" />
          </div>
          <div className="ao-cote">
            <div className="ao-carte ao-synthese">
              <svg viewBox="0 0 80 80" className="ao-anneau">
                <circle cx="40" cy="40" r="32" className="ao-anneau-fond" />
                <circle cx="40" cy="40" r="32" className="ao-anneau-plein" pathLength="1" />
                <path d="M27 41l9 9 17-19" className="ao-coche" pathLength="1" />
              </svg>
              <b className="ao-titre">Contrôle terminé</b>
              <span className="ao-sous"><i style={{ width: '70%' }} /></span>
            </div>
            <div className="ao-carte ao-graphique">
              {BARRES.map((h, i) => <span key={i} style={{ '--h': `${h}%`, '--i': i }} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
