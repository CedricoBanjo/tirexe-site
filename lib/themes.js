// Thèmes du blog : la page /blog range les articles par thème, le fil d'Ariane et « À lire aussi » s'en servent aussi.
// Le thème se déduit de l'adresse de l'article : rien à remplir quand le robot publie.
import { getAllArticles } from './blog.js'
import { serviceDeLArticle } from './services.js'

// Dans l'ordre d'affichage. services : les expertises proposées sous le titre du thème.
export const THEMES = [
  {
    id: 'choisir-son-outil',
    titre: 'Choisir et préparer son outil',
    texte: 'Quel logiciel, quel budget, quel prestataire : les questions à trancher avant de lancer un développement.',
    services: ['application-excel-sur-mesure', 'access-sql-excel-vba'],
  },
  {
    id: 'macros-vba',
    titre: 'Macros VBA et automatisation',
    texte: 'Du code commenté pour produire un rapport, envoyer des mails, lire une base ou reprendre une macro existante.',
    services: ['reprise-macros-vba', 'automatisation-reporting-excel'],
  },
  {
    id: 'fiabilite',
    titre: 'Fiabilité et contrôle des données',
    texte: 'Repérer les erreurs avant qu’elles ne se propagent, encadrer les saisies, protéger un fichier important.',
    services: ['controle-donnees-excel-vba'],
  },
  {
    id: 'outils-metier',
    titre: 'Outils métier sous Excel',
    texte: 'Suivi, stock, chantier, tableaux de bord : ce qu’il faut prévoir pour un outil qui dure.',
    services: ['application-excel-sur-mesure'],
  },
  {
    id: 'power-query',
    titre: 'Power Query',
    texte: 'Importer, nettoyer et assembler des fichiers sans macro ni copier-coller.',
    services: ['automatisation-reporting-excel'],
  },
  {
    id: 'tableaux-et-graphiques',
    titre: 'Tableaux, graphiques et présentation',
    texte: 'Construire des classeurs clairs, qui restent justes quand les données grandissent.',
    services: ['application-excel-sur-mesure'],
  },
  {
    id: 'formules',
    titre: 'Formules Excel',
    texte: 'Les fonctions qui rendent service au travail, avec leurs pièges et des exemples à recopier.',
    services: ['application-excel-sur-mesure'],
  },
]

// Mots de l'adresse qui désignent un thème. La première ligne qui convient l'emporte : l'ordre compte
// (« excel-ou-access » avant « access », « power-query-vs-formules » avant « formules »).
const REGLES = [
  ['choisir-son-outil', /excel-ou-|-ou-excel|-ou-vba|cout-|cahier-des-charges|obsolete|consultant|developpeur|regie|forfait|prestataire|maintenance/],
  ['outils-metier', /chantier|stock|tarification|echeance|tableau-de-bord|suivi-d/],
  ['power-query', /power-query/],
  ['tableaux-et-graphiques', /tableaux?-|graphique|mise-en-forme|nommer|raccourci|power-bi/],
  ['fiabilite', /controle|controler|comparer|fiabiliser|validation|valider|proteger|securiser|doublon|menu-deroulant|erreurs?-de|partage|sauvegarde|modifie|lourd|export-sap/],
  ['macros-vba', /vba|macro|userform|outlook|word|powerpoint|reporting|automatis|access|sql|script|xls/],
  ['formules', /formule|fonction|recherche|equiv|index|sommeprod|nbsi|somme|decaler|indirect|date/],
]
// Aucun mot reconnu : le thème suit le service de l'article
const PAR_SERVICE = {
  'controle-donnees-excel-vba': 'fiabilite',
  'application-excel-sur-mesure': 'choisir-son-outil',
}

// Le thème reconnu dans une adresse, ou rien
export const themeDeLAdresse = (adresse) => REGLES.find(([, mots]) => mots.test(adresse))?.[0]

export function themeDeLArticle(article) {
  const id = themeDeLAdresse(article.slug || '')
    || PAR_SERVICE[serviceDeLArticle(article).slug] || 'macros-vba'
  return THEMES.find(t => t.id === id)
}

// Les thèmes qui ont au moins un article, avec leurs articles du plus récent au plus ancien
export function articlesParTheme() {
  const articles = getAllArticles()
  return THEMES
    .map(theme => ({ ...theme, articles: articles.filter(a => themeDeLArticle(a).id === theme.id) }))
    .filter(theme => theme.articles.length > 0)
}
