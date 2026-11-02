import { motion, useInView } from 'motion/react'
import { useRef } from 'react'
import { CONFIG } from '../config'
import { Apparait } from './Ornements'

const JOURS_SEMAINE = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim']
const DECALAGE = 4 // le 1er janvier 2027 est un vendredi

function Calendrier() {
  const ref = useRef<HTMLDivElement>(null)
  const vu = useInView(ref, { once: true, margin: '-20% 0px' })
  const fetes: Record<number, string> = { 7: 'La dot', 9: 'Mairie et réception' }

  return (
    <div ref={ref} className="mx-auto mt-14 max-w-[340px]">
      <p className="mb-4 font-display text-2xl text-cobalt">Janvier 2027</p>
      <div className="grid grid-cols-7 gap-y-1">
        {JOURS_SEMAINE.map((j) => (
          <span key={j} className="text-xs text-brume">{j}</span>
        ))}
        {Array.from({ length: DECALAGE }, (_, i) => <span key={`v${i}`} />)}
        {Array.from({ length: 31 }, (_, i) => {
          const d = i + 1
          const fete = fetes[d]
          return (
            <motion.span
              key={d}
              className={`relative grid h-11 place-items-center text-[1.05rem] ${fete ? 'font-semibold text-cobalt' : 'text-encre/70'}`}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={vu ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: i * 0.025, type: 'spring', stiffness: 400, damping: 20 }}
            >
              {d}
              {fete && (
                <svg viewBox="0 0 48 48" className="absolute -inset-0.5" aria-hidden="true">
                  <motion.path
                    d="M25 5c11 0 19 8 18 19s-9 19-20 19S5 35 5 24 14 4 27 6"
                    fill="none"
                    stroke="#203F8E"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={vu ? { pathLength: 1 } : {}}
                    transition={{ delay: 1 + (d === 9 ? 0.5 : 0), duration: 0.7, ease: 'easeInOut' }}
                  />
                </svg>
              )}
            </motion.span>
          )
        })}
      </div>
      <motion.p
        className="mt-5 text-sm text-brume"
        initial={{ opacity: 0 }}
        animate={vu ? { opacity: 1 } : {}}
        transition={{ delay: 2 }}
      >
        La dote le 7 à Bangangté, la mairie et la réception le 9 à Bafoussam.
      </motion.p>
    </div>
  )
}

export function FairePart() {
  return (
    <section id="faire-part" className="bg-white px-5 py-20 text-center sm:py-28">
      <div className="mx-auto max-w-xl">
        <Apparait>
          <p className="text-lg">Les familles</p>
          <p className="my-2 font-display text-[clamp(2rem,9vw,2.8rem)] tracking-wide text-cobalt">
            {CONFIG.familles.join(' & ')}
          </p>
          <p className="mx-auto max-w-[24em] text-lg">
            ont l'immense plaisir et l'honneur de vous inviter au mariage de leurs enfants
          </p>
        </Apparait>
        <Apparait delai={0.3}>
          <p className="mt-6 font-display text-[clamp(2.8rem,13vw,4rem)] leading-tight text-cobalt">
            {CONFIG.maries.elle} &amp; {CONFIG.maries.lui}
          </p>
        </Apparait>
        <Calendrier />
      </div>
    </section>
  )
}
