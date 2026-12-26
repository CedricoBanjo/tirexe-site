import Lien from '../components/Lien'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import Fleche from '../components/Fleche'
import { SERVICES } from '../lib/services'

export const metadata = {
  title: 'Page introuvable · Tirexe',
  robots: { index: false },
}

export default function PageIntrouvable() {
  return (
    <>
      <Nav />
      <main id="contenu">
        <header className="page-tete page-404">
          <div className="wrap">
            <p className="ey">Erreur 404</p>
            <h1 className="page-titre">Cette page n&apos;existe pas</h1>
            <p className="page-sous">Le lien est peut-être ancien, ou l&apos;adresse contient une faute de frappe.</p>
            <div className="page-boutons">
              <Lien href="/" className="btn btn-principal btn-grand">Retour à l&apos;accueil <Fleche /></Lien>
              <Lien href="/blog" className="btn btn-second btn-grand">Lire les articles</Lien>
            </div>
            <nav className="page-404-liens" aria-labelledby="titre-404-liens">
              <p id="titre-404-liens">Vous cherchiez peut-être l&apos;une de mes expertises&nbsp;:</p>
              <ul>
                {SERVICES.map(s => <li key={s.slug}><Lien href={`/services/${s.slug}`} className="btn btn-second btn-petit">{s.titreCourt}</Lien></li>)}
              </ul>
            </nav>
            <p className="page-note">
              Vous vouliez me joindre&nbsp;? <Lien href="/#contact" className="lien-txt">Écrivez-moi ici</Lien>.
            </p>
          </div>
        </header>
      </main>
      <Footer />
    </>
  )
}
