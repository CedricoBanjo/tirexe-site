#!/usr/bin/env node
// Vérifie tirexe.com tel que les visiteurs le voient. Sans rien envoyer à Cédric ni rien dépenser.
//   node scripts/verifier-site.mjs                   contrôle complet (chaque matin : surveillance.yml)
//   node scripts/verifier-site.mjs --article <slug>  attend que l'article qui vient d'être publié soit en ligne
// En cas de problème : sort en erreur, et écrit la liste en clair dans le fichier donné par RAPPORT.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { FORMSPREE_URL } from '../lib/formulaire.js'

const SITE = process.env.SITE || 'https://tirexe.com'
const PAUSE = Number(process.env.PAUSE_MS || 60000)
const BLOG = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'content', 'blog')
const JOURS_SANS_ARTICLE = 10 // le robot publie le lundi, ou le mardi en rattrapage

const attendre = (ms) => new Promise(ok => setTimeout(ok, ms))

// Lit une adresse. « indecis » : Vercel a pris ce contrôle pour un robot et ne montre pas la page ; ce n'est pas une panne.
export async function lire(adresse, options = {}) {
  try {
    const reponse = await fetch(adresse, { signal: AbortSignal.timeout(20000), ...options })
    const indecis = reponse.headers.has('x-vercel-challenge-token') || reponse.headers.get('x-vercel-mitigated') === 'challenge'
    return { statut: reponse.status, indecis, texte: await reponse.text() }
  } catch (erreur) {
    return { statut: 0, indecis: false, texte: '', erreur: erreur.cause?.code || erreur.message }
  }
}

const dire = ({ statut, erreur }) => statut ? `réponse ${statut}` : `pas de réponse (${erreur})`

async function pages() {
  const plan = await lire(`${SITE}/sitemap.xml`)
  if (plan.indecis) return { problemes: [], notes: ['Vercel a bloqué ce contrôle automatique : pages non vérifiées cette fois-ci.'] }
  if (plan.statut !== 200) return { problemes: [`le site ne répond pas correctement : plan du site, ${dire(plan)}`] }
  const adresses = [...plan.texte.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1].replace('https://tirexe.com', SITE))
  const problemes = [], notes = []
  if (adresses.length < 20) problemes.push(`le plan du site ne contient plus que ${adresses.length} pages`)
  const file = [...adresses]
  await Promise.all(Array.from({ length: 5 }, async () => {
    for (let adresse; (adresse = file.shift());) {
      const page = await lire(adresse)
      if (page.indecis) notes.push(`${adresse} : non vérifiée (contrôle bloqué par Vercel)`)
      else if (page.statut !== 200) problemes.push(`${adresse} : ${dire(page)}`)
      else if (adresse.replace(/\/$/, '') === SITE && !page.texte.includes(FORMSPREE_URL)) problemes.push('le formulaire de contact a disparu de l\'accueil')
    }
  }))
  notes.push(`${adresses.length} pages contrôlées`)
  return { problemes, notes }
}

// On envoie exprès une adresse e-mail invalide : Formspree la refuse (rien n'est envoyé ni compté),
// mais ce refus prouve que le formulaire existe et qu'il est ouvert.
async function formulaire() {
  const corps = new FormData()
  corps.set('email', 'controle-automatique')
  const reponse = await lire(FORMSPREE_URL, { method: 'POST', body: corps, headers: { Accept: 'application/json' } })
  let codes = []
  try { codes = JSON.parse(reponse.texte).errors.map(e => e.code) } catch {}
  if (codes.includes('TYPE_EMAIL')) return { notes: ['Formulaire de contact : ouvert chez Formspree'] }
  if (codes.length) return { problemes: [`Formspree refuse les messages du formulaire de contact (${codes.join(', ')}). À vérifier dans ton compte Formspree : tes prospects ne peuvent plus t'écrire par le site.`] }
  return { notes: [`Formulaire non vérifié : Formspree, ${dire(reponse)}`] }
}

export function dernierArticle(fichiers, aujourdhui = new Date()) {
  const dates = fichiers.map(f => f.slice(0, 10)).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort()
  const jours = Math.floor((aujourdhui - new Date(dates.at(-1))) / 86400000)
  if (jours <= JOURS_SANS_ARTICLE) return { notes: [`Dernier article : il y a ${jours} jour(s)`] }
  return { problemes: ['le robot du blog n\'a rien publié depuis plus de 10 jours. Dis à Claude « le robot du blog a échoué ».'] }
}

async function controleComplet() {
  let problemes = [], notes = []
  // un seul nouvel essai, une minute plus tard : une coupure passagère ne doit pas alerter
  for (let essai = 1; essai <= 2; essai++) {
    const resultats = await Promise.all([pages(), formulaire(), dernierArticle(fs.readdirSync(BLOG))])
    problemes = resultats.flatMap(r => r.problemes || [])
    notes = resultats.flatMap(r => r.notes || [])
    if (!problemes.length) break
    if (essai === 1) await attendre(PAUSE)
  }
  return { problemes: problemes.sort(), notes }
}

async function controleArticle(slug) {
  const adresse = `${SITE}/blog/${slug}`
  let page
  for (let essai = 0; essai < 15; essai++) { // 15 minutes au plus : Vercel met en général 1 à 2 minutes
    if (essai) await attendre(PAUSE)
    page = await lire(adresse)
    if (page.indecis) return { problemes: [], notes: ['Vercel a bloqué ce contrôle automatique : article non vérifié.'] }
    if (page.statut === 200) return { problemes: [], notes: [`Article en ligne : ${adresse}`] }
  }
  return { problemes: [`l'article est enregistré mais n'apparaît pas sur le site (${adresse} : ${dire(page)}). La mise en ligne par Vercel a sans doute échoué.`], notes: [] }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const slug = process.argv[2] === '--article' ? process.argv[3] : null
  if (process.argv[2] === '--article' && !slug) { console.error('Adresse de l\'article manquante'); process.exit(2) }
  const { problemes, notes } = slug ? await controleArticle(slug) : await controleComplet()
  const lignes = [...problemes.map(p => `- ${p}`), ...(problemes.length ? [''] : ['Tout va bien.']), ...notes]
  console.log(lignes.join('\n'))
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lignes.join('\n') + '\n')
  if (problemes.length) {
    if (process.env.RAPPORT) fs.writeFileSync(process.env.RAPPORT, problemes.length === 1 ? problemes[0] : problemes.map(p => `- ${p}`).join('\n'))
    process.exit(1)
  }
}
