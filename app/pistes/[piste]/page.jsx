// Pages d'essai (temporaires, non référencées) : le haut de l'accueil et la méthode avec chacune des pistes
// qui remplacent le sable. /pistes/trait, /pistes/trame, /pistes/apercu. À retirer une fois la piste choisie.
import '../pistes.css'
import { notFound } from 'next/navigation'
import Nav from '../../../components/Nav'
import Hero from '../../../components/Hero'
import Bandeau from '../../../components/Bandeau'
import Methode from '../../../components/Methode'
import Footer from '../../../components/Footer'
import LogoTrait from '../../../components/pistes/LogoTrait'
import MethodeTrait from '../../../components/pistes/MethodeTrait'
import LogoPoints from '../../../components/pistes/LogoPoints'
import MethodePoints from '../../../components/pistes/MethodePoints'
import ApercuOutil from '../../../components/pistes/ApercuOutil'
import MethodeApercu from '../../../components/pistes/MethodeApercu'

const PISTES = {
  trait: { haut: <LogoTrait />, methode: <MethodeTrait /> },
  trame: { haut: <LogoPoints />, methode: <MethodePoints /> },
  apercu: { haut: <ApercuOutil />, methode: <MethodeApercu /> },
}

export const dynamicParams = false
export function generateStaticParams() { return Object.keys(PISTES).map(piste => ({ piste })) }
export const metadata = { title: 'Pistes (essai)', robots: { index: false, follow: false } }

export default async function Piste({ params }) {
  const { piste } = await params
  const p = PISTES[piste]
  if (!p) notFound()
  return (
    <>
      <Nav />
      <main id="contenu" className={`accueil piste-${piste}`}>
        <Hero scene={p.haut} classeScene={`scene-${piste}`} />
        <Bandeau />
        <Methode scene={p.methode} classeScene={`mscene-${piste}`} />
      </main>
      <Footer />
    </>
  )
}
