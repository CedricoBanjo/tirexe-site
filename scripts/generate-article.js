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

// Opus 5.5 depuis le 1er décembre 2026, choisi par Cédric pour la qualité des articles
// (environ deux fois le prix de Sonnet 5.5 par article). Sa réflexion ne se coupe pas :
// l'effort (« medium » par défaut) est le seul réglage.
const MODELE = 'claude-opus-5-5'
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
  // [sujet, service, requête Google visée]. Dans l'ordre. Les services alternent, et les
  // questions de décideurs (DSI, chefs de projet, contrôleurs de gestion) passent avant
  // les tutoriels : ce sont elles qui amènent des demandes de mission. Pas de tutoriel de
  // formule Excel seul : ces recherches sont tenues par Microsoft et les grands sites, et
  // leurs lecteurs cherchent une formule, pas un consultant.
  // La requête, ce sont les mots que le lecteur tape dans Google : elle donne l'adresse de
  // l'article (/blog/<requête>) et le début de son titre.
  // Pas de sujet sur la facturation : Cédric n'en fait plus (réforme de la facturation
  // électronique : les factures entre entreprises passent par une plateforme agréée, depuis
  // septembre 2026 pour les grandes entreprises et les ETI, en septembre 2027 pour les PME).
  ["Creer un UserForm Excel professionnel : bonnes pratiques", APPLICATION, "userform excel vba"],
  ["Controle de coherence des donnees en VBA : les algorithmes utiles", CONTROLE, "controle de coherence des donnees excel"],
  ["Envoyer un mail Outlook depuis Excel en VBA", REPORTING, "envoyer un mail outlook depuis excel vba"],
  ["Excel ou Access : quand passer a une vraie base de donnees", ACCESS, "excel ou access"],
  ["Ce qui fait le cout d'un developpement VBA Excel sur mesure", APPLICATION, "cout developpement vba excel"],
  ["Comparer deux fichiers Excel et lister les ecarts", CONTROLE, "comparer deux fichiers excel"],
  ["Generer un document Word depuis Excel en VBA", REPORTING, "generer un document word depuis excel vba"],
  ["Faire evoluer une ancienne base Access sans tout casser", ACCESS, "faire evoluer une base access"],
  ["Macros VBA et Office 64 bits : corriger l'erreur PtrSafe", APPLICATION, "vba 64 bits ptrsafe"],
  ["Macro Excel qui plante : diagnostiquer avant de tout reecrire", CONTROLE, "macro excel qui plante"],
  ["Consolider plusieurs fichiers Excel en un seul avec VBA", REPORTING, "consolider plusieurs fichiers excel vba"],
  ["Fichier Excel partage par plusieurs utilisateurs : les solutions", ACCESS, "fichier excel partage plusieurs utilisateurs"],
  ["Creer un outil de tarification fournisseurs sous Excel", APPLICATION, "outil de tarification excel"],
  ["Migrer des donnees entre logiciels metier avec Excel et Access", ACCESS, "migration de donnees excel access"],
  ["Documenter un outil Excel VBA pour qu'il survive a son auteur", APPLICATION, "documenter une macro vba"],
  ["Generer une presentation PowerPoint depuis Excel en VBA", REPORTING, "generer un powerpoint depuis excel vba"],
  ["Power Query ou VBA : lequel choisir", REPORTING, "power query ou vba"],
  ["Cahier des charges d'un outil Excel VBA : la check-list", APPLICATION, "cahier des charges outil excel"],
  ["Traiter de gros volumes de donnees en VBA sans ralentir", ACCESS, "macro vba lente gros volume"],
  ["Outil de suivi de chantier BTP sur Excel en VBA", APPLICATION, "suivi de chantier excel"],
  ["Tableau de bord financier automatise sous Excel", REPORTING, "tableau de bord financier excel"],
  ["Suivi des echeances (contrats, controles, habilitations) sous Excel avec alertes Outlook", REPORTING, "suivi des echeances excel alerte"],
  ["Gestion de stock sous Excel avec alertes automatiques", APPLICATION, "gestion de stock excel vba"],
  ["Power BI ou Excel : que choisir pour vos tableaux de bord", REPORTING, "power bi ou excel"],
  ["Tableau de bord de suivi de projet sous Excel", APPLICATION, "tableau de bord suivi de projet excel"],
]

// Retiré le 1er décembre 2026 (deuxième passe) : « Creer un outil de facturation sur mesure
// sous Excel avec VBA » (Cédric ne fait plus de facturation).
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
    .replace(/[\s-]+/g, '-')
    .slice(0, 80)
    .replace(/^-|-$/g, '')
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

// Un sujet est traité si un article porte déjà l'adresse de sa requête ou de son titre
function dejaTraite(sujet, existants, requete = '') {
  const adresses = [slugify(sujet), slugify(requete)].filter(Boolean)
  return existants.some(a => adresses.some(adresse => a.fichier.includes(adresse)))
}

// Texte comparable : minuscules, sans accents ni ponctuation
function simplifier(texte) {
  return slugify(texte).replace(/-/g, ' ')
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
// de l'API, le SDK officiel réessaie tout seul. Un article s'écrit en une minute environ :
// au bout de 4 minutes sans réponse, on abandonne l'essai (le workflow coupe tout à 20 minutes).
const client = new Anthropic({ maxRetries: 3, timeout: 4 * 60 * 1000 })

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

// Le sujet du jour, son service et sa requête : le premier sujet de la liste pas encore
// traité, sinon un sujet proposé par Claude
async function choisirSujet(existants, services) {
  const { SERVICES, getService, serviceDeLArticle } = services
  const suivant = PROCHAINS_SUJETS.find(([sujet, , requete]) => !dejaTraite(sujet, existants, requete))
  if (suivant) {
    const [sujet, slugService, requete] = suivant
    return { sujet, requete: requete || sujet, service: getService(slugService) || serviceDeLArticle({ slug: slugify(requete || sujet) }) }
  }

  console.log('Liste de sujets épuisée : Claude propose un nouveau sujet.')
  const proposition = await demanderClaude([
    'Tu choisis le sujet du prochain article du blog tirexe.com, tenu par Cedric Femminino, consultant et developpeur VBA Excel senior (missions en regie, region PACA et remote).',
    'Lecteurs vises : chefs de projet, controleurs de gestion, responsables methodes ou qualite de grands groupes qui ont un besoin Excel, VBA, Power Query, Access ou SQL.',
    '',
    'Le sujet doit servir l un de ces services de Cedric (adresse : description) :',
    ...SERVICES.map(s => `- ${s.slug} : ${s.titreCarte}. ${s.resumeCarte}`),
    '',
    'Prefere une question que se pose un decideur, ou un outil metier concret. Pas de tutoriel sur une formule Excel seule. Pas de sujet sur la facturation (Cedric n en fait plus).',
    'Vise une recherche precise que le site peut gagner (3 a 6 mots, telle qu on la tape dans Google), plutot qu une recherche tres generale tenue par Microsoft et les grands sites.',
    '',
    'Articles deja publies, a ne pas refaire :',
    ...existants.map(a => `- ${a.titre}`),
    '',
    'Reponds sur une seule ligne : l adresse du service, une barre verticale, la requete Google visee en minuscules, une barre verticale, puis le titre du nouvel article en francais, sans guillemets.',
    `Exemple : ${SERVICES[0].slug} | requete visee | Titre de l article`,
  ].join('\n'), { maxTokens: 4000, effort: 'low' })
  const ligne = proposition.split('\n').map(l => l.trim()).filter(Boolean).find(l => l.includes('|')) ||
    proposition.split('\n').map(l => l.trim()).find(Boolean) || ''
  const parties = ligne.split('|').map(p => p.replace(/^[#\-*\s"«]+|["»\s]+$/g, '').trim())
  const titre = parties.at(-1)
  const requete = parties.length >= 3 && slugify(parties[1]) ? parties[1].toLowerCase() : titre
  if (!titre || !slugify(titre) || dejaTraite(titre, existants, requete)) {
    throw new Error(`Sujet proposé inutilisable : ${titre || '(vide)'}`)
  }
  return { sujet: titre, requete, service: getService(parties.length > 1 ? parties[0] : '') || serviceDeLArticle({ slug: slugify(requete) }) }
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
  const { sujet: topic, requete, service } = await choisirSujet(existants, services)
  const date = getTodayISO()
  // L'adresse reprend la requête visée : courte, et faite des mots que tape le lecteur
  const slug = slugify(requete)
  const outputPath = path.join(BLOG_DIR, `${date}-${slug}.md`)
  const restants = PROCHAINS_SUJETS.filter(([sujet, , req]) => sujet !== topic && !dejaTraite(sujet, existants, req)).length
  const adresseService = `/services/${service.slug}`

  console.log(`Generation : "${topic}", requete "${requete}", service ${service.slug} (ensuite, ${restants} sujet(s) restant(s) dans la liste)`)

  const prompt = [
    'Tu es un expert VBA Excel senior.',
    'Tu ecris un article en francais pour le blog tirexe.com, tenu par Cedric Femminino, consultant et developpeur VBA Excel senior (missions longues en regie, region PACA et remote).',
    '',
    'Sujet : ' + topic,
    `Requete Google visee : « ${requete} » (les mots que tape le lecteur ; ecris-les avec leurs accents dans l article)`,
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
    '- Entre 900 et 1200 mots au total',
    '- L introduction repond a la question de la requete des sa premiere phrase, en deux ou trois phrases claires : c est le passage que Google peut reprendre tel quel',
    '- Au moins deux sous-titres H2 sont formules comme les questions que les lecteurs tapent dans Google ; la requete (ou une variante tres proche) apparait dans l un des H2',
    '- Va au-dela des generalites : criteres de decision, limites, pieges courants, ce qu il faut verifier avant de se lancer',
    '- Sous-titres H2 uniquement',
    '- Traite le sujet tel que le titre le promet : si l article montre surtout du VBA, le titre le dit',
    '- N invente rien sur Cedric : ne raconte jamais ce qu il aurait fait, vu, mesure ou constate en mission ou sur un projet (pas de « j ai vu », « dans mes missions », « sur un projet que j ai mene », « j ai mesure »), aucun client, aucune anecdote vecue',
    '- Aucun chiffre invente : pas de pourcentage, de gain de temps, de duree ou de volume presente comme mesure. Decris les situations de facon generale (par exemple : un reporting mensuel refait a la main chaque mois)',
    '- Aucun tarif, aucune fourchette de prix (les missions de Cedric sont sur devis)',
    '- Ne presente jamais Excel comme un outil pour emettre ou envoyer des factures, et ne propose aucun outil de facturation : depuis la reforme de la facturation electronique, les factures entre entreprises passent progressivement par une plateforme agreee, et Cedric ne fait plus de facturation',
    '- Conclusion courte et naturelle ; sa derniere phrase dit sobrement, sans lien, dans quel cas il vaut mieux se faire accompagner',
    '- Le titre H1 fait 60 caracteres au plus, espaces compris, et commence par la requete visee (ou sa forme la plus naturelle en francais, avec les accents)',
    '- Sur la toute derniere ligne de ta reponse, ecris exactement : META: suivi d une description de 150 caracteres max, qui contient la requete visee, promet clairement ce que l article apporte, sans chiffre invente, et donne envie de cliquer depuis Google',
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
  if (!simplifier(title).includes(simplifier(requete).split(' ').slice(0, 2).join(' '))) avertissements.push(`le titre ne reprend pas le début de la requête visée (« ${requete} »)`)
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
  // Pour les étapes suivantes : contrôle de l'article, puis vérification qu'il est bien en ligne
  noterSortie(`slug=${slug}`)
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

module.exports = { PROCHAINS_SUJETS, slugify, dejaTraite, lundiDeLaSemaine, articleDeLaSemaine, causeEnClair, garderLiensAutorises, main, client }
