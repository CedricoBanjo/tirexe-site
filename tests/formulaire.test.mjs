// Le formulaire de contact, de bout en bout, dans un vrai navigateur (les réponses de Formspree sont simulées).
import { test, before, after, describe } from 'node:test'
import assert from 'node:assert/strict'
import { SERVICES } from '../lib/services.js'
import { FORMSPREE, demarrer } from './navigateur.mjs'

let site
before(async () => { site = await demarrer() })
after(() => site?.arreter())

const ACCEPTE = { status: 200, contentType: 'application/json', body: '{"ok":true}' }
const EMAIL_REFUSE = { status: 422, contentType: 'application/json', body: '{"error":"Validation errors","errors":[{"code":"TYPE_EMAIL","field":"email","message":"should be an email"}]}' }
const CLIENT = { nom: 'Jeanne Test', societe: 'Société & Fils', email: 'jeanne@exemple.fr', message: 'Bonjour,\nun reporting à fiabiliser : 100 % Excel & VBA.' }

// Ouvre une page. « reponses » : ce que Formspree répond, envoi après envoi ('coupure' : le réseau lâche).
async function ouvrir(chemin, { reponses = [ACCEPTE], options = {}, avant } = {}) {
  const contexte = await site.navigateur.newContext({ locale: 'fr-FR', reducedMotion: 'reduce', ...options })
  const page = await contexte.newPage()
  page.setDefaultTimeout(12000)
  const envois = []
  await page.route(FORMSPREE, route => {
    const requete = route.request()
    envois.push({ corps: requete.postData() || '', page: requete.isNavigationRequest() })
    const reponse = reponses[Math.min(envois.length, reponses.length) - 1]
    return reponse === 'coupure' ? route.abort('connectionreset') : route.fulfill({ headers: { 'access-control-allow-origin': '*' }, ...reponse })
  })
  await avant?.(page)
  await page.goto(site.adresse + chemin, { waitUntil: 'commit' })
  return { page, envois, fermer: () => contexte.close() }
}

const etape = (page, n) => page.getByText(`Étape ${n} sur 3`).waitFor()
const pret = (page) => page.locator('#formulaire-contact[data-pret]').waitFor()
const envoyer = (page) => page.getByRole('button', { name: /Envoyer ma demande/ }).click()
const choisir = (page, texte) => page.locator('label.choix', { hasText: texte }).click()
async function remplir(page, valeurs = CLIENT) {
  for (const [nom, valeur] of Object.entries(valeurs)) await page.locator(`#contact-${nom}`).fill(valeur)
}
// Une valeur d'un formulaire envoyé par fetch (multipart)
const champ = (corps, nom) => corps.split(`name="${nom}"\r\n\r\n`)[1]?.split('\r\n--')[0].replace(/\r\n/g, '\n')

describe('formulaire de contact', { concurrency: 4 }, () => {
  test('une demande complète part avec toutes ses informations', async () => {
    const { page, envois, fermer } = await ouvrir('/#contact')
    await pret(page)
    await choisir(page, 'Automatiser un reporting')
    await etape(page, 2)
    await choisir(page, 'Dès que possible')
    await etape(page, 3)
    await remplir(page)
    await envoyer(page)
    await page.getByText('Merci, votre demande est bien partie.').waitFor()
    assert.equal(envois.length, 1)
    const { corps } = envois[0]
    for (const [nom, valeur] of Object.entries(CLIENT)) assert.equal(champ(corps, nom), valeur)
    assert.equal(champ(corps, 'besoin'), 'Automatiser un reporting')
    assert.equal(champ(corps, 'delai'), 'Dès que possible')
    assert.equal(champ(corps, '_subject'), 'Demande tirexe.com : Automatiser un reporting')
    assert.equal(champ(corps, '_gotcha'), '')
    await fermer()
  })

  test('chaque page service ouvre le formulaire avec son besoin déjà choisi', async () => {
    const vus = new Set()
    for (const { slug } of SERVICES) {
      const { page, fermer } = await ouvrir(`/?besoin=${slug}#contact`)
      await etape(page, 2)
      vus.add(await page.locator('input[name="besoin"]:checked').getAttribute('value'))
      await fermer()
    }
    assert.equal(vus.size, SERVICES.length)
  })

  test('un besoin inconnu dans l\'adresse laisse le formulaire à la première étape', async () => {
    const { page, fermer } = await ouvrir('/?besoin=nimporte-quoi#contact')
    await pret(page)
    await etape(page, 1)
    await fermer()
  })

  test('une adresse e-mail incomplète est signalée avant l\'envoi', async () => {
    const { page, envois, fermer } = await ouvrir('/?besoin=controle-donnees-excel-vba#contact')
    await choisir(page, 'Je me renseigne')
    await etape(page, 3)
    await remplir(page, { ...CLIENT, email: 'jeanne@exemple' })
    await envoyer(page)
    assert.equal(await page.locator('#contact-email').evaluate(e => e.validity.patternMismatch), true)
    assert.equal(envois.length, 0)
    await fermer()
  })

  test('une adresse refusée par Formspree est expliquée, puis la demande repart', async () => {
    const { page, envois, fermer } = await ouvrir('/?besoin=controle-donnees-excel-vba#contact', { reponses: [EMAIL_REFUSE, ACCEPTE] })
    await choisir(page, 'Je me renseigne')
    await etape(page, 3)
    await remplir(page)
    await envoyer(page)
    await page.getByText('Cette adresse e-mail n\'a pas été acceptée').waitFor()
    assert.equal(await page.locator('#contact-email').evaluate(e => e === document.activeElement), true)
    assert.equal(await page.locator('#contact-message').inputValue(), CLIENT.message)
    await page.locator('#contact-email').fill('jeanne@exemple.com')
    assert.equal(await page.locator('#contact-email-erreur').count(), 0)
    await envoyer(page)
    await page.getByText('Merci, votre demande est bien partie.').waitFor()
    assert.equal(envois.length, 2)
    await fermer()
  })

  for (const [cas, panne] of [['Formspree est en panne', { status: 500, body: 'erreur' }], ['Formspree limite les envois', { status: 429, body: '{}' }], ['le réseau coupe', 'coupure']]) {
    test(`si ${cas}, rien n'est perdu : e-mail déjà rédigé et nouvel essai possible`, async () => {
      const { page, fermer } = await ouvrir('/?besoin=controle-donnees-excel-vba#contact', { reponses: [panne, ACCEPTE] })
      await choisir(page, 'Je me renseigne')
      await etape(page, 3)
      await remplir(page)
      await envoyer(page)
      const lien = await page.getByRole('link', { name: /envoyez-le par e-mail/ }).getAttribute('href')
      const courriel = new URL(lien)
      assert.equal(courriel.pathname, 'cedric@tirexe.com')
      const texte = courriel.searchParams.get('body')
      for (const attendu of ['Contrôler et fiabiliser des données', 'Je me renseigne', CLIENT.nom, CLIENT.societe, '100 % Excel & VBA']) assert.ok(texte.includes(attendu), attendu)
      assert.equal(await page.locator('#contact-message').inputValue(), CLIENT.message)
      await envoyer(page)
      await page.getByText('Merci, votre demande est bien partie.').waitFor()
      await fermer()
    })
  }

  test('si les scripts du site n\'arrivent pas, le formulaire s\'affiche en entier et part quand même', async () => {
    const { page, envois, fermer } = await ouvrir('/#contact', {
      reponses: [{ status: 200, contentType: 'text/html', body: '<p>Merci</p>' }],
      avant: page => page.route('**/_next/static/**/*.js', route => route.fulfill({ status: 403, body: '' })),
    })
    await page.locator('#contact-nom').waitFor()
    await choisir(page, 'Autre besoin')
    await choisir(page, 'Je me renseigne')
    await remplir(page)
    await envoyer(page)
    await page.getByText('Merci', { exact: true }).waitFor()
    assert.equal(envois.length, 1)
    assert.equal(envois[0].page, true)
    const recu = new URLSearchParams(envois[0].corps)
    assert.equal(recu.get('besoin'), 'Autre besoin')
    assert.equal(recu.get('email'), CLIENT.email)
    assert.equal(recu.get('_subject'), 'Demande tirexe.com')
    await fermer()
  })

  test('sans JavaScript, le formulaire s\'affiche en entier et part quand même', async () => {
    const { page, envois, fermer } = await ouvrir('/#contact', { options: { javaScriptEnabled: false }, reponses: [{ status: 200, contentType: 'text/html', body: '<p>Merci</p>' }] })
    await remplir(page)
    await envoyer(page)
    await page.getByText('Merci', { exact: true }).waitFor()
    assert.equal(envois.length, 1)
    await fermer()
  })

  test('un choix fait pendant le chargement de la page est gardé', async () => {
    let liberer
    const attente = new Promise(ok => { liberer = ok })
    const { page, fermer } = await ouvrir('/#contact', { avant: page => page.route('**/_next/static/**/*.js', async route => { await attente; await route.continue() }) })
    await choisir(page, 'Autre besoin')
    liberer()
    await etape(page, 2)
    assert.equal(await page.locator('input[name="besoin"]:checked').getAttribute('value'), 'Autre besoin')
    await choisir(page, 'Dès que possible')
    await etape(page, 3)
    await fermer()
  })

  test('si les scripts arrivent très tard, le formulaire reste affiché en entier et part', async () => {
    let liberer
    const attente = new Promise(ok => { liberer = ok })
    const { page, envois, fermer } = await ouvrir('/#contact', { avant: page => page.route('**/_next/static/**/*.js', async route => { await attente; await route.continue() }) })
    await page.locator('#contact-nom').waitFor() // affiché d'un bloc au bout de 8 secondes
    await choisir(page, 'Autre besoin')
    await page.locator('#contact-nom').fill(CLIENT.nom)
    liberer()
    await pret(page)
    assert.equal(await page.locator('#contact-nom').isVisible(), true)
    await choisir(page, 'Je me renseigne')
    await page.waitForTimeout(500)
    await page.locator('#contact-email').fill(CLIENT.email)
    await envoyer(page)
    await page.getByText('Merci, votre demande est bien partie.').waitFor()
    assert.equal(champ(envois[0].corps, 'besoin'), 'Autre besoin')
    assert.equal(champ(envois[0].corps, 'nom'), CLIENT.nom)
    await fermer()
  })

  test('revenir en arrière et recliquer sur le même choix fait avancer', async () => {
    const { page, fermer } = await ouvrir('/?besoin=controle-donnees-excel-vba#contact')
    await etape(page, 2)
    await page.getByRole('button', { name: 'Retour' }).click()
    await etape(page, 1)
    await choisir(page, 'Contrôler et fiabiliser des données')
    await etape(page, 2)
    await fermer()
  })

  test('au clavier, les flèches choisissent et Entrée fait avancer', async () => {
    const { page, fermer } = await ouvrir('/#contact')
    await pret(page)
    await page.locator('input[name="besoin"]').first().focus()
    await page.keyboard.press('ArrowDown')
    await page.waitForTimeout(500)
    await etape(page, 1)
    await page.keyboard.press('Enter')
    await etape(page, 2)
    await fermer()
  })

  test('en arrivant d\'une autre page du site, sans rechargement, le formulaire marche aussi', async () => {
    const { page, envois, fermer } = await ouvrir('/blog')
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => { window.memePage = true })
    await page.getByRole('link', { name: 'Me contacter' }).first().click()
    await pret(page)
    await choisir(page, 'Autre besoin')
    await etape(page, 2)
    await choisir(page, 'Je me renseigne')
    await etape(page, 3)
    await remplir(page)
    await envoyer(page)
    await page.getByText('Merci, votre demande est bien partie.').waitFor()
    assert.equal(await page.evaluate(() => window.memePage), true, 'la page a été rechargée')
    assert.equal(champ(envois[0].corps, 'besoin'), 'Autre besoin')
    await fermer()
  })

  test('sur téléphone, chaque nouvelle question est visible, sous le menu', async () => {
    const iphone = { viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }
    const { page, fermer } = await ouvrir('/#contact', { options: iphone })
    await pret(page)
    const visible = async (question) => {
      await page.waitForTimeout(500)
      const haut = await page.getByText(question).evaluate(e => e.getBoundingClientRect().top)
      assert.ok(haut >= 65 && haut < 400, `« ${question} » à ${Math.round(haut)} px du haut de l'écran`)
    }
    await page.locator('label.choix', { hasText: 'Autre besoin' }).tap()
    await visible('Quand souhaitez-vous démarrer ?')
    await page.locator('label.choix', { hasText: 'Je me renseigne' }).tap()
    await visible('Comment vous joindre ?')
    await page.getByRole('button', { name: 'Modifier' }).tap()
    await visible('De quoi avez-vous besoin ?')
    await fermer()
  })

  test('si Formspree ne répond jamais, le visiteur n\'attend pas indéfiniment', async () => {
    const { page, fermer } = await ouvrir('/?besoin=controle-donnees-excel-vba#contact', { avant: page => page.clock.install() })
    await page.unroute(FORMSPREE)
    await page.route(FORMSPREE, () => {})
    await choisir(page, 'Je me renseigne')
    await page.clock.runFor(1000)
    await etape(page, 3)
    await remplir(page)
    await envoyer(page)
    await page.getByRole('button', { name: 'Envoi en cours…' }).waitFor()
    await page.clock.runFor(21000)
    await page.getByRole('link', { name: /envoyez-le par e-mail/ }).waitFor()
    await fermer()
  })

  test('le champ piège anti-robots est hors de portée des visiteurs', async () => {
    const { page, fermer } = await ouvrir('/#contact')
    await pret(page)
    const piege = page.locator('[name="_gotcha"]')
    assert.equal(await piege.getAttribute('tabindex'), '-1')
    assert.equal(await piege.getAttribute('autocomplete'), 'off')
    assert.ok((await piege.evaluate(e => e.getBoundingClientRect().right)) <= 0)
    await fermer()
  })
})
