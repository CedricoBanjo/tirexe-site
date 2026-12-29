'use client'
import { useEffect, useRef, useState } from 'react'

const TEXTES = { repos: 'Copier', fait: '✓ Copié', echec: 'Copie impossible' }

// Bouton « Copier » d'un bloc de code. Il n'annonce « Copié » que si la copie a vraiment eu lieu
// (un navigateur ancien ou une règle d'entreprise peut bloquer l'accès au presse-papiers).
export default function CopyButton({ code }) {
  const [etat, setEtat] = useState('repos')
  const minuteur = useRef(0)
  useEffect(() => () => clearTimeout(minuteur.current), [])

  const copier = async () => {
    let suite = 'fait'
    try { await navigator.clipboard.writeText(code) } catch { suite = 'echec' }
    setEtat(suite)
    clearTimeout(minuteur.current)
    minuteur.current = setTimeout(() => setEtat('repos'), 2000)
  }

  return (
    <button type="button" className={`copy-btn ${etat === 'fait' ? 'copy-btn-done' : ''}`} onClick={copier}>
      <span aria-live="polite">{TEXTES[etat]}</span>
    </button>
  )
}
