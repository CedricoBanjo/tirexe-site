'use client'
// Lien interne du site. Vers une autre page : navigation rapide, sans recharger tout le site (next/link).
// Vers une section de la page affichée (« /#methode » sur l'accueil) : simple ancre du navigateur,
// qui défile à chaque clic, même si on a déjà cliqué dessus avant de remonter.
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Lien({ href, ...reste }) {
  const chemin = usePathname()
  const [page, ancre] = href.split('#')
  if (ancre && page === chemin) return <a href={`#${ancre}`} {...reste} />
  return <Link href={href} {...reste} />
}
