import Lien from './Lien'
import Fleche from './Fleche'

// Des expertises en petites cartes, chacune menant à sa page (pages services, zone d'intervention) :
// 4 côte à côte, ou 3 puis 2 quand les cinq sont là.
export default function GrilleExpertises({ services }) {
  return (
    <ul className={`autres-grille autres-${services.length}`}>
      {services.map((s, i) => (
        <li key={s.slug} className="revele" style={{ '--d': i }}>
          <Lien href={`/services/${s.slug}`} className="autre-carte lumiere">
            <span className="autre-etiquette">{s.etiquette}</span>
            <span className="autre-titre">{s.titreCarte}</span>
            <span className="autre-plus">Découvrir <Fleche /></span>
          </Lien>
        </li>
      ))}
    </ul>
  )
}
