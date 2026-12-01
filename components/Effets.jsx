'use client'
// Effets communs à toutes les pages, sans rien afficher :
// 1. les blocs marqués .revele apparaissent en douceur (fondu et légère montée) quand ils arrivent à l'écran ;
//    ceux qui sont déjà à l'écran au chargement restent affichés tels quels (pas de clignotement) ;
//    tout reste visible si ce script ne tourne pas, et avec « réduire les animations » ;
// 2. les animations en boucle d'un bloc .boucle (haut de l'accueil, dessins de la méthode) se mettent en pause
//    quand ce bloc n'est pas à l'écran : le téléphone ne travaille pas pour rien et le défilement reste fluide ;
// 3. le défilement doux vers les ancres (#contact…) n'est activé qu'une fois la page chargée : une arrivée
//    sur /#contact saute droit au formulaire au lieu de dérouler toute la page ;
// 4. sur ordinateur, les cartes .lumiere suivent la souris d'un léger halo vert.
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

// durée de l'apparition (voir .revele dans app/globals.css), et décalage par rang (--d)
const DUREE = 600, DECALAGE = 80

export default function Effets() {
  const chemin = usePathname()

  useEffect(() => {
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduit || !('IntersectionObserver' in window)) return
    // une fois apparu, le bloc perd .revele et retrouve ses propres transitions (survol des cartes)
    const fini = (el) => el.classList.remove('revele')
    const minuteurs = []
    const elements = [...document.querySelectorAll('.revele:not(.est-revele)')]
    const hauteur = window.innerHeight
    const aSuivre = elements.filter(el => {
      const b = el.getBoundingClientRect()
      if (b.top >= hauteur || b.bottom <= 0) return true
      // déjà à l'écran : on ne le cache pas pour le refaire apparaître
      el.classList.add('est-revele'); fini(el)
      return false
    })
    document.documentElement.classList.add('avec-apparitions')
    const io = new IntersectionObserver(entrees => {
      for (const e of entrees) {
        if (!e.isIntersecting) continue
        const el = e.target
        el.classList.add('est-revele')
        io.unobserve(el)
        const rang = parseFloat(el.style.getPropertyValue('--d')) || 0
        minuteurs.push(setTimeout(() => fini(el), DUREE + rang * DECALAGE + 100))
      }
    }, { rootMargin: '0px 0px -24px 0px' })
    aSuivre.forEach(el => io.observe(el))
    return () => { io.disconnect(); minuteurs.forEach(clearTimeout) }
  }, [chemin])

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(entrees => {
      for (const e of entrees) e.target.classList.toggle('en-pause', !e.isIntersecting)
    })
    document.querySelectorAll('.boucle').forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [chemin])

  useEffect(() => {
    const active = () => requestAnimationFrame(() => document.documentElement.classList.add('defilement-doux'))
    if (document.readyState === 'complete') { active(); return }
    window.addEventListener('load', active, { once: true })
    return () => window.removeEventListener('load', active)
  }, [])

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let cible = null, x = 0, y = 0, prevu = 0
    const maj = () => {
      prevu = 0
      if (!cible) return
      const b = cible.getBoundingClientRect()
      cible.style.setProperty('--mx', `${x - b.left}px`)
      cible.style.setProperty('--my', `${y - b.top}px`)
    }
    const bouge = (e) => {
      cible = e.target.closest?.('.lumiere')
      if (!cible) return
      x = e.clientX; y = e.clientY
      if (!prevu) prevu = requestAnimationFrame(maj)
    }
    document.addEventListener('pointermove', bouge, { passive: true })
    return () => { document.removeEventListener('pointermove', bouge); cancelAnimationFrame(prevu) }
  }, [])

  return null
}
