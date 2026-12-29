// Flux RSS du blog, recréé à chaque mise en ligne : les 20 derniers articles.
import { getAllArticles } from '../../../lib/blog'
import { themeDeLArticle } from '../../../lib/themes'
import { SITE_URL } from '../../../lib/seo'

export const dynamic = 'force-static'

const xml = (texte) => String(texte ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const dateRss = (date) => new Date(date).toUTCString()

export function GET() {
  const articles = getAllArticles().slice(0, 20)
  const corps = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Blog VBA Excel de Tirexe</title>
<link>${SITE_URL}/blog</link>
<description>Guides pratiques pour automatiser, fiabiliser et faire durer vos fichiers Excel.</description>
<language>fr-FR</language>
<atom:link href="${SITE_URL}/blog/flux.xml" rel="self" type="application/rss+xml"/>
${articles[0] ? `<lastBuildDate>${dateRss(articles[0].date)}</lastBuildDate>\n` : ''}${articles.map(a => `<item>
<title>${xml(a.title)}</title>
<link>${SITE_URL}/blog/${a.slug}</link>
<guid isPermaLink="true">${SITE_URL}/blog/${a.slug}</guid>
<pubDate>${dateRss(a.date)}</pubDate>
<category>${xml(themeDeLArticle(a).titre)}</category>
<description>${xml(a.description)}</description>
</item>`).join('\n')}
</channel>
</rss>
`
  return new Response(corps, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
