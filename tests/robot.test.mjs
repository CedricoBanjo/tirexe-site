// Le robot du blog, de bout en bout, sans rien dépenser : un faux serveur Anthropic répond à sa place,
// et il travaille dans un dossier temporaire (aucun article du site n'est touché).
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'

const robot = createRequire(import.meta.url)('../scripts/generate-article.js')
const { SERVICES } = await import('../lib/services.js')
const AUJOURDHUI = new Date().toISOString().slice(0, 10)

const reponse = (texte, extra = {}) => ({ statut: 200, corps: { id: 'msg_test', type: 'message', role: 'assistant', model: 'test', content: [{ type: 'thinking', thinking: 'réflexion', signature: '' }, { type: 'text', text: texte }], stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 }, ...extra } })
const erreur = (statut, type, message) => ({ statut, corps: { type: 'error', error: { type, message } } })
const ARTICLE = `# Un titre avec "guillemets"

La réponse tout de suite, avec [le service](https://tirexe.com/services/controle-donnees-excel-vba), un [article](/blog/deja-la) et un [lien inventé](https://exemple.fr/page).

## Une question ?

${'Un paragraphe utile. '.repeat(200)}

\`\`\`vba
Option Explicit
\`\`\`

META: Une "description" pour Google.`

const articleMd = (slug, titre = slug) => `---\ntitle: "${titre}"\ndate: "2026-01-05"\nslug: "${slug}"\ndescription: "d"\n---\n\nTexte.\n`

async function lancer({ reponses, blog = { '2026-01-05-deja-la.md': articleMd('deja-la') }, evenement = 'workflow_dispatch', cle = 'cle-de-test' }) {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'robot-'))
  fs.mkdirSync(path.join(dossier, 'content/blog'), { recursive: true })
  fs.cpSync('scripts/generate-article.js', path.join(dossier, 'scripts/generate-article.js'))
  fs.cpSync('lib/services.js', path.join(dossier, 'lib/services.js'))
  fs.symlinkSync(path.resolve('node_modules'), path.join(dossier, 'node_modules'))
  for (const [nom, contenu] of Object.entries(blog)) fs.writeFileSync(path.join(dossier, 'content/blog', nom), contenu)

  const appels = []
  const serveur = http.createServer((requete, sortie) => {
    let corps = ''
    requete.on('data', d => { corps += d }).on('end', () => {
      appels.push(JSON.parse(corps))
      const r = reponses[Math.min(appels.length, reponses.length) - 1]
      sortie.writeHead(r.statut, { 'content-type': 'application/json', 'retry-after-ms': '10' }).end(JSON.stringify(r.corps))
    })
  })
  await new Promise(ok => serveur.listen(0, '127.0.0.1', ok))
  const lire = (nom) => { try { return fs.readFileSync(path.join(dossier, nom), 'utf8') } catch { return '' } }
  const enfant = spawn(process.execPath, ['scripts/generate-article.js'], {
    cwd: dossier,
    stdio: 'ignore',
    env: {
      PATH: process.env.PATH, ANTHROPIC_BASE_URL: `http://127.0.0.1:${serveur.address().port}`, ANTHROPIC_API_KEY: cle, GITHUB_EVENT_NAME: evenement,
      GITHUB_OUTPUT: path.join(dossier, 'sortie'), ROBOT_ERREUR: path.join(dossier, 'cause'), GITHUB_STEP_SUMMARY: path.join(dossier, 'resume'),
    },
  })
  const code = await new Promise(ok => enfant.on('exit', ok))
  serveur.close()
  const nouveaux = fs.readdirSync(path.join(dossier, 'content/blog')).filter(f => !(f in blog))
  const resultat = { code, appels, nouveaux, article: nouveaux[0] ? lire(`content/blog/${nouveaux[0]}`) : '', sortie: lire('sortie'), cause: lire('cause'), resume: lire('resume') }
  fs.rmSync(dossier, { recursive: true, force: true })
  return resultat
}

describe('robot du blog', { concurrency: 4 }, () => {
  test('écrit un article complet avec un seul appel payant', async () => {
    const r = await lancer({ reponses: [reponse(ARTICLE)] })
    const [, service, requete] = robot.PROCHAINS_SUJETS[0]
    const slug = robot.slugify(requete)
    assert.equal(r.code, 0)
    assert.equal(r.appels.length, 1)
    assert.deepEqual(r.nouveaux, [`${AUJOURDHUI}-${slug}.md`])
    assert.match(r.sortie, new RegExp(`^slug=${slug}$`, 'm'))
    const [, entete, corps] = r.article.match(/^---\n([\s\S]+?)\n---\n([\s\S]*)$/)
    assert.deepEqual(entete.split('\n'), [
      'title: "Un titre avec « guillemets »"', `date: "${AUJOURDHUI}"`, `slug: "${slug}"`,
      'description: "Une « description » pour Google."', `service: "${service}"`,
    ])
    assert.ok(!corps.includes('META:'))
    assert.ok(corps.includes('[le service](/services/controle-donnees-excel-vba)'))
    assert.ok(corps.includes('[article](/blog/deja-la)'))
    assert.ok(corps.includes('un lien inventé.'))
    assert.ok(!corps.includes('exemple.fr'))
  })

  test('ne fait rien (et ne dépense rien) si l\'article de la semaine est là', async () => {
    const r = await lancer({ reponses: [reponse(ARTICLE)], evenement: 'schedule', blog: { [`${AUJOURDHUI}-cette-semaine.md`]: articleMd('cette-semaine') } })
    assert.equal(r.code, 0)
    assert.equal(r.appels.length, 0)
    assert.deepEqual(r.nouveaux, [])
    assert.match(r.sortie, /deja_publie=oui/)
  })

  test('réessaie tout seul quand Anthropic est surchargé', async () => {
    const r = await lancer({ reponses: [erreur(529, 'overloaded_error', 'Overloaded'), erreur(529, 'overloaded_error', 'Overloaded'), reponse(ARTICLE)] })
    assert.equal(r.code, 0)
    assert.equal(r.appels.length, 3)
    assert.equal(r.nouveaux.length, 1)
  })

  for (const [cas, r0, cause] of [
    ['le plafond de dépense est atteint', erreur(400, 'invalid_request_error', 'You have reached your specified API usage limits. You will regain access on 2027-01-01 at 00:00 UTC.'), /plafond de dépense.*01\/01\/2027/],
    ['le crédit est épuisé', erreur(400, 'invalid_request_error', 'Your credit balance is too low to access the Anthropic API.'), /crédit .* épuisé/],
    ['la clé est refusée', erreur(401, 'authentication_error', 'invalid x-api-key'), /clé Anthropic .* refusée/],
    ['le modèle n\'existe plus', erreur(404, 'not_found_error', 'model: x'), /modèle .* n'est plus disponible/],
    ['Claude refuse d\'écrire', reponse('', { stop_reason: 'refusal' }), /refusé d'écrire/],
    ['la réponse est coupée', reponse(ARTICLE, { stop_reason: 'max_tokens' }), /coupée/],
    ['l\'article est trop court', reponse('# Titre\n\nTrop court.'), /trop court/],
  ]) {
    test(`ne publie rien et explique pourquoi si ${cas}`, async () => {
      const r = await lancer({ reponses: [r0] })
      assert.equal(r.code, 1)
      assert.equal(r.appels.length, 1)
      assert.deepEqual(r.nouveaux, [])
      assert.match(r.cause, cause)
    })
  }

  test('quand la liste de sujets est épuisée, il en propose un nouveau', async () => {
    const blog = Object.fromEntries(robot.PROCHAINS_SUJETS.map(([, , requete]) => robot.slugify(requete)).map(s => [`2026-01-05-${s}.md`, articleMd(s)]))
    const r = await lancer({ blog, reponses: [reponse(`${SERVICES[1].slug} | outil de planning excel | Un outil de planning Excel`), reponse(ARTICLE)] })
    assert.equal(r.code, 0)
    assert.equal(r.appels.length, 2)
    assert.deepEqual(r.nouveaux, [`${AUJOURDHUI}-outil-de-planning-excel.md`])
    assert.ok(r.article.includes(`service: "${SERVICES[1].slug}"`))
  })

  test('fabrique des adresses propres', () => {
    assert.equal(robot.slugify('Coût d\'un développement « VBA » - Excel'), 'cout-dun-developpement-vba-excel')
    assert.equal(robot.slugify(`${'a'.repeat(79)} fin`), 'a'.repeat(79))
  })

  test('sait dans quelle semaine on est, même quand GitHub le lance en retard', () => {
    const existants = [{ fichier: '2026-12-21-a.md' }]
    assert.equal(robot.articleDeLaSemaine(existants, new Date('2026-12-22T13:00:00Z')), '2026-12-21')
    assert.equal(robot.articleDeLaSemaine(existants, new Date('2026-12-27T23:59:00Z')), '2026-12-21')
    assert.equal(robot.articleDeLaSemaine(existants, new Date('2026-12-28T05:00:00Z')), undefined)
    assert.equal(robot.articleDeLaSemaine([{ fichier: '2026-12-29-b.md' }], new Date('2027-01-01T05:00:00Z')), '2026-12-29')
  })

  test('chaque sujet de la liste a un service connu et une requête à lui', () => {
    const connus = new Set(SERVICES.map(s => s.slug))
    assert.deepEqual(robot.PROCHAINS_SUJETS.filter(([, service, requete]) => !connus.has(service) || !requete), [])
    const requetes = robot.PROCHAINS_SUJETS.map(([, , requete]) => robot.slugify(requete))
    assert.equal(new Set(requetes).size, requetes.length)
  })
})
