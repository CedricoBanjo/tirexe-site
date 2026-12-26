// Carte au trait de la zone d'intervention : la côte et l'étang de Berre, de Fos-sur-Mer à Marseille et Aix.
// Tracé d'après les contours de l'IGN (Licence Ouverte), simplifié ; villes placées à leurs vraies coordonnées.
// L'étoile du logo marque Martigues. SVG léger, sans service de carte ni appel à un autre site.
import { ETOILE, GRIFFES } from './logoMorceaux'

const TERRE = 'M-30 338l32 7l15 7l9 7l9-4l6 0l35-36l-2-2l-5 2l-2 3l-5 2l0 3l-3 1l-2-1l0-7l-5 0l-9-3l-4-4l-4 1l-3-2l0-2l4-2l5-10l-2-4l-4 0l-6-3l-1-4l4-4l8 5l3-4l-23-21l-1-3l4-1l14 10l3 4l10 8l7-6l-8-19l1-2l4 0l7 11l4 1l3 5l11-5l5-9l14-4l5 1l2 3l6-1l15 5l3 5l-1 6l4 7l-2 5l1 2l3 1l4-4l8 1l3 5l-8 4l1 7l4 4l3 7l8 8l1 6l4 5l4 3l-3 9l1 4l13 13l6 1l4 3l11-6l2 0l3 3l6 0l7-4l6 4l8-2l6 2l18-1l3 3l6-2l8 1l4-2l4-5l3 2l9 2l6-2l18 4l14-4l12-6l23-20l14-4l6 2l1 6l6 0l7 5l0 3l-4 1l-1 3l9 7l15 26l-2 10l1 3l-3 4l0 3l-5 9l15 13l0 4l5 8l-2 11l-7 4l-3 7l-8 6l-3 12l-2 3l1 3l16 5l29-6l13 7l5-3l13 5l2-1l2-4l6-2l14 7l4-1l9 4l14 0l15-12l11 5l0 7l113 0l0-520l-700 0zM147 183l4-12l10-16l-3-17l1-10l2-1l4 0l3 6l5 5l1 9l9 14l10-6l24 3l9-1l7 3l4 6l-4 13l5 8l3 13l16 26l7 2l0-4l6-10l4-1l10-7l8-9l10-5l10 5l4 6l0 5l4 11l-3 13l-11 9l-5 0l-2 4l-6 4l-19 21l-23 16l-9 0l-6-4l-23 4l-16-1l-3-2l-2-5l2-13l-5-21l1-11l-3-12l-10-7l-13 2l-13-2l-2-6l2-9z'

// nom, position, puis place du nom par rapport au point : décalage et alignement
const VILLES = [
  ['Marseille', 424, 392, 16, 7, 'start'],
  ['Aix-en-Provence', 482, 153, 0, -18, 'middle'],
  ['Vitrolles', 334, 225, 16, 7, 'start'],
  ['Salon-de-Provence', 221, 40, 16, 7, 'start'],
  ['Istres', 140, 170, -15, 7, 'end'],
  ['Fos-sur-Mer', 108, 248, 0, -17, 'middle'],
  ['Port-de-Bouc', 141, 280, 8, 36, 'middle'],
]

export default function CarteZone() {
  return (
    <svg className="zone-carte" viewBox="0 0 640 460" role="img" aria-label="Carte : Martigues, au bord de l'étang de Berre, entre Istres, Fos-sur-Mer, Vitrolles, Salon-de-Provence, Marseille et Aix-en-Provence">
      <rect className="zone-eau" width="640" height="460" />
      <path className="zone-terre" fillRule="evenodd" d={TERRE} />
      {[96, 200, 320].map((r, k) => <circle key={r} className="zone-onde" style={{ '--k': k }} cx="184" cy="274" r={r} />)}
      {VILLES.map(([nom, x, y, dx, dy, ancre]) => (
        <g key={nom}>
          <circle className="zone-point" cx={x} cy={y} r="6.5" />
          <text className="zone-ville" x={x + dx} y={y + dy} textAnchor={ancre}>{nom}</text>
        </g>
      ))}
      {/* Martigues : l'étoile du logo */}
      <g transform="translate(184 272) scale(.36) translate(-320.5 -66)">
        <path className="zone-griffes" d={GRIFFES} />
        <path className="zone-etoile" d={ETOILE} />
      </g>
      <text className="zone-ville zone-base" x="212" y="282">Martigues</text>
    </svg>
  )
}
