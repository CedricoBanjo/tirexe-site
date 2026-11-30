'use client'
// L'étape de la méthode dont le texte traverse le milieu de l'écran devient l'étape active :
// on renvoie son numéro (0, 1 ou 2) et on marque le texte (.est-active), comme le faisait le sable.
import { useEffect, useState } from 'react'

export function useEtape(ref) {
  const [etape, setEtape] = useState(0)
  useEffect(() => {
    const section = ref.current?.closest('.methode')
    const etapes = section ? [...section.querySelectorAll('[data-etape]')] : []
    const io = new IntersectionObserver(entrees => {
      for (const e of entrees) {
        if (!e.isIntersecting) continue
        const k = Number(e.target.dataset.etape)
        etapes.forEach((x, j) => x.classList.toggle('est-active', j === k))
        setEtape(k)
      }
    }, { rootMargin: '-46% 0px -46% 0px' })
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
