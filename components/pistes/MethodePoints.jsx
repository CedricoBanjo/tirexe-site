'use client'
// Piste « Trame » pour la méthode : une trame de points bien alignés (des cellules) qui s'allument
// pour former, à chaque étape, des données en vrac, puis un tableau rangé, puis la case cochée et son étoile.
// Les formes sont celles du sable (components/sable/formes.js), passées sur la trame. Le changement part
// du centre en onde. La souris agit comme une loupe. Décoratif (aria-hidden). Canvas 2D.
import { useEffect, useRef } from 'react'
import { useEtape } from '../useEtape'
import { COULEURS, hasard, vrac, grille, coche } from '../sable/formes'

const TRAME = [217, 223, 211] // gris pâle des points éteints

const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const PALETTE = COULEURS.map(rvb)

export default function MethodePoints() {
  const ref = useRef(null)
  const etape = useEtape(ref)
  const etat = useRef({ etape: 0, change: 0 })

  useEffect(() => { etat.current.etape = etape; etat.current.change = performance.now() }, [etape])

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, dpr = 1, n = 30, cellules = [], anim = 0, visible = false, souris = null
    const loupe = { x: 0, y: 0, f: 0 }

    // pour chaque forme : quelles cellules sont allumées, à quelle intensité, de quelle couleur
    function rasteriser(f, N, cote) {
      const compte = new Float32Array(n * n), coul = Array.from({ length: n * n }, () => new Uint16Array(PALETTE.length))
      for (let k = 0; k < N; k++) {
        const i = Math.floor((f.x[k] / cote + 0.5) * n), j = Math.floor((f.y[k] / cote + 0.5) * n)
        if (i < 0 || j < 0 || i >= n || j >= n) continue
        compte[j * n + i]++; coul[j * n + i][f.c[k]]++
      }
      const moyenne = N / (n * n)
      return [...compte].map((c, k) => {
        const tab = coul[k]; let m = 0
        for (let q = 1; q < tab.length; q++) if (tab[q] > tab[m]) m = q
        return { a: c > moyenne * 1.6 ? Math.min(1, 0.55 + c / (moyenne * 8)) : 0, c: m }
      })
    }

    function preparer() {
      W = canvas.clientWidth; H = canvas.clientHeight
      if (!W || !H) return
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
      n = W < 500 ? 24 : 30
      const N = 14000, cote = 1.04
      const formes = [vrac(N, hasard(7)), grille(N, hasard(11)), coche(N, hasard(13))].map(f => rasteriser(f, N, cote))
      cellules = []
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const k = j * n + i
        cellules.push({ i, j, f: formes.map(F => F[k]), r: 0, col: [...TRAME], g: Math.random() })
      }
    }

    function dessiner(t) {
      const cote = Math.min(W, H) * 0.92, pas = cote / n, x0 = (W - cote) / 2 + pas / 2, y0 = (H - cote) / 2 + pas / 2
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      loupe.f += ((souris ? 1 : 0) - loupe.f) * 0.08
      if (souris) { loupe.x += (souris.x - loupe.x) * 0.25; loupe.y += (souris.y - loupe.y) * 0.25 }
      const { etape: e, change } = etat.current
      const R = cote * 0.22
      for (const c of cellules) {
        const x = x0 + c.i * pas, y = y0 + c.j * pas
        // l'onde part du centre : chaque cellule change à son tour
        const dist = Math.hypot(c.i - n / 2, c.j - n / 2) / (n * 0.7)
        const pret = reduit || t - change > dist * 700 + c.g * 160
        const cible = c.f[e]
        const allume = pret ? cible.a : null
        if (allume !== null) {
          const rc = allume > 0 ? pas * (0.2 + 0.22 * allume) : pas * 0.1
          const cc = allume > 0 ? PALETTE[cible.c] : TRAME
          const v = reduit ? 1 : 0.14
          c.r += (rc - c.r) * v
          for (let q = 0; q < 3; q++) c.col[q] += (cc[q] - c.col[q]) * v
        }
        let r = c.r
        if (!reduit) r *= 1 + 0.06 * Math.sin(t * 0.002 + c.g * 6.28)
        if (loupe.f > 0.01) {
          const dd = Math.hypot(x - loupe.x, y - loupe.y)
          if (dd < R) r *= 1 + 0.6 * Math.pow(1 - dd / R, 1.5) * loupe.f
        }
        ctx.fillStyle = `rgb(${c.col[0] | 0},${c.col[1] | 0},${c.col[2] | 0})`
        ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2); ctx.fill()
      }
    }

    function image(t) { anim = requestAnimationFrame(image); dessiner(t) }
    function relancer() {
      const doit = visible && !document.hidden
      if (doit && !anim) anim = requestAnimationFrame(image)
      else if (!doit && anim) { cancelAnimationFrame(anim); anim = 0 }
    }
    preparer()
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; relancer() }, { threshold: 0.05 })
    io.observe(canvas)
    const ro = new ResizeObserver(() => preparer())
    ro.observe(canvas)
    const bouge = e => { const b = canvas.getBoundingClientRect(); souris = { x: e.clientX - b.left, y: e.clientY - b.top }; if (loupe.f < 0.02) { loupe.x = souris.x; loupe.y = souris.y } }
    const quitte = () => { souris = null }
    canvas.addEventListener('pointermove', bouge, { passive: true })
    canvas.addEventListener('pointerleave', quitte)
    document.addEventListener('visibilitychange', relancer)
    return () => {
      cancelAnimationFrame(anim); io.disconnect(); ro.disconnect()
      canvas.removeEventListener('pointermove', bouge); canvas.removeEventListener('pointerleave', quitte)
      document.removeEventListener('visibilitychange', relancer)
    }
  }, [])

  return <canvas ref={ref} className="methode-points" aria-hidden="true" />
}
