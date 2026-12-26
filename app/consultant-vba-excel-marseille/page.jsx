// Zone d'intervention : la page qui répond à « consultant VBA Excel Marseille », « développeur VBA Aix-en-Provence »…
// Une seule page pour toute la zone (pas une page par ville). Ne rien inventer : ni client, ni mission passée.
import Nav from '../../components/Nav'
import Footer from '../../components/Footer'
import Lien from '../../components/Lien'
import Fleche from '../../components/Fleche'
import CarteZone from '../../components/CarteZone'
import GrilleExpertises from '../../components/GrilleExpertises'
import { typo } from '../../lib/typo'
import { SERVICES } from '../../lib/services'
import { SITE_URL, ID_TIREXE, ZONE, metadonneesPage, jsonLd } from '../../lib/seo'

const CHEMIN = '/consultant-vba-excel-marseille'
const DESCRIPTION = "Basé à Martigues, j'interviens en régie à Marseille, Aix, Fos, Vitrolles et dans toute la région PACA : outils Excel VBA, reporting, contrôle de données."

export const metadata = metadonneesPage({
  titre: 'Consultant VBA Excel à Marseille, Aix et en PACA · Tirexe',
  description: DESCRIPTION,
  chemin: CHEMIN,
})

const ORGANISATION = [
  ['Sur site', "Dans vos locaux, en région PACA. C'est le plus simple quand les fichiers ne doivent pas sortir de l'entreprise, ou quand plusieurs services se servent de l'outil : les questions se règlent sur place, avec ceux qui l'utilisent."],
  ['À distance', "Partout en France. On échange en visio et par écrit, je travaille sur l'accès que vous m'ouvrez ou sur un fichier aux données anonymisées. Rien à installer chez vous : les macros sont dans le classeur."],
  ['Les deux', "Par exemple sur site au démarrage, pour comprendre le métier et les fichiers, puis à distance. La répartition se décide au premier échange, selon vos contraintes, et figure dans la proposition de mission."],
]

const TERRITOIRES = [
  ['Fos-sur-Mer et étang de Berre', 'Industrie lourde, énergie, port', 'Relevés et mesures à contrôler, suivi de production ou de maintenance, rapports à mettre en forme chaque semaine.'],
  ['Marseille', 'Tertiaire, services, BTP', "Fichiers de plusieurs services à consolider, tableaux de bord, suivi de chantiers et de budgets."],
  ['Aix-en-Provence', 'Finance, contrôle de gestion', 'Clôtures mensuelles, écarts entre budget et réalisé, extractions de bases de données à remettre en forme.'],
  ['Val de Durance et Cadarache', 'Nucléaire, ingénierie', 'Calculs à justifier, contrôles qui laissent une trace, règles de vérification écrites et relisibles.'],
]

const QUESTIONS = [
  ['Quelle différence entre régie et forfait ?', "Au forfait, on fige un cahier des charges et un prix. En régie, vous réservez du temps, à la journée : je rejoins votre équipe et les priorités peuvent évoluer en cours de route. C'est ainsi que je travaille, le plus souvent sur des missions longues."],
  ['Quel est le tarif d’un consultant VBA en régie ?', "Il est sur devis. Il dépend surtout de la durée envisagée, de la présence sur site et de l'état des fichiers de départ. Vous recevez une proposition écrite, avec le tarif, la durée et l'organisation, avant de vous engager."],
  ['Mes données sont confidentielles : comment faire ?', "Je peux travailler sur site, sur un poste ou un accès que vous fournissez : les fichiers ne quittent alors pas votre réseau. À distance, un classeur aux données anonymisées suffit souvent pour développer, et vous l'essayez ensuite sur les vraies données."],
  ['Je suis en région PACA, mais loin de Marseille. C’est possible ?', "Oui : Toulon, Avignon, Nice, Manosque ou Gap font partie de la région où je me déplace. Plus la distance est grande, plus un partage entre présence sur site et travail à distance a du sens ; on en parle au premier échange."],
]

const donnees = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Service',
      '@id': `${SITE_URL}${CHEMIN}#service`,
      name: 'Consultant et développeur VBA Excel à Marseille, Aix-en-Provence et en région PACA',
      serviceType: 'Développement VBA Excel en régie',
      description: DESCRIPTION,
      url: `${SITE_URL}${CHEMIN}`,
      provider: { '@type': 'ProfessionalService', '@id': ID_TIREXE, name: 'Tirexe', url: SITE_URL },
      areaServed: ZONE,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: "Zone d'intervention", item: `${SITE_URL}${CHEMIN}` },
      ],
    },
  ],
}

export default function PageZone() {
  return (
    <>
      <Nav />
      <main id="contenu">
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(donnees)} />

        <header className="page-tete service-tete">
          <div className="wrap service-tete-grille">
            <div>
              <nav className="ariane" aria-label="Fil d'Ariane">
                <Lien href="/">Accueil</Lien><span aria-hidden="true">/</span>
                <span aria-current="page">Zone d&apos;intervention</span>
              </nav>
              <p className="ey">Sur site ou à distance</p>
              <h1 className="page-titre service-titre">Consultant VBA Excel à Marseille, <span className="insecable">Aix-en-Provence</span> et en PACA</h1>
              <p className="service-accroche">
                Basé à Martigues, je travaille dans vos locaux, de Fos-sur-Mer à Marseille et Aix-en-Provence, et dans toute
                la région PACA. Vous êtes ailleurs en France&nbsp;? La mission se fait à distance.
              </p>
              <div className="page-boutons">
                <Lien href="/#contact" className="btn btn-principal btn-grand">Discutons de votre projet <Fleche /></Lien>
                <a href="#organisation" className="btn btn-second btn-grand">Voir l&apos;organisation</a>
              </div>
            </div>
            <div className="zone-cadre revele"><CarteZone /></div>
          </div>
        </header>

        <section className="section service-bloc" id="organisation" aria-labelledby="titre-organisation">
          <div className="wrap">
            <h2 className="service-h" id="titre-organisation">Sur site, à distance, ou les deux</h2>
            <ul className="prestations prestations-3">
              {ORGANISATION.map(([nom, texte], i) => (
                <li key={nom} className="prestation revele" style={{ '--d': i }}>
                  <h3 className="prestation-nom">{nom}</h3>
                  <p className="prestation-texte">{typo(texte)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section section-douce service-bloc" aria-labelledby="titre-territoires">
          <div className="wrap service-duo">
            <header>
              <h2 className="service-h" id="titre-territoires">Une région, des métiers, les mêmes fichiers Excel</h2>
              <p className="service-intro">
                Industrie, énergie, bâtiment, finance, services&nbsp;: les secteurs où j&apos;interviens sont bien présents ici.
                Voici des besoins courants, à titre d&apos;exemple.
              </p>
            </header>
            <dl className="service-liste zone-liste">
              {TERRITOIRES.map(([lieu, secteurs, besoins]) => (
                <div key={lieu} className="revele">
                  <dt>{lieu} <span className="zone-secteurs">{secteurs}</span></dt>
                  <dd>{typo(besoins)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="section" aria-labelledby="titre-expertises">
          <div className="wrap">
            <header className="sec-tete revele">
              <p className="ey">Expertises</p>
              <h2 className="sec-h" id="titre-expertises">Ce que je construis pour vous</h2>
            </header>
            <GrilleExpertises services={SERVICES} />
          </div>
        </section>

        <section className="section section-douce service-bloc" aria-labelledby="titre-questions">
          <div className="wrap service-duo">
            <header>
              <h2 className="service-h" id="titre-questions">Avant de me contacter</h2>
              <p className="service-intro">
                La durée d&apos;une mission, les outils, le démarrage&nbsp;: d&apos;autres réponses sont dans
                les <Lien href="/#faq" className="lien-txt">questions fréquentes</Lien>.
              </p>
            </header>
            <div className="faq-liste">
              {QUESTIONS.map(([q, r]) => (
                <details className="faq-item" key={q}>
                  <summary>{typo(q)}<span className="faq-signe" aria-hidden="true" /></summary>
                  <div className="faq-reponse"><p>{typo(r)}</p></div>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="bande-cta" aria-labelledby="appel-final">
          <div className="wrap">
            <h2 className="bande-cta-titre" id="appel-final">Un projet Excel en région PACA&nbsp;?</h2>
            <p className="bande-cta-texte">Décrivez votre besoin — je reviens vers vous.</p>
            <Lien href="/#contact" className="btn btn-principal btn-grand">Discutons de votre projet <Fleche /></Lien>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
