import { getAllArticles } from '../../lib/blog'
import Nav from '../../components/Nav'
import Footer from '../../components/Footer'
import CarteArticle from '../../components/CarteArticle'
import LigneArticle from '../../components/LigneArticle'
import Fleche from '../../components/Fleche'
import Lien from '../../components/Lien'
import { metadonneesPage, jsonLd, SITE_URL, ID_CEDRIC, ID_TIREXE } from '../../lib/seo'
import { getService } from '../../lib/services'
import { articlesParTheme } from '../../lib/themes'

const metadonnees = metadonneesPage({
  titre: 'Blog VBA Excel : macros, Power Query, formules · Tirexe',
  description: 'Guides pratiques pour automatiser, fiabiliser et faire durer vos fichiers Excel : macros VBA, Power Query, Access, formules. Par un consultant VBA senior.',
  chemin: '/blog',
})
export const metadata = {
  ...metadonnees,
  // flux RSS : les lecteurs de flux et Google repèrent les nouveaux articles
  alternates: { ...metadonnees.alternates, types: { 'application/rss+xml': [{ url: '/blog/flux.xml', title: 'Blog Tirexe' }] } },
}

export default function BlogPage() {
  const articles = getAllArticles()
  const themes = articlesParTheme()
  const url = `${SITE_URL}/blog`
  const donnees = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${url}#blog`,
        name: 'Blog VBA Excel de Tirexe',
        url,
        inLanguage: 'fr-FR',
        author: { '@id': ID_CEDRIC },
        publisher: { '@id': ID_TIREXE },
        blogPost: articles.map(a => ({
          '@type': 'BlogPosting', '@id': `${url}/${a.slug}#article`, headline: a.title, url: `${url}/${a.slug}`, datePublished: a.date,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: url },
        ],
      },
    ],
  }

  return (
    <>
      <Nav />
      <main id="contenu">
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(donnees)} />
        <header className="page-tete">
          <div className="wrap">
            <p className="ey">Blog</p>
            <h1 className="page-titre">Guides &amp; conseils VBA Excel</h1>
            <p className="page-sous">Automatiser, fiabiliser et faire durer vos fichiers Excel&nbsp;: des guides à appliquer tout de suite, par Cédric Femminino, consultant VBA Excel senior.</p>
            <nav className="page-boutons page-themes" aria-label="Thèmes du blog">
              {themes.map(t => (
                <a key={t.id} href={`#${t.id}`} className="btn btn-second btn-petit">{t.titre}</a>
              ))}
            </nav>
          </div>
        </header>
        <div className="section section-serree">
          <div className="wrap">
            {articles.length === 0 ? (
              <p className="page-sous">Les premiers articles arrivent prochainement.</p>
            ) : (
              <CarteArticle article={articles[0]} niveau="h2" une />
            )}
            {themes.map(theme => (
              <section key={theme.id} className="theme" id={theme.id} aria-labelledby={`${theme.id}-titre`}>
                <header className="theme-tete">
                  <h2 className="theme-titre" id={`${theme.id}-titre`}>{theme.titre}</h2>
                  <p className="theme-texte">{theme.texte}</p>
                  <ul className="theme-services" aria-label="Expertises liées">
                    {theme.services.map(getService).filter(Boolean).map(s => (
                      <li key={s.slug}><Lien href={`/services/${s.slug}`}>{s.titreCourt} <Fleche /></Lien></li>
                    ))}
                  </ul>
                </header>
                <ul className="theme-liste">
                  {theme.articles.map(a => <li key={a.slug}><LigneArticle article={a} /></li>)}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
