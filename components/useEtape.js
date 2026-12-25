'use client'
// L'étape active de la méthode : la dernière dont le haut a dépassé le milieu de l'écran (la première au départ).
// On renvoie son numéro (0, 1 ou 2) et on marque le texte (.est-active). La marge du haut est immense exprès :
// une étape déjà passée compte toujours, même quand on défile très vite ou qu'on saute à une ancre.
import { useEffect, useState } from 'react'

export function useEtape(ref) {
  const [etape, setEtape] = useState(0)
  useEffect(() => {
    const section = ref.current?.closest('.methode')
    const etapes = section ? [...section.querySelectorAll('[data-etape]')] : []
    const passees = new Set()
    const io = new IntersectionObserver(entrees => {
      for (const e of entrees) {
        const k = Number(e.target.dataset.etape)
        e.isIntersecting ? passees.add(k) : passees.delete(k)
      }
      const active = Math.max(0, ...passees)
      etapes.forEach((x, j) => x.classList.toggle('est-active', j === active))
      setEtape(active)
    }, { rootMargin: '100000px 0px -52% 0px' })
    etapes.forEach(e => io.observe(e))
    return () => io.disconnect()
  }, [ref])
  return etape
}

// Vrai dès que l'élément est assez visible (une seule fois)
export function useVu(ref, seuil = 0.35) {
  const [vu, setVu] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVu(true); io.disconnect() } }, { threshold: seuil })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, seuil])
  return vu
}
