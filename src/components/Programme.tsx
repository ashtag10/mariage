import { motion, useScroll, useSpring } from 'motion/react'
import { useRef, useState } from 'react'
import { CONFIG, type Evenement } from '../config'
import { Titre } from './Ornements'

function Carte({ ev }: { ev: Evenement }) {
  const [charge, setCharge] = useState(false)
  const lien = ev.lien || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.carte)}`
  return (
    <motion.div
      className="mt-5 overflow-hidden rounded-sm border border-cobalt bg-white p-1.5"
      initial={{ clipPath: 'inset(0 100% 0 0)' }}
      whileInView={{ clipPath: 'inset(0 0% 0 0)' }}
      viewport={{ once: true, margin: '-15% 0px' }}
      transition={{ duration: 1, ease: [0.65, 0, 0.35, 1] }}
    >
      <div className="relative h-52 bg-lavande sm:h-64">
        {!charge && (
          <motion.div
            className="absolute inset-0 grid place-items-center text-sm text-brume"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          >
            Chargement de la carte…
          </motion.div>
        )}
        <iframe
          title={`Carte : ${ev.lieu}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setCharge(true)}
          className="relative h-full w-full border-0 saturate-[.4]"
          src={`https://maps.google.com/maps?q=${encodeURIComponent(ev.carte)}&z=14&output=embed`}
        />
      </div>
      <a href={lien} target="_blank" rel="noopener" className="flex items-center justify-between px-2 pb-1 pt-2.5 text-sm font-medium text-cobalt">
        Ouvrir l'itinéraire dans Google Maps
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" /></svg>
      </a>
    </motion.div>
  )
}

function Bloc({ ev, i }: { ev: Evenement; i: number }) {
  return (
    <motion.div
      className={i > 0 ? 'mt-12' : ''}
      initial={{ opacity: 0, x: 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-15% 0px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <h3 className="font-display text-3xl leading-tight text-cobalt">{ev.titre}</h3>
      <p className="mt-1">
        {ev.lieu}
        {ev.heure && <>, à partir de <strong className="font-semibold text-cobalt">{ev.heure}</strong></>}
      </p>
      {ev.famille && (
        <motion.p
          className="mt-3 inline-flex items-center gap-2 rounded-full bg-ciel/50 px-3 py-1 text-sm text-cobalt"
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, type: 'spring', stiffness: 300, damping: 15 }}
        >
          Réservée à la famille
        </motion.p>
      )}
      {ev.deroule && (
        <ul className="mt-5 space-y-3">
          {ev.deroule.map((e, k) => (
            <motion.li
              key={k}
              className="grid grid-cols-[3.6rem_1fr] items-baseline gap-3"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 + k * 0.15 }}
            >
              {e.heure ? (
                <span className="text-right font-semibold text-cobalt">{e.heure}</span>
              ) : (
                <span className="mt-[0.7em] h-px bg-cobalt/30" aria-label="heure à venir" />
              )}
              <span>{e.texte}</span>
            </motion.li>
          ))}
        </ul>
      )}
      <Carte ev={ev} />
    </motion.div>
  )
}

export function Programme() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const trait = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  return (
    <section id="programme" className="px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-xl">
        <Titre>Le programme</Titre>
        <div ref={ref} className="relative">
          {/* fil qui se dessine au défilement */}
          <div className="absolute bottom-0 left-[1.65rem] top-2 w-px bg-cobalt/15 sm:left-[2.4rem]" />
          <motion.div style={{ scaleY: trait }} className="absolute bottom-0 left-[1.65rem] top-2 w-px origin-top bg-cobalt sm:left-[2.4rem]" />

          {CONFIG.jours.map((J) => (
            <div key={J.n} className="relative grid grid-cols-[3.3rem_1fr] gap-x-5 pb-16 last:pb-0 sm:grid-cols-[4.8rem_1fr] sm:gap-x-8">
              <motion.div
                className="relative self-start bg-porcelaine pb-2 text-center"
                initial={{ scale: 0.3, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, margin: '-20% 0px' }}
                transition={{ type: 'spring', stiffness: 220, damping: 14 }}
              >
                <div className="font-display text-6xl leading-none text-cobalt sm:text-7xl">{J.n}</div>
                <div className="mt-1 text-xs text-brume">{J.jour}<br />janvier</div>
              </motion.div>
              <div>
                {J.evenements.map((ev, i) => <Bloc key={ev.titre} ev={ev} i={i} />)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
