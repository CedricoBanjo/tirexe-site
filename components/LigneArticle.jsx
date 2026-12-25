// Un article sur une ligne, dans la liste d'un thème (page du blog)
import Link from 'next/link'
import Fleche from './Fleche'
import { tempsDeLecture } from '../lib/maillage'
import { typo } from '../lib/typo'

export default function LigneArticle({ article }) {
  return (
    <Link href={`/blog/${article.slug}`} className="ligne-article" prefetch={false}>
      <h3 className="ligne-titre">{typo(article.title)}</h3>
      <span className="ligne-desc">{typo(article.description || '')}</span>
      <span className="ligne-duree">{tempsDeLecture(article.body)} min <Fleche /></span>
    </Link>
  )
}
