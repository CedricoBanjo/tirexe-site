#!/usr/bin/env node
// Robot du blog tirexe.com, lancé chaque lundi par .github/workflows/generate-blog.yml
// (et le mardi, pour rattraper un lundi raté).
// Il écrit un article dans content/blog/AAAA-MM-JJ-slug.md, avec l'en-tête
// title, date, slug, description (et service, facultatif), lu par lib/blog.js.
// Ne pas changer ce format.

const fs = require('fs')
const path = require('path')
const { pathToFileURL } = require('url')
const Anthropic = require('@anthropic-ai/sdk')

// Claude Sonnet 4.5 est retiré par Anthropic le 30 novembre 2026 : Sonnet 5.5 le remplace.
const MODELE = 'claude-sonnet-5-5'
const BLOG_DIR = path.join(__dirname, '..', 'content', 'blog')

// Le robot prend le premier sujet de la liste qui n'a pas encore d'article.
// Quand la liste est épuisée, Claude propose un nouveau sujet (le robot ne s'arrête jamais).
// Chaque sujet est rattaché à l'un des 4 services de lib/services.js : l'article fait
// un lien vers sa page, et la fin de l'article (encadré auteur, bouton contact) y renvoie.
const CONTROLE = 'controle-donnees-excel-vba'
const APPLICATION = 'application-excel-sur-mesure'
const REPORTING = 'automatisation-reporting-excel'
const ACCESS = 'access-sql-excel-vba'

const PROCHAINS_SUJETS = [
  // Dans l'ordre. Les services alternent, et les questions de décideurs (DSI, chefs de
  // projet, contrôleurs de gestion) passent avant les tutoriels : ce sont elles qui
  // amènent des demandes de mission. Pas de tutoriel de formule Excel seul : ces
  // recherches sont tenues par Microsoft et les grands sites, et leurs lecteurs
  // cherchent une formule, pas un consultant.
  ["Creer un UserForm Excel professionnel : bonnes pratiques", APPLICATION],
  ["Algorithmes de controle de coherence en VBA", CONTROLE],
  ["Automatiser l'envoi d'emails Outlook depuis Excel en VBA", REPORTING],
  ["Excel, Access ou base SQL : quand changer d'outil", ACCESS],
  ["Ce qui fait le coût d'un développement VBA Excel sur mesure", APPLICATION],
  ["Rapprocher deux sources de donnees dans Excel et lister les ecarts", CONTROLE],
  ["Generer un rapport Word automatiquement depuis Excel avec VBA", REPORTING],
  ["Faire evoluer une ancienne base Access sans tout casser", ACCESS],
  ["Creer un outil de facturation sur mesure sous Excel avec VBA", APPLICATION],
  ["Macro Excel qui plante : diagnostiquer avant de tout réécrire", CONTROLE],
  ["Automatiser une consolidation multi-fichiers Excel avec VBA", REPORTING],
  ["Migrer des donnees entre logiciels metier avec Excel et Access", ACCESS],
  ["Creer un outil de tarification fournisseurs sous Excel", APPLICATION],
  ["Documenter un outil Excel VBA pour qu'il survive à son auteur", APPLICATION],
  ["Automatiser la generation de presentations PowerPoint depuis Excel", REPORTING],
  ["Power Query vs VBA : quand utiliser l'un ou l'autre", REPORTING],
  ["Préparer une mission de développement Excel : la check-list", APPLICATION],
  ["VBA Excel : traiter de gros volumes de donnees sans ralentir", ACCESS],
  ["Construire un outil de suivi de chantier BTP sur Excel en VBA", APPLICATION],
  ["Comment creer un tableau de bord financier automatise sous Excel", REPORTING],
  ["Suivi des echeances et relances automatiques sous Excel", REPORTING],
  ["Outil de gestion des stocks Excel avec alertes automatiques", APPLICATION],
  ["Power BI ou Excel : que choisir pour vos tableaux de bord", REPORTING],
  ["Creer un tableau de bord de suivi de projet sous Excel", APPLICATION],
]

// Sujets retirés de la liste le 1er décembre 2026, pour mémoire : doublons d'un autre sujet
// ou d'un article publié (« SQL dans Excel VBA : requetes sur bases Access », « VBA Excel :
// gestion des erreurs et debogage avance », « VBA Excel : travailler avec les tableaux
// structures ListObjects », « Controle de coherence de donnees en VBA pour l'industrie »,
// « VBA Excel : optimiser les performances de vos macros », « Remplacer les copier-coller
// manuels par un processus automatisé », « Calculer des indicateurs financiers KPI sous
// Excel », « Modele de suivi budgetaire Excel pour chef de projet »), tutoriel de formule
// (« Gestion des erreurs dans les formules Excel : SIERREUR ESTNA »), recherche de modèle
// gratuit ou hors des secteurs de Cédric (« Creer un planning Gantt automatique dans
// Excel », « Tableau de bord RH Excel », « Tableau de bord commercial Excel »).
// Les articles déjà publiés ne sont plus listés : le robot les lit dans content/blog/.

function slugify(str) {
  return str
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 80)
}

function getTodayISO() {
  return new Date().toISOString().split('T')[0]
}

// Lundi de la semaine en cours (heure UTC), au format AAAA-MM-JJ
function lundiDeLaSemaine(aujourdhui = new Date()) {
  const recul = (aujourdhui.getUTCDay() + 6) % 7 // lundi 0, mardi 1… dimanche 6
  const lundi = new Date(Date.UTC(aujourdhui.getUTCFullYear(), aujourdhui.getUTCMonth(), aujourdhui.getUTCDate() - recul))
  return lundi.toISOString().split('T')[0]
}

// Date du dernier article publié depuis lundi, ou rien
function articleDeLaSemaine(existants, aujourdhui = new Date()) {
  const lundi = lundiDeLaSemaine(aujourdhui)
  return existants
    .map(a => a.fichier.slice(0, 10))
    .filter(date => /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= lundi)
    .sort()
    .pop()
}

function articlesExistants() {
  return fs.readdirSync(BLOG_DIR)
    .filter(f => f.endsWith('.md'))
    .map(fichier => {
      const contenu = fs.readFileSync(path.join(BLOG_DIR, fichier), 'utf8')
      const titre = (contenu.match(/^title:\s*"(.*)"\s*$/m) || [])[1] || fichier
      const slug = (contenu.match(/^slug:\s*"(.*)"\s*$/m) || [])[1] || ''
      return { fichier, titre, slug }
    })
    .filter(a => a.slug)
}

function dejaTraite(sujet, existants) {
  const slug = slugify(sujet)
  return existants.some(a => a.fichier.includes(slug))
}

// Les 4 services du site (lib/services.js, écrit en module ES : chargé par import)
async function chargerServices() {
  return import(pathToFileURL(path.join(__dirname, '..', 'lib', 'services.js')).href)
}

// Liens d'un article : seuls restent ceux vers une page service ou un article publié.
// Un lien vers une autre adresse (inventée, externe) redevient du texte simple.
// Les blocs de code ne sont pas touchés.
function garderLiensAutorises(md, adressesAutorisees) {
  const gardes = []
  const retires = []
  const morceaux = md.split(/(^```[\s\S]*?^```)/m)
  const texte = morceaux.map((morceau, i) => {
    if (i % 2 === 1) return morceau // bloc de code
    return morceau.replace(/(!?)\[([^\]\n]+)\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g, (tout, image, mots, adresse) => {
      const relative = adresse.replace(/^https?:\/\/(www\.)?tirexe\.com/i, '').replace(/(.)\/$/, '$1') || '/'
      if (!image && adressesAutorisees.has(relative)) {
        gardes.push(relative)
        return `[${mots}](${relative})`
      }
      retires.push(adresse)
      return mots
    })
  }).join('')
  return { texte, gardes, retires }
}

// Texte d'un bout de Markdown, sans la mise en forme
function texteBrut(md) {
  return md
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

// Premier vrai paragraphe d'un article (ni titre, ni code, ni liste, ni tableau)
function premierParagraphe(md) {
  return md.split(/\n\s*\n/).map(b => b.trim()).find(b => b && !/^(#|```|[-*>|]|\d+\.)/.test(b)) || ''
}

// Coupe un texte trop long à la fin d'un mot, avec « … »
function limiter(texte, max) {
  if (texte.length <= max) return texte
  const coupe = texte.slice(0, max - 1)
  return coupe.slice(0, coupe.lastIndexOf(' ')).replace(/[\s,;:.–-]+$/, '') + '…'
}

// Valeur d'en-tête sans guillemets droits (lib/blog.js ne sait pas lire \") : "mot" devient « mot »
function sansGuillemets(texte) {
  return texte.replace(/"([^"]*)"/g, '« $1 »').replace(/"/g, '')
}

// La clé est lue dans ANTHROPIC_API_KEY (secret GitHub). En cas de surcharge passagère
// de l'API, le SDK officiel réessaie tout seul.
const client = new Anthropic({ maxRetries: 4 })

async function demanderClaude(prompt, { maxTokens = 16000, effort = 'medium' } = {}) {
  const reponse = await client.beta.messages.create({
    model: MODELE,
    max_tokens: maxTokens,
    output_config: { effort },
    // Si Claude refuse par erreur (du code VBA pris pour un virus, par exemple),
    // Anthropic réessaie automatiquement avec un modèle de secours.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    messages: [{ role: 'user', content: prompt }],
  })
  if (reponse.stop_reason === 'refusal') {
    throw new Error(`Claude a refusé d'écrire (catégorie : ${reponse.stop_details?.category || 'inconnue'})`)
  }
  if (reponse.stop_reason === 'max_tokens') {
    throw new Error('Réponse coupée avant la fin (limite de longueur atteinte)')
  }
  // La réponse peut commencer par des blocs de réflexion : on ne garde que le texte.
  const texte = reponse.content.filter(b => b.type === 'text').map(b => b.text).join('').trim()
  if (!texte) throw new Error('Réponse vide')
  return texte
}

// Le sujet du jour et son service : le premier sujet de la liste pas encore traité,
// sinon un sujet proposé par Claude
async function choisirSujet(existants, services) {
  const { SERVICES, getService, serviceDeLArticle } = services
  const suivant = PROCHAINS_SUJETS.find(([sujet]) => !dejaTraite(sujet, existants))
  if (suivant) {
    const [sujet, slugService] = suivant
    return { sujet, service: getService(slugService) || serviceDeLArticle({ slug: slugify(sujet) }) }
  }

  console.log('Liste de sujets épuisée : Claude propose un nouveau sujet.')
  const proposition = await demanderClaude([
    'Tu choisis le sujet du prochain article du blog tirexe.com, tenu par Cedric Femminino, consultant et developpeur VBA Excel senior (missions en regie, region PACA et remote).',
    'Lecteurs vises : chefs de projet, controleurs de gestion, responsables methodes ou qualite de grands groupes qui ont un besoin Excel, VBA, Power Query, Access ou SQL.',
    '',
    'Le sujet doit servir l un de ces services de Cedric (adresse : description) :',
    ...SERVICES.map(s => `- ${s.slug} : ${s.titreCarte}. ${s.resumeCarte}`),
    '',
    'Prefere une question que se pose un decideur, ou un outil metier concret. Pas de tutoriel sur une formule Excel seule.',
    '',
    'Articles deja publies, a ne pas refaire :',
    ...existants.map(a => `- ${a.titre}`),
    '',
    'Reponds sur une seule ligne : l adresse du service, une barre verticale, puis le titre du nouvel article en francais, sans guillemets.',
    `Exemple : ${SERVICES[0].slug} | Titre de l article`,
  ].join('\n'), { maxTokens: 4000, effort: 'low' })
  const ligne = proposition.split('\n').map(l => l.trim()).filter(Boolean).find(l => l.includes('|')) ||
    proposition.split('\n').map(l => l.trim()).find(Boolean) || ''
  const [avant, apres] = ligne.includes('|') ? ligne.split('|', 2) : ['', ligne]
  const titre = apres.replace(/^[#\-*\s"«]+|["»\s]+$/g, '').trim()
  if (!titre || !slugify(titre) || dejaTraite(titre, existants)) {
    throw new Error(`Sujet proposé inutilisable : ${titre || '(vide)'}`)
  }
  return { sujet: titre, service: getService(avant.trim()) || serviceDeLArticle({ slug: slugify(titre) }) }
}

// Explique une erreur en mots simples : c'est la « Cause » du ticket d'alerte envoyé à Cédric
function causeEnClair(err) {
  const message = String((err && err.message) || err || 'erreur inconnue')
  const statut = err && err.status
  if (/usage limit/i.test(message)) {
    const retour = message.match(/regain access on (\d{4})-(\d{2})-(\d{2})/)
    const quand = retour ? `le ${retour[3]}/${retour[2]}/${retour[1]}` : 'au début du mois prochain'
    return `ton compte Anthropic a atteint le plafond de dépense mensuel réglé dans la console Anthropic. L'accès revient tout seul ${quand}. Pour débloquer plus tôt, il faut relever ce plafond dans la console (rubrique Limits).`
  }
  if (/credit balance/i.test(message)) {
    return "le crédit de ton compte Anthropic est épuisé : il faut le recharger dans la console Anthropic (rubrique Billing) pour que le robot reprenne."
  }
  if (statut === 401) {
    return "la clé Anthropic du robot est refusée (supprimée ou expirée) : il faut en créer une nouvelle dans la console Anthropic et la remplacer dans les secrets GitHub du dépôt (ANTHROPIC_API_KEY)."
  }
  if (statut === 403) {
    return "la clé Anthropic du robot n'a pas le droit d'utiliser ce service : à vérifier dans la console Anthropic."
  }
  if (statut === 404) {
    return "le modèle d'IA utilisé par le robot n'est plus disponible : il faut mettre le robot à jour."
  }
  if (statut === 429 || statut >= 500 || err instanceof Anthropic.APIConnectionError) {
    return "le service Anthropic était surchargé ou injoignable. C'est en général passager."
  }
  return message // les erreurs du robot lui-même sont déjà écrites en français
}

// Pour l'étape suivante du workflow (generate-blog.yml)
function noterSortie(ligne) {
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, ligne + '\n')
}

async function main() {
  const existants = articlesExistants()

  // Le robot repasse le mardi, au cas où celui du lundi aurait échoué : si l'article
  // de la semaine est déjà là, il ne fait rien. Lancé à la main, il publie toujours.
  if (process.env.GITHUB_EVENT_NAME === 'schedule') {
    const deja = articleDeLaSemaine(existants)
    if (deja) {
      console.log(`Article de la semaine déjà publié (${deja}) : rien à faire.`)
      noterSortie('deja_publie=oui')
      if (process.env.GITHUB_STEP_SUMMARY) {
        fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `Article de la semaine déjà publié (${deja}) : rien à faire.\n`)
      }
      return
    }
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('Clé ANTHROPIC_API_KEY absente (elle doit être dans les secrets GitHub du dépôt)')
  }
  const services = await chargerServices()
  const { sujet: topic, service } = await choisirSujet(existants, services)
  const date = getTodayISO()
  const slug = slugify(topic)
  const outputPath = path.join(BLOG_DIR, `${date}-${slug}.md`)
  const restants = PROCHAINS_SUJETS.filter(([sujet]) => sujet !== topic && !dejaTraite(sujet, existants)).length
  const adresseService = `/services/${service.slug}`

  console.log(`Generation : "${topic}", service ${service.slug} (ensuite, ${restants} sujet(s) restant(s) dans la liste)`)

  const prompt = [
    'Tu es un expert VBA Excel senior.',
    'Tu ecris un article en francais pour le blog tirexe.com, tenu par Cedric Femminino, consultant et developpeur VBA Excel senior (missions longues en regie, region PACA et remote).',
    '',
    'Sujet : ' + topic,
    `Service de Cedric lie a ce sujet : ${service.titreCarte} (page : ${adresseService}). ${service.resumeCarte}`,
    '',
    'Lecteurs vises :',
    '- DSI, chefs de projet, controleurs de gestion, responsables methodes ou qualite de grands groupes (industrie, energie, BTP, finance)',
    '- Ils decident, ou font appel a un consultant : montre les enjeux (fiabilite, temps, risques, maintenance) avant la technique',
    '',
    'Regles sur le code :',
    '- Tout code VBA doit etre parfaitement fonctionnel, teste mentalement ligne par ligne',
    '- Utilise Option Explicit en tete de module, typage fort de toutes les variables',
    '- Gestion erreurs avec On Error GoTo et label de sortie propre, liberation des objets Set obj = Nothing',
    '- Privilegier les tableaux en memoire plutot que les boucles cellule par cellule pour la performance',
    '- Utiliser les dictionnaires Scripting.Dictionary pour les recherches et dedoublonnages',
    '- Ecrire des fonctions Function As Type plutot que tout mettre dans des Sub',
    '- Noms de variables explicites, commentaires concis et utiles',
    '- Ne genere du code que si tu es certain qu il est correct',
    '- Pour les articles sur les formules Excel ou les tips, pas de code VBA — explications claires avec exemples de formules en texte',
    '- Les fonctions Excel s ecrivent comme dans un Excel en francais (SI, SI.CONDITIONS, SI.MULTIPLE, RECHERCHEX, NB, NBVAL, JOINDRE.TEXTE...), avec le point-virgule entre les arguments et la virgule decimale ; le nom anglais peut suivre entre parentheses a la premiere mention',
    '- Maximum 2 blocs de code par article, chacun 20-40 lignes max',
    '',
    'Regles sur le contenu :',
    '- Ton expert et direct, sans formules creuses ni tournures marketing',
    '- Explique le pourquoi avant le comment',
    '- Entre 700 et 900 mots au total',
    '- Sous-titres H2 uniquement',
    '- Traite le sujet tel que le titre le promet : si l article montre surtout du VBA, le titre le dit',
    '- N invente rien sur Cedric : ne raconte jamais ce qu il aurait fait, vu, mesure ou constate en mission ou sur un projet (pas de « j ai vu », « dans mes missions », « sur un projet que j ai mene », « j ai mesure »), aucun client, aucune anecdote vecue',
    '- Aucun chiffre invente : pas de pourcentage, de gain de temps, de duree ou de volume presente comme mesure. Decris les situations de facon generale (par exemple : un reporting mensuel refait a la main chaque mois)',
    '- Aucun tarif, aucune fourchette de prix (les missions de Cedric sont sur devis)',
    '- Conclusion courte et naturelle ; sa derniere phrase dit sobrement, sans lien, dans quel cas il vaut mieux se faire accompagner',
    '- Le titre H1 fait 60 caracteres au plus, espaces compris, avec le mot-cle principal au debut',
    '- Sur la toute derniere ligne de ta reponse, ecris exactement : META: suivi d une description de 150 caracteres max, accrocheuse et optimisee SEO, sans chiffre invente, qui donne envie de cliquer depuis Google',
    '- UNIQUEMENT du Markdown valide sans balises de code autour du resultat',
    '',
    'Regles sur les liens (Markdown, adresse relative, sur quelques mots descriptifs qui s integrent a la phrase, jamais « cliquez ici ») :',
    `- Un lien vers la page du service, ${adresseService}, une seule fois, dans le corps de l article et pas dans la conclusion`,
    '- 1 ou 2 liens vers des articles deja publies (liste ci-dessous), seulement s ils completent vraiment le sujet',
    '- Aucun autre lien : ni site externe, ni adresse inventee',
    '- Ne refais pas un article deja publie : renvoie vers lui par un lien plutot que de repeter son contenu',
    '',
    'Articles deja publies sur le blog (titre, puis adresse entre parentheses) :',
    ...existants.map(a => `- ${a.titre} (/blog/${a.slug})`),
    '',
    'Pour finir :',
    '- Commence directement par le titre H1 puis l introduction',
  ].join('\n')

  const content = await demanderClaude(prompt)

  const titleMatch = content.match(/^#\s+(.+)$/m)
  const title = sansGuillemets(titleMatch ? titleMatch[1].trim() : topic)

  const metaMatch = content.match(/^META:\s*(.+)$/m)
  // Liens : seulement vers les pages services et les articles publiés (pas d'adresse inventée)
  const adressesAutorisees = new Set([
    ...services.SERVICES.map(s => `/services/${s.slug}`),
    ...existants.map(a => `/blog/${a.slug}`),
  ])
  const liens = garderLiensAutorises(content.replace(/^META:.*$/m, '').trim(), adressesAutorisees)
  const cleanContent = liens.texte
  // Description pour Google : celle de Claude, sinon le début de l'article ; 155 caractères au plus
  const resume = metaMatch ? metaMatch[1].trim() : texteBrut(premierParagraphe(cleanContent))
  const metaDesc = sansGuillemets(limiter(resume || `${title}, par Cédric Femminino, consultant VBA Excel senior.`, 155))

  // Garde-fou : on ne publie pas un article vide ou tronqué
  const nbMots = cleanContent.split(/\s+/).filter(Boolean).length
  if (nbMots < 400) throw new Error(`Article trop court (${nbMots} mots) : rien n'est publié`)

  // Points à surveiller, signalés dans le résumé GitHub sans bloquer la publication
  const avertissements = []
  if (title.length > 60) avertissements.push(`titre de ${title.length} caractères : Google en coupera la fin (60 au plus conseillés)`)
  if (!metaMatch) avertissements.push("pas de description fournie par Claude : le début de l'article a été utilisé")
  if (!liens.gardes.includes(adresseService)) avertissements.push(`pas de lien vers la page du service (${adresseService}) dans le texte`)
  if (liens.retires.length) avertissements.push(`lien(s) retiré(s), adresse inconnue : ${liens.retires.join(', ')}`)

  const markdown = [
    '---',
    `title: "${title}"`,
    `date: "${date}"`,
    `slug: "${slug}"`,
    `description: "${metaDesc}"`,
    `service: "${service.slug}"`,
    '---',
    '',
    cleanContent,
  ].join('\n')

  fs.writeFileSync(outputPath, markdown, 'utf8')
  console.log(`Article genere : ${outputPath} (${nbMots} mots)`)
  avertissements.forEach(a => console.log(`Attention : ${a}`))
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
      `Article publié : **${title}** (${nbMots} mots, ${restants} sujet(s) restant(s) dans la liste)`,
      ...avertissements.map(a => `- Attention : ${a}`),
      '',
    ].join('\n'))
  }
}

if (require.main === module) {
  main().catch(err => {
    const cause = causeEnClair(err)
    console.error('Erreur :', err.message)
    console.error('En clair :', cause)
    // Lue par l'étape « Prévenir Cédric » du workflow
    if (process.env.ROBOT_ERREUR) fs.writeFileSync(process.env.ROBOT_ERREUR, cause, 'utf8')
    if (process.env.GITHUB_STEP_SUMMARY) {
      fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `Aucun article publié. Cause : ${cause}\n`)
    }
    process.exit(1)
  })
}

module.exports = { lundiDeLaSemaine, articleDeLaSemaine, causeEnClair, garderLiensAutorises, main, client }
