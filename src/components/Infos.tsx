import { motion } from 'motion/react'
import { CONFIG } from '../config'
import { Apparait, Frise, Titre } from './Ornements'
import { siSnapchat } from 'simple-icons'

const fmtTel = (t: string) => t.replace(/^(\d)(\d{2})(\d{2})(\d{2})(\d{2})$/, '$1 $2 $3 $4 $5')

export function Hebergement() {
  const villes = [...new Set(CONFIG.hebergements.map((h) => h.ville))]
  return (
    <section id="hebergement" className="px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-xl">
        <Titre sous="Quelques adresses proches des lieux du mariage, pour ceux qui feront le voyage.">Où dormir</Titre>
        {villes.map((v, vi) => (
          <div key={v} className={vi ? 'mt-10' : ''}>
            <Apparait><h3 className="mb-2 font-display text-2xl text-cobalt">À {v}</h3></Apparait>
            {CONFIG.hebergements.filter((h) => h.ville === v).map((h, i) => {
              const d = h.tel.replace(/\D/g, '')
              return (
                <motion.div
                  key={h.nom}
                  className="flex items-baseline gap-2 py-2.5"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true, margin: '-10% 0px' }}
                  transition={{ delay: i * 0.12 }}
                >
                  <span className="flex-none">{h.nom}</span>
                  <motion.span
                    className="points min-w-4 flex-1 origin-left"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + i * 0.12, duration: 0.6 }}
                  />
                  <span className="flex-none text-right">
                    <a href={`tel:+237${d}`} className="font-medium text-cobalt tabular-nums">{fmtTel(d)}</a>
                    {d.startsWith('6') && (
                      <a href={`https://wa.me/237${d}`} target="_blank" rel="noopener" className="block text-xs text-hortensia underline underline-offset-2">
                        WhatsApp
                      </a>
                    )}
                  </span>
                </motion.div>
              )
            })}
          </div>
        ))}
      </div>
    </section>
  )
}

/* Filtre Snapchat : le fantôme en grand, aux couleurs du thème.
   Le lien du filtre se met dans CONFIG.snapchat.lien (config.ts). */
export function Snapchat() {
  const { lien } = CONFIG.snapchat
  const fantome = (
    <motion.div
      className="mx-auto w-fit"
      initial={{ scale: 0, rotate: -15 }}
      whileInView={{ scale: 1, rotate: 0 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 200, damping: 12 }}
    >
      <motion.svg
        viewBox="0 0 24 24"
        className="h-40 w-40 drop-shadow-[0_14px_18px_rgba(32,63,142,.25)] sm:h-48 sm:w-48"
        role="img"
        aria-label="Snapchat"
        animate={{ y: [0, -12, 0], rotate: [0, -4, 4, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.9 }}
      >
        <path d={siSnapchat.path} fill="#203F8E" />
      </motion.svg>
    </motion.div>
  )
  return (
    <section id="snapchat" className="bg-lavande px-5 py-24 text-center">
      {lien ? (
        <a href={lien} target="_blank" rel="noopener" aria-label="Ouvrir notre filtre Snapchat">{fantome}</a>
      ) : fantome}
      <p className="mt-8 text-brume">
        {lien ? 'Touchez le fantôme pour essayer notre filtre.' : 'Notre filtre arrive bientôt.'}
      </p>
    </section>
  )
}

export function Cadeaux() {
  return (
    <section id="cadeaux" className="bg-white px-5 py-20 text-center sm:py-28">
      <div className="mx-auto max-w-xl">
        <Titre>Les cadeaux</Titre>
        <Apparait>
          <p className="mx-auto max-w-[30em] text-lg">
            Votre présence est le plus beau des cadeaux. Si vous souhaitez malgré tout nous offrir quelque chose, laissez parler votre
            cœur : tout présent sera reçu avec reconnaissance.
          </p>
        </Apparait>
      </div>
    </section>
  )
}

export function Galerie() {
  if (!CONFIG.photos.length) return null
  return (
    <section id="galerie" className="px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-xl">
        <Titre>Nous deux</Titre>
        <div className="grid grid-cols-2 gap-2">
          {CONFIG.photos.map((p, i) => (
            <motion.img
              key={p}
              src={p}
              alt={`${CONFIG.maries.elle} et ${CONFIG.maries.lui}, photo ${i + 1}`}
              loading="lazy"
              className={`w-full object-cover ${i % 3 === 0 ? 'col-span-2 aspect-[4/3]' : 'aspect-[3/4]'}`}
              initial={{ opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export function Pied() {
  return (
    <footer className="bg-cobalt px-5 pb-16 pt-8 text-center text-white/85">
      <Frise blanche />
      <p className="mx-auto max-w-[24em]">Nous serons heureux de vous recevoir pour célébrer notre union.</p>
      <p className="mt-6 text-sm text-white/70">Avec amour,</p>
      <p className="mt-1 font-display text-4xl text-white">{CONFIG.maries.elle} &amp; {CONFIG.maries.lui}</p>
    </footer>
  )
}
