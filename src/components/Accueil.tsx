import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { CONFIG } from '../config'
import { Hortensia, Petales } from './Ornements'

function Lettres({ texte, delai }: { texte: string; delai: number }) {
  return (
    <span className="inline-block" aria-label={texte}>
      {texte.split('').map((c, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="inline-block"
          initial={{ y: '0.5em', opacity: 0, filter: 'blur(8px)' }}
          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
          transition={{ duration: 0.9, delay: delai + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
        >
          {c}
        </motion.span>
      ))}
    </span>
  )
}

/* Un chiffre qui bascule quand il change */
function Chiffre({ v }: { v: string }) {
  return (
    <span className="relative inline-block h-[1.1em] w-[0.62em] overflow-hidden align-bottom">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={v}
          className="absolute inset-0 text-center"
          initial={{ y: '-100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        >
          {v}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function CompteARebours() {
  const cible = new Date(CONFIG.JOUR_J).getTime()
  const [maint, setMaint] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setMaint(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  let d = Math.max(0, cible - maint) / 1000
  const j = Math.floor(d / 86400); d -= j * 86400
  const h = Math.floor(d / 3600); d -= h * 3600
  const m = Math.floor(d / 60)
  const s = Math.floor(d - m * 60)
  const blocs: [number, string, number][] = [[j, j > 1 ? 'jours' : 'jour', 2], [h, 'heures', 2], [m, 'minutes', 2], [s, 'secondes', 2]]
  return (
    <div className="flex items-start justify-center gap-5 sm:gap-8" aria-label={`Encore ${j} jours`}>
      {blocs.map(([val, lib, n], i) => (
        <div key={lib} className="flex items-start gap-5 sm:gap-8">
          {i > 0 && <span className="pt-2 font-display text-2xl text-hortensia">·</span>}
          <div className="text-center">
            <div className="font-display text-4xl leading-none text-cobalt sm:text-5xl">
              {String(val).padStart(n, '0').split('').map((c, k) => <Chiffre key={k} v={c} />)}
            </div>
            <div className="mt-2 text-xs text-brume">{lib}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function Accueil({ pret }: { pret: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const yFleurs = useTransform(scrollYProgress, [0, 1], [0, -120])
  const yNoms = useTransform(scrollYProgress, [0, 1], [0, 80])
  const fondu = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  if (!pret) return <section className="min-h-dvh" />

  return (
    <section ref={ref} className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-5 pb-16 pt-10 text-center">
      <Petales />
      <motion.div style={{ y: yFleurs }} className="w-[min(78vw,340px)]">
        <Hortensia graine={4} className="-mb-2 w-full" />
      </motion.div>

      <motion.div style={{ y: yNoms, opacity: fondu }}>
        <h1 className="font-display text-[clamp(4.2rem,21vw,8rem)] leading-[0.95] tracking-tight text-cobalt">
          <Lettres texte={CONFIG.maries.elle} delai={0.4} />
          <motion.span
            className="block py-1 font-sans text-[0.22em] font-light tracking-[0.2em] text-hortensia"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 1, duration: 0.7 }}
          >
            ET
          </motion.span>
          <Lettres texte={CONFIG.maries.lui} delai={1.2} />
        </h1>

        <motion.p
          className="mx-auto mt-7 max-w-[22em] text-lg"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.9, duration: 0.8 }}
        >
          se marient le jeudi 7 et le samedi 9 janvier 2027, à Bangangté et à Bafoussam.
        </motion.p>

        <motion.div className="mt-9" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.3, duration: 0.8 }}>
          <CompteARebours />
        </motion.div>

        <motion.a
          href="#rsvp"
          className="mt-10 inline-block rounded-full bg-cobalt px-8 py-4 font-medium text-white"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          transition={{ delay: 2.6, type: 'spring', stiffness: 260, damping: 16 }}
        >
          Confirmer ma présence
        </motion.a>
      </motion.div>

      <motion.div
        className="absolute bottom-5 left-1/2 -translate-x-1/2 text-hortensia"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, delay: 3 }}
        aria-hidden="true"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M6 9l6 6 6-6" /></svg>
      </motion.div>
    </section>
  )
}
