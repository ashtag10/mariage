import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Titre } from './Ornements'

const COULEURS = [
  { hex: '#ECEEF8', nom: 'Blanc lavande' },
  { hex: '#CBE6F2', nom: 'Bleu ciel' },
  { hex: '#6F8CC8', nom: 'Bleu hortensia' },
  { hex: '#203F8E', nom: 'Bleu de cobalt' },
]

const TENUES = [
  {
    cle: 'dot',
    onglet: 'La dote',
    quand: 'Jeudi 7 janvier',
    lignes: [
      'Une tenue traditionnelle : ndop, pagne ou tissu africain.',
      'Le ndop indigo et blanc est déjà dans le thème.',
      'Sinon, une touche de bleu suffit : un foulard, une ceinture, un bijou.',
    ],
  },
  {
    cle: 'mairie',
    onglet: 'La mairie',
    quand: 'Samedi 9 janvier, en journée',
    lignes: [
      'Mesdames : une robe fluide ou un ensemble clair, bleu ciel ou blanc lavande.',
      'Messieurs : un costume clair ou bleu, avec une chemise blanche ou bleu pâle.',
      'Des matières légères : lin, coton, mousseline.',
    ],
  },
  {
    cle: 'reception',
    onglet: 'La réception',
    quand: 'Samedi 9 janvier, à partir de 20h',
    lignes: [
      'Mesdames : une robe longue bleu hortensia, bleu ciel ou lavande. Les imprimés fleuris sont les bienvenus.',
      'Messieurs : un costume bleu nuit ou gris perle, une cravate ou un nœud bleu ciel.',
      'Une fleur bleue à la boutonnière ou dans les cheveux fera plaisir aux mariés.',
    ],
  },
]

function Goutte({ hex, nom, i }: { hex: string; nom: string; i: number }) {
  const [eclat, setEclat] = useState(0)
  return (
    <motion.button
      type="button"
      onClick={() => setEclat((e) => e + 1)}
      className="flex w-[72px] flex-col items-center text-xs leading-tight text-brume"
      initial={{ y: -140, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ type: 'spring', stiffness: 180, damping: 11, delay: i * 0.15 }}
      aria-label={nom}
    >
      <motion.svg
        key={eclat}
        viewBox="0 0 46 56"
        className="mb-2 h-14 w-12"
        animate={eclat ? { scaleY: [1, 0.7, 1.15, 0.95, 1], scaleX: [1, 1.25, 0.9, 1.05, 1] } : {}}
        transition={{ duration: 0.6 }}
        style={{ originY: 1 }}
      >
        <path d="M23 3C17 15 6 25 6 36a17 17 0 0 0 34 0C40 25 29 15 23 3Z" fill={hex} stroke="#203F8E" strokeWidth="1" />
        <path d="M14 34c0-4 2-8 5-11" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2" strokeLinecap="round" />
      </motion.svg>
      {nom}
    </motion.button>
  )
}

export function DressCode() {
  const [actif, setActif] = useState(TENUES[0].cle)
  const tenue = TENUES.find((t) => t.cle === actif)!

  return (
    <section id="dress-code" className="bg-white px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-xl">
        <Titre sous="Hortensias, porcelaine bleue et blanche : venez habillés aux couleurs de notre jardin.">Jardin d'Azur</Titre>

        <div className="mb-14 flex flex-wrap justify-center gap-3">
          {COULEURS.map((c, i) => <Goutte key={c.hex} {...c} i={i} />)}
        </div>

        <div className="relative flex justify-between border-b border-cobalt/20" role="tablist">
          {TENUES.map((t) => (
            <button
              key={t.cle}
              role="tab"
              aria-selected={actif === t.cle}
              onClick={() => setActif(t.cle)}
              className={`relative flex-1 pb-3 text-[0.98rem] transition-colors ${actif === t.cle ? 'font-semibold text-cobalt' : 'text-brume'}`}
            >
              {t.onglet}
              {actif === t.cle && (
                <motion.span layoutId="soulignement" className="absolute inset-x-3 -bottom-px h-[3px] rounded-full bg-cobalt" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
              )}
            </button>
          ))}
        </div>

        <div className="relative min-h-[15rem] pt-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={tenue.cle}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.35 }}
            >
              <p className="text-sm text-brume">{tenue.quand}</p>
              <ul className="mt-3 space-y-3">
                {tenue.lignes.map((l, k) => (
                  <motion.li
                    key={l}
                    className="flex gap-3"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + k * 0.1 }}
                  >
                    <svg viewBox="-10 -10 20 20" className="mt-1.5 h-3.5 w-3.5 flex-none" aria-hidden="true">
                      <path d="M0 0C-2.5-2-2.6-6.4 0-8.6 2.6-6.4 2.5-2 0 0ZM0 0C2-2.5 6.4-2.6 8.6 0 6.4 2.6 2 2.5 0 0ZM0 0C2.5 2 2.6 6.4 0 8.6-2.6 6.4-2.5 2 0 0ZM0 0C-2 2.5-6.4 2.6-8.6 0-6.4-2.6-2-2.5 0 0Z" fill="#6F8CC8" />
                    </svg>
                    <span>{l}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="mt-4 text-sm text-brume">Merci d'éviter le blanc de la tête aux pieds, réservé à la mariée, et les couleurs vives.</p>
      </div>
    </section>
  )
}
