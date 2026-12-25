'use client'
// Sur téléphone, un long exemple de code s'affiche replié, avec un bouton pour le voir en entier
// (sur ordinateur, il est toujours entier : voir .code-repli dans app/styles/accueil-suite.css et ecrans.css).
import { useState } from 'react'

export default function CodeRepliable({ children, etiquette }) {
  const [entier, setEntier] = useState(false)
  return (
    <div className={`code-repli${entier ? ' est-entier' : ''}`}>
      <pre className="fenetre-code-pre" tabIndex={0} aria-label={etiquette}><code>{children}</code></pre>
      <button type="button" className="code-repli-bouton" aria-expanded={entier} onClick={() => setEntier(v => !v)}>
        {entier ? 'Replier le code' : 'Voir tout le code'}
      </button>
    </div>
  )
}
