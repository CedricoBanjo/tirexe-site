// Toutes les pages du site construit : elles répondent, leurs liens et leurs ancres mènent quelque part,
// et la politique de sécurité (next.config.js) ne bloque rien d'utile.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { demarrer } from './navigateur.mjs'

let site
const pages = new Map() // chemin → HTML, pour chaque page du plan du site
before(async () => {
  site = await demarrer()
  const plan = await (await fetch(site.adresse + '/sitemap.xml')).text()
  const chemins = [...plan.matchAll(/<loc>https:\/\/tirexe\.com(.*?)<\/loc>/g)].map(m => m[1] || '/')
  await Promise.all(chemins.map(async chemin => {
    const reponse = await fetch(site.adresse + chemin)
    pages.set(chemin, reponse.status === 200 ? await reponse.text() : '')
  }))
})
after(() => site?.arreter())

const ancres = (html) => new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]))
const decoder = (texte) => decodeURIComponent(texte.replace(/&amp;/g, '&').replace(/&#x27;/g, "'"))

test('chaque page du plan du site répond', () => {
  assert.ok(pages.size > 30, `${pages.size} pages seulement dans le plan du site`)
  assert.deepEqual([...pages].filter(([, html]) => !html).map(([chemin]) => chemin), [])
})

test('chaque lien interne mène à une page, un fichier ou une ancre qui existe', async () => {
  const morts = []
  const verifies = new Map()
  for (const [page, html] of pages) {
    for (const [, brut] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const lien = decoder(brut)
      if (!/^[/#]/.test(lien) || lien.startsWith('//')) continue
      const [adresse, ancre] = lien.split('#')
      const chemin = adresse.split('?')[0] || page
      if (!pages.has(chemin)) {
        if (!verifies.has(adresse)) verifies.set(adresse, fetch(site.adresse + adresse).then(r => r.status))
        if ((await verifies.get(adresse)) !== 200) morts.push(`${page} → ${lien}`)
      } else if (ancre && !ancres(pages.get(chemin)).has(ancre)) {
        morts.push(`${page} → ${lien} (ancre absente)`)
      }
    }
  }
  assert.deepEqual([...new Set(morts)], [])
})

test('la redirection de /services mène à une ancre de l\'accueil', async () => {
  const reponse = await fetch(site.adresse + '/services', { redirect: 'manual' })
  const cible = reponse.headers.get('location')
  assert.match(cible, /^\/#/)
  assert.ok(ancres(pages.get('/')).has(cible.slice(2)), cible)
})

test('une adresse inconnue donne la page 404 du site', async () => {
  for (const chemin of ['/nexiste-pas', '/blog/nexiste-pas', '/services/nexiste-pas']) {
    const reponse = await fetch(site.adresse + chemin)
    assert.equal(reponse.status, 404, chemin)
    assert.match(await reponse.text(), /<html lang="fr"/)
  }
})

test('les en-têtes de sécurité sont là, et ne laissent partir le formulaire que vers Formspree', async () => {
  const { headers } = await fetch(site.adresse + '/')
  const politique = headers.get('content-security-policy')
  for (const regle of ["default-src 'self'", "form-action 'self' https://formspree.io", "connect-src 'self' https://formspree.io", "frame-ancestors 'none'", "object-src 'none'"]) assert.ok(politique.includes(regle), regle)
  assert.ok(!politique.includes('unsafe-eval'))
  assert.equal(headers.get('x-content-type-options'), 'nosniff')
  assert.equal(headers.get('x-powered-by'), null)
})

test('aucune erreur dans le navigateur, sur un exemple de chaque type de page', async () => {
  const chemins = [...pages.keys()]
  const exemples = ['/', '/blog', '/mentions-legales', chemins.find(c => c.startsWith('/services/')), ...chemins.filter(c => c.startsWith('/blog/')).slice(0, 3)]
  const erreurs = []
  await Promise.all(exemples.map(async chemin => {
    const page = await site.navigateur.newPage()
    page.on('console', m => { if (m.type() === 'error') erreurs.push(`${chemin} : ${m.text()}`) })
    page.on('pageerror', e => erreurs.push(`${chemin} : ${e.message}`))
    await page.goto(site.adresse + chemin, { waitUntil: 'networkidle' })
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
    await page.waitForTimeout(300)
    await page.close()
  }))
  assert.deepEqual(erreurs, [])
})
