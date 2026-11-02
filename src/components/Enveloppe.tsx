import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { CONFIG } from '../config'

type Phase = 'arrivee' | 'cachet' | 'casse' | 'rabat' | 'lettre' | 'zoom' | 'fini'

// Chronologie de l'ouverture (ms depuis le chargement)
const ETAPES: [Phase, number][] = [
  ['cachet', 1000],
  ['casse', 1700],
  ['rabat', 1950],
  ['lettre', 2800],
  ['zoom', 4300],
  ['fini', 5200],
]

/**
 * Enveloppe d'entrée. L'invité a déjà touché l'enveloppe du PDF :
 * ici elle s'ouvre toute seule — le cachet tremble et se brise,
 * le rabat bascule, la lettre sort puis s'agrandit jusqu'à devenir le site.
 * Un toucher permet de passer directement à la fin.
 */
export function Enveloppe({ onFini }: { onFini: () => void }) {
  const [phase, setPhase] = useState<Phase>('arrivee')
  const apres = (p: Phase) => ETAPES.findIndex(([e]) => e === phase) >= ETAPES.findIndex(([e]) => e === p)

  useEffect(() => {
    const t = ETAPES.map(([p, ms]) => setTimeout(() => setPhase((cur) => (cur === 'zoom' || cur === 'fini' ? cur : p)), ms))
    return () => t.forEach(clearTimeout)
  }, [])

  useEffect(() => {
    if (phase === 'zoom') {
      const t = setTimeout(() => setPhase('fini'), 900)
      return () => clearTimeout(t)
    }
    if (phase === 'fini') onFini()
  }, [phase, onFini])

  const passer = () => phase !== 'zoom' && phase !== 'fini' && setPhase('zoom')

  return (
    <AnimatePresence>
      {phase !== 'fini' && (
        <motion.div
          key="enveloppe"
          className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center gap-10 bg-lavande px-5"
          onClick={passer}
          role="button"
          tabIndex={0}
          aria-label="Ouvrir l'invitation"
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && passer()}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="relative aspect-[3/2] w-[min(88vw,420px)]"
            style={{ perspective: 1200 }}
            initial={{ y: -60, opacity: 0, rotate: -4 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 120, damping: 14 }}
          >
            {/* dos + doublure */}
            <div className="doublure absolute inset-0 rounded-[3px] shadow-[0_30px_50px_-25px_rgba(24,35,63,.55)]" />

            {/* la lettre */}
            <motion.div
              className="absolute inset-x-[8%] top-[9%] z-[2] flex h-[84%] flex-col items-center bg-white pt-[7%] text-center shadow-[0_-2px_8px_rgba(24,35,63,.12)]"
              animate={
                phase === 'zoom'
                  ? { y: '-30%', scale: 4, opacity: 0 }
                  : apres('lettre')
                    ? { y: '-52%' }
                    : { y: 0 }
              }
              transition={phase === 'zoom' ? { duration: 0.9, ease: [0.7, 0, 0.84, 0] } : { type: 'spring', stiffness: 70, damping: 15 }}
            >
              <span className="font-display text-[clamp(1.7rem,7.5vw,2.4rem)] leading-none text-cobalt">
                {CONFIG.maries.elle} &amp; {CONFIG.maries.lui}
              </span>
              <span className="mt-2 text-sm text-brume">vous invitent à leur mariage</span>
              <span className="mt-1 text-sm font-semibold tracking-wide text-cobalt">7 &amp; 9 janvier 2027</span>
            </motion.div>

            {/* poche avant */}
            <div
              className="absolute inset-0 z-[3] rounded-[3px] bg-white"
              style={{ clipPath: 'polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%)' }}
            >
              <div className="absolute inset-[10px] rounded-[2px] border border-cobalt/25" style={{ clipPath: "inherit" }} />
            </div>

            {/* rabat */}
            <motion.div
              className="absolute inset-x-0 top-0 h-[58%] origin-top"
              style={{ transformStyle: 'preserve-3d' }}
              initial={{ rotateX: 0, zIndex: 4 }}
              animate={apres('rabat') ? { rotateX: 180, zIndex: 1 } : { rotateX: 0, zIndex: 4 }}
              transition={{ rotateX: { duration: 0.85, ease: [0.45, 0, 0.2, 1] }, zIndex: { delay: 0.42, duration: 0 } }}
            >
              {/* face extérieure */}
              <div
                className="absolute inset-0 bg-white"
                style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)', backfaceVisibility: 'hidden' }}
              >
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-ciel/50" />
              </div>
              {/* face intérieure : la doublure, visible une fois le rabat ouvert */}
              <div
                className="doublure absolute inset-0"
                style={{ clipPath: 'polygon(0 100%, 100% 100%, 50% 0)', transform: 'rotateX(180deg)', backfaceVisibility: 'hidden' }}
              />
            </motion.div>

            {/* cachet : tremble, puis se brise en deux */}
            {(['g', 'd'] as const).map((cote) => (
              <motion.svg
                key={cote}
                viewBox="0 0 100 100"
                className="absolute left-1/2 top-[54%] z-[5] w-[23%] -translate-x-1/2 -translate-y-1/2"
                style={{ clipPath: cote === 'g' ? 'polygon(0 0,52% 0,46% 30%,54% 55%,47% 100%,0 100%)' : 'polygon(52% 0,100% 0,100% 100%,47% 100%,54% 55%,46% 30%)' }}
                animate={
                  apres('casse')
                    ? { x: cote === 'g' ? -70 : 70, y: 90, rotate: cote === 'g' ? -50 : 50, opacity: 0 }
                    : phase === 'cachet'
                      ? { rotate: [0, -7, 7, -5, 5, 0], scale: [1, 1.08, 1] }
                      : {}
                }
                transition={apres('casse') ? { duration: 0.7, ease: 'easeIn' } : { duration: 0.6 }}
                aria-hidden="true"
              >
                <circle cx="50" cy="50" r="47" fill="#203F8E" />
                <circle cx="50" cy="50" r="40" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1" />
                <circle cx="50" cy="50" r="35.5" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1" strokeDasharray="1.6 3.4" />
                <text x="50" y="60" textAnchor="middle" fontFamily="Bodoni Moda, Georgia, serif" fontSize="28" fill="#fff">
                  C&amp;B
                </text>
              </motion.svg>
            ))}
          </motion.div>

          <motion.p
            className="text-sm text-brume"
            animate={{ opacity: apres('lettre') ? 0 : [0.4, 1, 0.4] }}
            transition={apres('lettre') ? { duration: 0.3 } : { duration: 1.8, repeat: Infinity }}
          >
            Votre invitation s'ouvre…
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
