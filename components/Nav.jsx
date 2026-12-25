'use client'
import { useEffect, useRef, useState } from 'react'
import Lien from './Lien'
import { usePathname } from 'next/navigation'
import Fleche from './Fleche'

// Menu court : 5 liens, et le bouton de contact toujours visible
const LIENS = [
  ['/#expertises', 'Expertises'],
  ['/#methode', 'Méthode'],
  ['/#pourquoi', 'Pourquoi moi'],
  ['/blog', 'Blog'],
  ['/#faq', 'Questions'],
]

// Sur l'accueil, la section qui traverse le milieu de l'écran (« /#methode », par exemple) ; sinon null.
// Le menu la souligne d'un trait vert : le visiteur sait où il en est.
function useSectionEnVue(surAccueil) {
  const [section, setSection] = useState(null)
  useEffect(() => {
    setSection(null)
    if (!surAccueil || !('IntersectionObserver' in window)) return
    const enVue = new Set()
    const io = new IntersectionObserver(entrees => {
      for (const e of entrees) e.isIntersecting ? enVue.add(e.target) : enVue.delete(e.target)
      const id = [...enVue].at(-1)?.id
      setSection(!id ? null : id === 'blog' ? '/blog' : `/#${id}`)
    }, { rootMargin: '-45% 0px -54% 0px' })
    document.querySelectorAll('main > section').forEach(s => io.observe(s))
    return () => io.disconnect()
  }, [surAccueil])
  return section
}

export default function Nav() {
  const chemin = usePathname()
  const barre = useRef(null)
  const [ouvert, setOuvert] = useState(false)
  // en haut de page, la barre est transparente ; dès qu'on descend, elle prend un fond et un filet
  const [defile, setDefile] = useState(false)
  const section = useSectionEnVue(chemin === '/')

  useEffect(() => {
    const surDefilement = () => setDefile(window.scrollY > 8)
    surDefilement()
    window.addEventListener('scroll', surDefilement, { passive: true })
    return () => window.removeEventListener('scroll', surDefilement)
  }, [])

  // le menu du téléphone se ferme avec Échap (le bouton reprend le focus) ou en touchant la page à côté
  useEffect(() => {
    if (!ouvert) return
    const surTouche = (e) => {
      if (e.key !== 'Escape') return
      setOuvert(false)
      barre.current?.querySelector('.nav-burger')?.focus()
    }
    const surAppui = (e) => { if (!barre.current?.contains(e.target)) setOuvert(false) }
    window.addEventListener('keydown', surTouche)
    document.addEventListener('pointerdown', surAppui)
    return () => { window.removeEventListener('keydown', surTouche); document.removeEventListener('pointerdown', surAppui) }
  }, [ouvert])

  // la rubrique de la page affichée : le blog et ses articles, les pages services, ou la section de l'accueil
  const actuel = (href) => {
    if (href === '/blog' && chemin === '/blog') return 'page'
    if (href === '/blog' && chemin.startsWith('/blog/')) return 'true'
    if (href === '/#expertises' && chemin.startsWith('/services/')) return 'true'
    return section === href ? 'location' : undefined
  }

  return (
    <nav ref={barre} aria-label="Navigation principale" className={`nav${defile || ouvert ? ' est-defile' : ''}`}>
      <div className="nav-c">
        <Lien href="/" className="nav-logo">
          <img src="/logo-tirexe.svg" alt="Tirexe, retour à l'accueil" width="131" height="34" />
        </Lien>
        <ul className="nav-liens">
          {LIENS.map(([href, texte]) => <li key={href}><Lien href={href} aria-current={actuel(href)}>{texte}</Lien></li>)}
        </ul>
        <div className="nav-actions">
          <Lien href="/#contact" className="btn btn-principal btn-petit">Me contacter</Lien>
          <button
            type="button"
            className="nav-burger"
            aria-expanded={ouvert}
            aria-controls="menu-telephone"
            aria-label={ouvert ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setOuvert(o => !o)}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {ouvert ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </div>
      <div id="menu-telephone" className="nav-mobile" hidden={!ouvert}>
        <ul>
          {LIENS.map(([href, texte]) => (
            <li key={href}><Lien href={href} aria-current={actuel(href)} onClick={() => setOuvert(false)}>{texte}</Lien></li>
          ))}
        </ul>
        <Lien href="/#contact" className="btn btn-principal btn-grand" onClick={() => setOuvert(false)}>Discutons de votre projet <Fleche /></Lien>
      </div>
    </nav>
  )
}
