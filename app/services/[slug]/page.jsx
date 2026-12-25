import { notFound } from 'next/navigation'
import Nav from '../../../components/Nav'
import Footer from '../../../components/Footer'
import Lien from '../../../components/Lien'
import TexteRiche from '../../../components/TexteRiche'
import CarteArticle from '../../../components/CarteArticle'
import CodeRepliable from '../../../components/CodeRepliable'
import { ILLUSTRATIONS } from '../../../components/Illustrations'
import Fleche from '../../../components/Fleche'
import { typo } from '../../../lib/typo'
import { colorerVBA } from '../../../lib/coloration'
import { SERVICES, getService } from '../../../lib/services'
import { articlesDuService } from '../../../lib/maillage'
import { getAllArticles } from '../../../lib/blog'
import { SITE_URL, ID_TIREXE, jsonLd } from '../../../lib/seo'

// Une page statique par service, créée à la construction du site
export async function generateStaticParams() {
  return SERVICES.map(s => ({ slug: s.slug }))
}

// Une adresse de service inconnue renvoie la page 404
export const dynamicParams = false

export async function generateMetadata({ params }) {
  const { slug } = await params
  const service = getService(slug)
  if (!service) return {}
  // L'image de partage est créée par opengraph-image.jsx (même dossier)
  return {
    title: service.titreSeo,
    description: service.description,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: {
      title: service.titre,
      description: service.description,
      url: `/services/${service.slug}`,
      siteName: 'Tirexe',
      locale: 'fr_FR',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: service.titre,
      description: service.description,
    },
  }
}

const ETAPES = [
  ['Premier échange', 'On discute du besoin, du contexte et de la durée envisagée, par appel ou par e-mail, sans formalité.'],
  ['Proposition de mission', "Un devis avec le tarif, la durée et l'organisation du travail : sur site ou en remote, selon vos contraintes."],
  ['Intégration et livraison', "Je rejoins votre équipe et reste votre seul interlocuteur, du cadrage jusqu'à la livraison finale."],
]

// Les textes de lib/services.js sont écrits pour suivre un « : » ; seuls dans une carte, ils prennent une majuscule,
// et les points d'une liste (« … ; ») deviennent des phrases
const majuscule = (texte) => texte.charAt(0).toUpperCase() + texte.slice(1)
const enPhrase = (texte) => majuscule(texte).replace(/ ?[;.]$/, '.')

export default async function PageService({ params }) {
  const { slug } = await params
  const service = getService(slug)
  if (!service) notFound()

  // Jusqu'à 6 articles du sujet : la page du service sert de point d'entrée vers eux. S'il en manque,
  // les articles voisins (articlesLies, dans lib/services.js) complètent, pour des rangées de 3 pleines.
  const duSujet = articlesDuService(service.slug, 6)
  const voisins = getAllArticles().filter(a => service.articlesLies?.includes(a.slug) && !duSujet.some(d => d.slug === a.slug))
  const tous = [...duSujet, ...voisins].slice(0, 6)
  const articles = tous.length > 3 ? tous.slice(0, tous.length - tous.length % 3) : tous
  const autres = SERVICES.filter(s => s.slug !== service.slug)
  const url = `${SITE_URL}/services/${service.slug}`
  const adresseContact = `/?besoin=${service.slug}#contact`
  const Illustration = ILLUSTRATIONS[service.slug]

  const donnees = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: service.titre,
        serviceType: service.titreCarte,
        description: service.description,
        url,
        provider: { '@type': 'ProfessionalService', '@id': ID_TIREXE, name: 'Tirexe', url: SITE_URL },
        areaServed: [
          { '@type': 'AdministrativeArea', name: "Provence-Alpes-Côte d'Azur" },
          { '@type': 'Country', name: 'France' },
        ],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: service.titreCarte, item: url },
        ],
      },
    ],
  }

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
                <Lien href="/#expertises">Expertises</Lien><span aria-hidden="true">/</span>
                <span aria-current="page">{service.titreCourt}</span>
              </nav>
              <p className="ey">{service.etiquette}</p>
              <h1 className="page-titre service-titre">{service.titre}</h1>
              <p className="service-accroche">{typo(service.accroche)}</p>
              <div className="page-boutons">
                <Lien href={adresseContact} className="btn btn-principal btn-grand">Discutons de votre projet <Fleche /></Lien>
                <a href="#prestations" className="btn btn-second btn-grand">Voir le détail</a>
              </div>
            </div>
            {/* le dessin de la carte de l'accueil, en grand ; il s'anime une fois à l'arrivée, puis au survol */}
            {Illustration && <div className="carte service-dessin revele" aria-hidden="true"><Illustration /></div>}
          </div>
        </header>

        <section className="section service-bloc" aria-labelledby="besoin">
          <div className="wrap service-duo">
            <header>
              <h2 className="service-h" id="besoin">{typo(service.besoin.titre)}</h2>
              <p className="service-intro">{typo(service.besoin.intro)}</p>
            </header>
            <ul className="signes">
              {service.besoin.points.map((p, i) => <li key={p} className="revele" style={{ '--d': i }}>{typo(enPhrase(p))}</li>)}
            </ul>
          </div>
        </section>

        <section className="section section-douce service-bloc" id="prestations" aria-labelledby="titre-prestations">
          <div className="wrap">
            <h2 className="service-h" id="titre-prestations">{typo(service.prestations.titre)}</h2>
            <ul className={`prestations prestations-${service.prestations.points.length}`}>
              {service.prestations.points.map(([nom, texte], i) => (
                <li key={nom} className="prestation revele" style={{ '--d': i % 3 }}>
                  <h3 className="prestation-nom">{nom}</h3>
                  <p className="prestation-texte">{typo(majuscule(texte))}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section service-bloc" aria-labelledby="apport">
          <div className="wrap service-exemple">
            <div className="service-exemple-texte">
              <h2 className="service-h" id="apport">{typo(service.apport.titre)}</h2>
              <p className="service-texte"><TexteRiche texte={service.apport.texte} /></p>
              <h3 className="service-h3">Les outils</h3>
              <dl className="service-liste">
                {service.outils.map(([nom, texte]) => (
                  <div key={nom}><dt>{nom}</dt><dd>{typo(majuscule(texte))}</dd></div>
                ))}
              </dl>
            </div>
            <figure className="fenetre-code revele">
              <div className="fenetre-code-barre">
                <span className="fenetre-code-points" aria-hidden="true"><i /><i /><i /></span>
                <span className="fenetre-code-nom">{service.exemple.fichier}</span>
                <span className="fenetre-code-etat">VBA</span>
              </div>
              <CodeRepliable etiquette={`Exemple de code VBA : ${service.exemple.fichier}`}>{colorerVBA(service.exemple.code)}</CodeRepliable>
              <figcaption className="fenetre-code-legende">{typo(service.exemple.legende)}</figcaption>
            </figure>
          </div>
        </section>

        <section className="section section-douce service-bloc" aria-labelledby="mission">
          <div className="wrap">
            <h2 className="service-h" id="mission">Comment se passe une mission</h2>
            <ol className="service-etapes">
              {ETAPES.map(([nom, texte], i) => (
                <li key={nom} className="revele" style={{ '--d': i }}><h3 className="prestation-nom">{nom}</h3><p className="prestation-texte">{typo(texte)}</p></li>
              ))}
            </ol>
            <div className={`service-lieux${service.secteurs ? '' : ' est-seul'}`}>
              <div>
                <h3 className="service-h3">Où j&apos;interviens</h3>
                <p className="service-texte">
                  Basé à Martigues, j&apos;interviens sur site à Marseille, Aix-en-Provence, Fos-sur-Mer, Vitrolles, Istres
                  et dans toute la région PACA, ou à distance partout en France. Tarif, durée, organisation&nbsp;: les réponses
                  sont dans les <Lien href="/#faq" className="lien-txt">questions fréquentes</Lien>.
                </p>
              </div>
              {service.secteurs && (
                <div>
                  <h3 className="service-h3">Les secteurs</h3>
                  <dl className="service-liste">
                    {service.secteurs.map(([nom, texte]) => (
                      <div key={nom}><dt>{nom}</dt><dd>{typo(majuscule(texte))}</dd></div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="section service-bloc" aria-labelledby="questions-service">
          <div className="wrap service-duo">
            <header>
              <h2 className="service-h" id="questions-service">Les questions qui reviennent</h2>
              <p className="service-intro">Une autre question sur votre fichier ou vos données&nbsp;? Posez-la directement, je vous réponds personnellement.</p>
              <Lien href={adresseContact} className="btn btn-second">Poser ma question <Fleche /></Lien>
            </header>
            <div className="faq-liste">
              {service.questions.map(([q, r]) => (
                <details className="faq-item" key={q}>
                  <summary>{typo(q)}<span className="faq-signe" aria-hidden="true" /></summary>
                  <div className="faq-reponse"><p><TexteRiche texte={r} /></p></div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {articles.length > 0 && (
          <section className="section section-douce" aria-labelledby="articles-sujet">
            <div className="wrap">
              <header className="sec-tete revele">
                <p className="ey">Blog</p>
                <h2 className="sec-h" id="articles-sujet">Articles sur ce sujet</h2>
              </header>
              <ul className="articles-grille articles-service">
                {articles.map((article, i) => <li key={article.slug} className="revele" style={{ '--d': i }}><CarteArticle article={article} /></li>)}
              </ul>
            </div>
          </section>
        )}

        <section className="section" aria-labelledby="autres-expertises">
          <div className="wrap">
            <header className="sec-tete revele">
              <p className="ey">Expertises</p>
              <h2 className="sec-h" id="autres-expertises">Mes autres expertises</h2>
            </header>
            <ul className="autres-grille">
              {autres.map((s, i) => (
                <li key={s.slug} className="revele" style={{ '--d': i }}>
                  <Lien href={`/services/${s.slug}`} className="autre-carte lumiere">
                    <span className="autre-etiquette">{s.etiquette}</span>
                    <span className="autre-titre">{s.titreCarte}</span>
                    <span className="autre-plus">Découvrir <Fleche /></span>
                  </Lien>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bande-cta" aria-labelledby="appel-final">
          <div className="wrap">
            <h2 className="bande-cta-titre" id="appel-final">Un projet de ce type&nbsp;?</h2>
            <p className="bande-cta-texte">Décrivez votre besoin — je reviens vers vous.</p>
            <Lien href={adresseContact} className="btn btn-principal btn-grand">Discutons de votre projet <Fleche /></Lien>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
