'use client'
// Piste « Aperçu » pour la méthode : une petite fenêtre Excel (exemple type, sans vraies données) dont les
// 16 cellules se rangent d'elles-mêmes à chaque étape. 1 le fichier de départ, en vrac, avec des erreurs ;
// 2 un tableau propre, en-tête en vert ; 3 l'outil livré : indicateurs, graphique et coche.
// Décoratif (aria-hidden). HTML et CSS seuls (transitions).
import { useRef } from 'react'
import { useEtape } from './useEtape'

// [x, y, largeur, hauteur, rotation, genre] pour chaque étape, en % de la zone
const VRAC = [
  [4, 6, 24, 14, -8, 'v'], [34, 3, 20, 13, 6, 'e', '#N/A'], [62, 10, 26, 15, -4, 'v'], [10, 28, 18, 12, 12, 'd'],
  [40, 23, 24, 14, -14, 'v'], [70, 32, 22, 13, 9, 'e', '#REF!'], [3, 50, 26, 15, 5, 'v'], [33, 45, 20, 12, -6, 'd'],
  [56, 52, 24, 14, 16, 'v'], [79, 57, 18, 12, -10, 'v'], [14, 71, 22, 13, -12, 'e', '#VALEUR!'], [44, 68, 26, 15, 7, 'v'],
  [70, 77, 24, 14, -5, 'd'], [6, 87, 20, 11, 9, 'v'], [36, 87, 22, 12, -15, 'v'], [62, 91, 18, 9, 4, 'e', '#DIV/0!'],
]
const TABLEAU = Array.from({ length: 16 }, (_, k) => [(k % 4) * 25.2, Math.floor(k / 4) * 25.4, 24.4, 23.6, 0, k < 4 ? 'h' : 'b'])
const HAUTEURS = [34, 48, 40, 58, 50, 66, 60, 72]
const LIVRE = [
  [0, 0, 31, 22, 0, 'k'], [34.5, 0, 31, 22, 0, 'k'], [69, 0, 31, 22, 0, 'k'], [66, 30, 34, 36, 0, 'ok'],
  ...HAUTEURS.map((h, i) => [1 + i * 8, 100 - h, 6, h, 0, 'barre']),
  ...[0, 1, 2, 3].map(k => [66, 72 + k * 7.4, 34, 5, 0, 'li']),
]
const ETATS = [VRAC, TABLEAU, LIVRE]
const NOMS = ['Fichier de départ', 'Proposition', 'Outil livré']
const BADGES = [['À reprendre', 'rouge'], ['Structuré', 'gris'], ['Prêt', 'vert']]

export default function MethodeApercu() {
  const ref = useRef(null)
  const etape = useEtape(ref)
  return (
    <div ref={ref} className={`methode-apercu ma-e${etape}`} aria-hidden="true">
      <div className="ma-fenetre">
        <div className="ma-barre">
          <span className="ao-feux"><i /><i /><i /></span>
          <span className="ma-noms">{NOMS.map((n, i) => <b key={n} className={i === etape ? 'est-actif' : ''}>{n}</b>)}</span>
        </div>
        <div className="ma-zone">
          {VRAC.map((_, k) => {
            const vars = { '--i': k }
            ETATS.forEach((E, s) => {
              const [x, y, w, h, r] = E[k]
              Object.assign(vars, { [`--x${s}`]: `${x}%`, [`--y${s}`]: `${y}%`, [`--w${s}`]: `${w}%`, [`--h${s}`]: `${h}%`, [`--r${s}`]: `${r}deg` })
            })
            return (
              <div key={k} className="ma-c" style={vars} data-g0={VRAC[k][5]} data-g1={TABLEAU[k][5]} data-g2={LIVRE[k][5]}>
                <i className="ma-l" />
                {VRAC[k][6] && <em className="ma-err">{VRAC[k][6]}</em>}
                {LIVRE[k][5] === 'ok' && <svg viewBox="0 0 40 40" className="ma-ok"><path d="M11 21l6 6 13-14" pathLength="1" /></svg>}
              </div>
            )
          })}
          <svg viewBox="0 0 40 40" className="ma-etoile"><path d="M20 2C21.5 13 27 18.5 38 20 27 21.5 21.5 27 20 38 18.5 27 13 21.5 2 20 13 18.5 18.5 13 20 2Z" /></svg>
        </div>
      </div>
      <div className="ma-badges">{BADGES.map(([t, c], i) => <span key={t} className={`ma-badge ma-${c}${i === etape ? ' est-actif' : ''}`}>{t}</span>)}</div>
    </div>
  )
}
