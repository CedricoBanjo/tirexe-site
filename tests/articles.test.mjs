// Les articles du blog : en-tête complet, adresse unique, liens internes valables. Lancé aussi par le robot
// avant de publier (generate-blog.yml). Le fond des articles (exactitude, style) n'est pas jugé ici.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { getAllArticles, getArticleBySlug } from '../lib/blog.js'
import { SERVICES } from '../lib/services.js'

const fichiers = fs.readdirSync('content/blog').filter(f => f.endsWith('.md'))
const articles = getAllArticles()
const services = new Set(SERVICES.map(s => s.slug))
const adresses = new Set(['/', '/blog', '/mentions-legales', '/consultant-vba-excel-marseille', ...SERVICES.map(s => `/services/${s.slug}`), ...articles.map(a => `/blog/${a.slug}`)])

// Rassemble les défauts de tous les articles, pour les voir d'un coup
function verifier(defauts) {
  assert.deepEqual(articles.flatMap(a => defauts(a).filter(Boolean).map(d => `${a.filename} : ${d}`)), [])
}

test('aucun article n\'est laissé de côté pour un en-tête incomplet', () => {
  assert.equal(articles.length, fichiers.length)
})

test('chaque adresse d\'article est propre et unique', () => {
  verifier(a => [!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug) && `adresse « ${a.slug} »`])
  assert.equal(new Set(articles.map(a => a.slug)).size, articles.length)
})

test('chaque en-tête est complet et cohérent', () => {
  const demain = new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  verifier(a => [
    !a.filename.startsWith(a.date) && `date ${a.date} différente de celle du fichier`,
    a.date > demain && `date dans le futur (${a.date})`,
    a.updated && (!/^\d{4}-\d{2}-\d{2}$/.test(a.updated) || a.updated < a.date) && `date de mise à jour ${a.updated}`,
    !a.description && 'pas de description',
    a.description?.length > 170 && `description de ${a.description.length} caractères`,
    /"/.test(a.title + a.description) && 'guillemet droit dans le titre ou la description',
    a.service && !services.has(a.service) && `service inconnu « ${a.service} »`,
  ])
})

test('chaque article a un vrai contenu, aux blocs de code bien fermés', () => {
  verifier(({ slug }) => {
    const { body } = getArticleBySlug(slug)
    return [
      body.split(/\s+/).length < 300 && 'article presque vide',
      (body.match(/^\s*```/gm) || []).length % 2 && 'bloc de code jamais fermé',
      /^META:/m.test(body) && 'ligne « META: » laissée par le robot',
    ]
  })
})

test('chaque lien interne mène à une page qui existe', () => {
  verifier(({ slug }) => {
    const texte = getArticleBySlug(slug).body.replace(/^\s*```[\s\S]*?^\s*```/gm, '')
    return [...texte.matchAll(/\]\((?:https?:\/\/(?:www\.)?tirexe\.com)?(\/[^)\s]*)\)/g)]
      .map(m => m[1].split(/[#?]/)[0])
      .filter(lien => !adresses.has(lien))
      .map(lien => `lien mort ${lien}`)
  })
})
