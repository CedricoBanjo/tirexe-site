'use client'
// Piste « Trame » : le logo Tirexe en points parfaitement alignés, comme les cellules d'une feuille.
// Autour, une trame de points gris très pâles. Les points du logo apparaissent en vague de gauche à droite ;
// une lumière lente les parcourt ; la souris agit comme une loupe : les points grossissent et la trame
// s'allume en vert sur son passage. Décoratif (aria-hidden). Canvas 2D, sans carte graphique.
import { useEffect, useRef } from 'react'

const TEINTES = { vert: '#92D050', fonce: '#5E9E2A', or: '#FFC000', trame: '#D9DFD3', allume: '#B9DE8E' }

export default function LogoPoints() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const img = new Image()
    img.src = '/logo-sable.svg'
    let W = 0, H = 0, dpr = 1, pas = 8, points = [], trame = null, anim = 0, debut = 0, visible = false, pret = false
    let souris = null, loupe = { x: -999, y: -999, f: 0 }

    function preparer() {
      W = canvas.clientWidth; H = canvas.clientHeight
      if (!W || !H || !img.naturalWidth) return
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
      pas = W < 640 ? 6 : 8
      const ratio = img.naturalHeight / img.naturalWidth
      const l = Math.min(W * 0.84, (H * 0.74) / ratio), h = l * ratio
      const ox = (W - l) / 2, oy = (H - h) / 2
      const o = document.createElement('canvas')
      o.width = W * 2; o.height = H * 2
      const c = o.getContext('2d', { willReadFrequently: true })
      c.drawImage(img, ox * 2, oy * 2, l * 2, h * 2)
      const d = c.getImageData(0, 0, o.width, o.height).data
      points = []
      // la trame, dessinée une fois pour toutes
      trame = document.createElement('canvas')
      trame.width = canvas.width; trame.height = canvas.height
      const t = trame.getContext('2d')
      t.scale(dpr, dpr); t.fillStyle = TEINTES.trame; t.beginPath()
      const x0 = (W % pas) / 2 + pas / 2, y0 = (H % pas) / 2 + pas / 2
      for (let y = y0; y < H; y += pas) {
        for (let x = x0; x < W; x += pas) {
          // part du logo dans la cellule (4 × 4 échantillons) et sa couleur dominante
          let n = 0, ro = 0, ve = 0, fo = 0
          for (let sy = 0; sy < 4; sy++) for (let sx = 0; sx < 4; sx++) {
            const px = Math.round((x - pas / 2 + (sx + 0.5) * pas / 4) * 2), py = Math.round((y - pas / 2 + (sy + 0.5) * pas / 4) * 2)
            const k = (py * o.width + px) * 4
            if (d[k + 3] < 128) continue
            n++
            if (d[k] > 200 && d[k + 2] < 80) ro++; else if (d[k] < 100) fo++; else ve++
          }
          if (n >= 3) {
            const teinte = ro >= ve && ro >= fo ? 'or' : fo > ve ? 'fonce' : 'vert'
            points.push({ x, y, part: n / 16, teinte, retard: ((x - ox) / l) * 900 + Math.random() * 260, g: Math.random() })
          } else {
            t.moveTo(x + 0.9, y); t.arc(x, y, 0.9, 0, Math.PI * 2)
          }
        }
      }
      t.fill()
      pret = true
      debut = performance.now()
      relancer()
      if (reduit) dessiner(debut + 1e5)
    }

    const sortie = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2) }

    function dessiner(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      ctx.drawImage(trame, 0, 0, W, H)
      loupe.f += ((souris ? 1 : 0) - loupe.f) * 0.08
      if (souris) { loupe.x += (souris.x - loupe.x) * 0.25; loupe.y += (souris.y - loupe.y) * 0.25 }
      const R = W < 640 ? 70 : 110, rmax = pas * 0.42
      // la trame s'allume autour de la loupe
      if (loupe.f > 0.01) {
        ctx.fillStyle = TEINTES.allume; ctx.beginPath()
        const x0 = (W % pas) / 2 + pas / 2, y0 = (H % pas) / 2 + pas / 2
        const xa = Math.max(x0, x0 + Math.floor((loupe.x - R - x0) / pas) * pas), ya = Math.max(y0, y0 + Math.floor((loupe.y - R - y0) / pas) * pas)
        for (let y = ya; y < Math.min(H, loupe.y + R); y += pas) for (let x = xa; x < Math.min(W, loupe.x + R); x += pas) {
          const dd = Math.hypot(x - loupe.x, y - loupe.y)
          if (dd > R) continue
          const k = Math.pow(1 - dd / R, 1.6) * loupe.f
          const r = 0.9 + k * pas * 0.28
          ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2)
        }
        ctx.fill()
      }
      const lots = { vert: new Path2D(), fonce: new Path2D(), or: new Path2D() }
      const age = t - debut
      for (const p of points) {
        const a = reduit ? 1 : Math.max(0, Math.min(1, (age - p.retard) / 700))
        if (a <= 0) continue
        let r = rmax * (0.55 + 0.45 * p.part) * sortie(a)
        if (!reduit) r *= 1 + 0.1 * Math.sin(t * 0.0016 - p.x * 0.012 + p.y * 0.006)
        if (loupe.f > 0.01) {
          const dd = Math.hypot(p.x - loupe.x, p.y - loupe.y)
          if (dd < R) r *= 1 + 0.55 * Math.pow(1 - dd / R, 1.6) * loupe.f
        }
        lots[p.teinte].moveTo(p.x + r, p.y); lots[p.teinte].arc(p.x, p.y, Math.max(0, r), 0, Math.PI * 2)
      }
      for (const k of ['vert', 'fonce', 'or']) { ctx.fillStyle = TEINTES[k]; ctx.fill(lots[k]) }
    }

    function image(t) { anim = requestAnimationFrame(image); dessiner(t) }
    function relancer() {
      const doit = pret && visible && !reduit && !document.hidden
      if (doit && !anim) anim = requestAnimationFrame(image)
      else if (!doit && anim) { cancelAnimationFrame(anim); anim = 0 }
    }
    const io = new IntersectionObserver(([e]) => {
      const avant = visible
      visible = e.isIntersecting
      if (visible && !avant && pret && performance.now() - debut > 4000 && e.intersectionRatio > 0.3) { /* déjà formé */ }
      relancer()
    }, { threshold: [0, 0.3] })
    const lancer = () => { preparer(); io.observe(canvas) }
    if (img.complete) lancer(); else img.onload = lancer
    const ro = new ResizeObserver(() => { if (pret) { const d0 = debut; preparer(); debut = d0 - 1e5 } })
    ro.observe(canvas)
    const zone = canvas.closest('section') || canvas
    const bouge = e => { const b = canvas.getBoundingClientRect(); souris = { x: e.clientX - b.left, y: e.clientY - b.top }; if (loupe.f < 0.02) { loupe.x = souris.x; loupe.y = souris.y } }
    const quitte = () => { souris = null }
    zone.addEventListener('pointermove', bouge, { passive: true })
    zone.addEventListener('pointerleave', quitte)
    document.addEventListener('visibilitychange', relancer)
    return () => {
      cancelAnimationFrame(anim); io.disconnect(); ro.disconnect()
      zone.removeEventListener('pointermove', bouge); zone.removeEventListener('pointerleave', quitte)
      document.removeEventListener('visibilitychange', relancer)
    }
  }, [])
  return <canvas ref={ref} className="logo-points" aria-hidden="true" />
}
