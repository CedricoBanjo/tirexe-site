// Typographie française : espace insécable avant « ; : ! ? » et à l'intérieur des guillemets,
// pour qu'un signe ne se retrouve jamais seul en début de ligne. Un nombre reste avec ce qu'il compte.
import { Children } from 'react'

export function typo(texte) {
  return texte
    .replace(/ ([;:!?»])/g, ' $1')
    .replace(/« /g, '« ')
    // un nombre reste avec le mot ou les milliers qui le suivent (« 4 méthodes », « 1 048 576 lignes »)
    .replace(/(\d) (?=\d{3}(?!\d)|[a-zà-ü%€])/g, '$1\u00a0')
}

// La même chose sur les morceaux de texte d'un élément (paragraphes des articles, par exemple)
export function typoEnfants(enfants) {
  return Children.map(enfants, e => (typeof e === 'string' ? typo(e) : e))
}
