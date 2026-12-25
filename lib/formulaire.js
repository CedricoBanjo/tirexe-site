// L'envoi du formulaire de contact, sans rien afficher : le service qui reçoit la demande (Formspree),
// la lecture de sa réponse, et l'e-mail déjà rédigé proposé au visiteur si l'envoi échoue.
import { EMAIL } from './site.js'

export const FORMSPREE_URL = 'https://formspree.io/f/xzdoeylz'

// Une adresse complète, avec un point après le @ : Formspree refuse les autres (« jean@entreprise »)
export const MOTIF_EMAIL = '[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}'

// Envoie la demande. Réponse : 'envoye', 'email' (adresse refusée) ou 'erreur' (réseau, panne, attente trop longue).
export async function envoyerDemande(donnees, attenteMax = 20000) {
  const arret = new AbortController()
  const minuteur = setTimeout(() => arret.abort(), attenteMax)
  try {
    const reponse = await fetch(FORMSPREE_URL, {
      method: 'POST',
      body: donnees,
      headers: { Accept: 'application/json' },
      signal: arret.signal,
    })
    if (reponse.ok) return 'envoye'
    const { errors } = await reponse.json().catch(() => ({}))
    return Array.isArray(errors) && errors.some(e => e.field === 'email') ? 'email' : 'erreur'
  } catch {
    return 'erreur'
  } finally {
    clearTimeout(minuteur)
  }
}

// Un e-mail déjà rédigé avec ce que le visiteur a saisi. Certaines messageries coupent les liens
// de plus de 2 000 caractères : un message très long est raccourci.
export function brouillonEmail(donnees) {
  const lire = (nom) => String(donnees.get(nom) || '').trim()
  const lignes = [
    ['Besoin', lire('besoin')],
    ['Démarrage', lire('delai')],
    ['Nom', lire('nom')],
    ['Société', lire('societe')],
  ].filter(([, valeur]) => valeur).map(([nom, valeur]) => `${nom} : ${valeur}`)
  const objet = `Demande tirexe.com : ${lire('besoin') || 'nouveau contact'}`
  const debut = `mailto:${EMAIL}?subject=${encodeURIComponent(objet)}&body=`
  let message = [...lire('message')]
  const lien = () => debut + encodeURIComponent([...lignes, '', message.join('')].join('\r\n').trim())
  while (lien().length > 1900 && message.length) message = [...message.slice(0, -40).join('').trimEnd(), '…'].slice(0, message.length - 1)
  return lien()
}
