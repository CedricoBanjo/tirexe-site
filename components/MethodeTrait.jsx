'use client'
// Méthode : à chaque étape, un dessin au trait fin se trace à côté du texte (même style que le logo du haut).
// Sur ordinateur, une grande scène collée à l'écran change de dessin à chaque étape (MethodeTrait, par défaut) ;
// sur tablette et téléphone, chaque étape porte son propre petit dessin (DessinEtape), tracé quand elle arrive à l'écran.
// 1 deux bulles de discussion ; 2 le devis (une feuille, des lignes, une signature d'or) ;
// 3 la case cochée avec l'étoile d'or du logo. Trois points en bas montrent où l'on en est.
// .boucle : les petites animations en boucle s'arrêtent quand le dessin n'est pas à l'écran (components/Effets.jsx).
import { useRef } from 'react'
import { useEtape, useVu } from './useEtape'

const ETOILE = 'M0 -34 C3 -12 12 -3 34 0 C12 3 3 12 0 34 C-3 12 -12 3 -34 0 C-12 -3 -3 -12 0 -34 Z'

// un trait qui se dessine : n = son rang dans le dessin (pour le décalage)
const T = ({ d, n = 0, or, epais }) => (
  <path d={d} pathLength="1" className={`mt-trait${or ? ' mt-or' : ''}${epais ? ' mt-epais' : ''}`} style={{ '--n': n }} />
)

const DESSINS = [
  // 1 · Premier échange
  <>
    <T n={0} d="M104 92H236a28 28 0 0 1 28 28V186a28 28 0 0 1-28 28H146L108 246V214H104a28 28 0 0 1-28-28V120a28 28 0 0 1 28-28Z" />
    <T n={1} d="M110 132H226" /><T n={2} d="M110 156H210" /><T n={3} d="M110 180H174" />
    <path className="mt-plein" style={{ '--n': 3 }} d="M214 196H304a28 28 0 0 1 28 28V270a28 28 0 0 1-28 28H300V328L270 298H214a28 28 0 0 1-28-28V224a28 28 0 0 1 28-28Z" />
    <T n={4} d="M214 196H304a28 28 0 0 1 28 28V270a28 28 0 0 1-28 28H300V328L270 298H214a28 28 0 0 1-28-28V224a28 28 0 0 1 28-28Z" />
    {[228, 259, 290].map((x, i) => <circle key={x} cx={x} cy="247" r="8" className="mt-point" style={{ '--n': 5 + i * 0.35 }} />)}
  </>,
  // 2 · Proposition de mission
  <>
    <path className="mt-plein" style={{ '--n': 0 }} d="M124 66H252L302 116V324a16 16 0 0 1-16 16H124a16 16 0 0 1-16-16V82a16 16 0 0 1 16-16Z" />
    <T n={0} d="M124 66H252L302 116V324a16 16 0 0 1-16 16H124a16 16 0 0 1-16-16V82a16 16 0 0 1 16-16Z" />
    <T n={1} d="M252 66V100a16 16 0 0 0 16 16H302" />
    <T n={2} d="M140 150H240" /><T n={2.5} d="M140 178H270" /><T n={3} d="M140 206H270" /><T n={3.5} d="M140 234H220" />
    <T n={4} d="M140 266H270" />
    <T n={5} or epais d="M146 304c8-20 18-22 22-4s12 18 18 0 14-20 20 0 10 14 18 2" />
  </>,
  // 3 · Intégration & livraison
  <>
    <path className="mt-plein" style={{ '--n': 0 }} d="M146 110H254a36 36 0 0 1 36 36V254a36 36 0 0 1-36 36H146a36 36 0 0 1-36-36V146a36 36 0 0 1 36-36Z" />
    <T n={0} d="M146 110H254a36 36 0 0 1 36 36V254a36 36 0 0 1-36 36H146a36 36 0 0 1-36-36V146a36 36 0 0 1 36-36Z" />
    <T n={2} epais d="M150 202L186 238L254 164" />
    <g transform="translate(290 110)"><path d={ETOILE} className="mt-etoile" style={{ '--n': 3.4 }} /></g>
    <g transform="translate(318 168) scale(.36)"><path d={ETOILE} className="mt-etoile" style={{ '--n': 4 }} /></g>
  </>,
]

// le petit dessin d'une étape (tablette et téléphone ; masqué sur ordinateur, voir .methode-mini)
export function DessinEtape({ n }) {
  const ref = useRef(null)
  const vu = useVu(ref, 0.5)
  return (
    <span ref={ref} className="methode-mini" aria-hidden="true">
      <svg viewBox="50 50 300 300" focusable="false"><g className={`mt-dessin${vu ? ' est-active' : ''}`}>{DESSINS[n]}</g></svg>
    </span>
  )
}

export default function MethodeTrait() {
  const ref = useRef(null)
  const etape = useEtape(ref)
  return (
    <div ref={ref} className="methode-trait boucle" aria-hidden="true">
      {/* le cercle pointillé qui tourne : à part, pour que la carte graphique le fasse tourner seule */}
      <svg viewBox="0 0 400 400" className="mt-svg mt-halo-svg">
        <circle cx="200" cy="200" r="150" className="mt-halo" />
      </svg>
      <svg viewBox="0 0 400 400" className="mt-svg">
        {DESSINS.map((d, i) => <g key={i} className={`mt-dessin${i === etape ? ' est-active' : ''}`}>{d}</g>)}
      </svg>
      <div className="mt-reperes">{[0, 1, 2].map(i => <span key={i} className={i === etape ? 'est-active' : ''} />)}</div>
    </div>
  )
}
