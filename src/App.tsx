import { motion, useScroll, useSpring } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { Accueil } from './components/Accueil'
import { DressCode } from './components/DressCode'
import { Enveloppe } from './components/Enveloppe'
import { FairePart } from './components/FairePart'
import { Cadeaux, Galerie, Hebergement, Pied, Snapchat } from './components/Infos'
import { Frise } from './components/Ornements'
import { Programme } from './components/Programme'
import { Rsvp } from './components/Rsvp'

export default function App() {
  const [ouvert, setOuvert] = useState(false)
  const fin = useCallback(() => setOuvert(true), [])
  const { scrollYProgress } = useScroll()
  const progression = useSpring(scrollYProgress, { stiffness: 140, damping: 30 })

  // Pas de défilement tant que l'enveloppe est à l'écran
  useEffect(() => {
    document.body.style.overflow = ouvert ? '' : 'hidden'
  }, [ouvert])

  return (
    <>
      <Enveloppe onFini={fin} />
      <motion.div style={{ scaleX: progression }} className="fixed inset-x-0 top-0 z-40 h-[3px] origin-left bg-cobalt" aria-hidden="true" />
      <main>
        <Accueil pret={ouvert} />
        <Frise />
        <FairePart />
        <Frise />
        <Programme />
        <Frise />
        <DressCode />
        <Frise />
        <Hebergement />
        <Frise />
        <Snapchat />
        <Frise />
        <Galerie />
        <Cadeaux />
        <Frise />
        <Rsvp />
      </main>
      <Pied />
    </>
  )
}
