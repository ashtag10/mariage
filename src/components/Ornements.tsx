import { motion, useInView } from 'motion/react'
import { Fragment, useMemo, useRef } from 'react'

/* Générateur pseudo-aléatoire déterministe : le même dessin à chaque visite */
export function rng(graine: number) {
  let s = (graine * 7919) % 233280
  return () => (s = (s * 9301 + 49297) % 233280) / 233280
}

/* Fleuron d'hortensia à 4 pétales, centré sur (0,0) */
export const FLEURON =
  'M0 0C-2.5-2-2.6-6.4 0-8.6 2.6-6.4 2.5-2 0 0ZM0 0C2-2.5 6.4-2.6 8.6 0 6.4 2.6 2 2.5 0 0ZM0 0C2.5 2 2.6 6.4 0 8.6-2.6 6.4-2.5 2 0 0ZM0 0C-2 2.5-6.4 2.6-8.6 0-6.4-2.6-2-2.5 0 0Z'

/**
 * Bouquet d'hortensias peint à l'encre de cobalt.
 * Les tiges se dessinent, puis les fleurons éclosent un à un.
 */
export function Hortensia({ graine = 4, className = '', delai = 0 }: { graine?: number; className?: string; delai?: number }) {
  const ref = useRef<SVGSVGElement>(null)
  const vu = useInView(ref, { once: true, margin: '-10% 0px' })

  const fleurons = useMemo(() => {
    const r = rng(graine)
    const tetes: [number, number, number][] = [[96, 74, 46], [168, 66, 40], [132, 116, 36]]
    return tetes.flatMap(([cx, cy, R], t) =>
      Array.from({ length: 30 }, (_, i) => {
        const a = r() * Math.PI * 2
        const d = Math.sqrt(r()) * R
        return {
          x: cx + Math.cos(a) * d,
          y: cy + Math.sin(a) * d * 0.86,
          rot: (r() * 90) | 0,
          sc: 0.8 + r() * 0.45,
          lavis: 0.08 + r() * 0.55,
          ordre: t * 0.25 + (d / R) * 0.6 + r() * 0.3,
          k: `${t}-${i}`,
        }
      }),
    )
  }, [graine])

  const trait = (d: number) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: vu ? { pathLength: 1, opacity: 1 } : {},
    transition: { duration: 1.1, delay: delai + d, ease: 'easeInOut' as const },
  })

  return (
    <svg ref={ref} viewBox="0 0 264 210" className={className} aria-hidden="true">
      <g fill="none" stroke="#203F8E" strokeWidth="1.3" strokeLinecap="round">
        <motion.path d="M118 150c2 20 8 38 16 54" {...trait(0)} />
        <motion.path d="M150 108c-6 30-12 60-16 96" {...trait(0.1)} />
        <motion.path d="M96 118c12 24 26 50 38 86" {...trait(0.2)} />
        <motion.path d="M134 176c-24-16-58-14-80 2 26 10 56 10 80-2Z" fill="#203F8E" fillOpacity=".12" {...trait(0.5)} />
        <motion.path d="M136 168c22-22 58-28 86-14-24 18-56 24-86 14Z" fill="#203F8E" fillOpacity=".09" {...trait(0.6)} />
        <motion.path d="M58 178c24-6 50-6 76-2M140 166c26-6 54-10 80-12" strokeWidth=".8" {...trait(0.9)} />
      </g>
      {fleurons.map((f) => (
        <g key={f.k} transform={`translate(${f.x.toFixed(1)} ${f.y.toFixed(1)}) rotate(${f.rot})`}>
          <motion.path
            d={FLEURON}
            fill="#203F8E"
            fillOpacity={f.lavis}
            stroke="#203F8E"
            strokeOpacity=".85"
            strokeWidth=".7"
            initial={{ scale: 0, opacity: 0 }}
            animate={vu ? { scale: f.sc, opacity: 1 } : {}}
            transition={{ type: 'spring', stiffness: 260, damping: 14, delay: delai + 0.7 + f.ordre }}
          />
        </g>
      ))}
    </svg>
  )
}

/* Pétales qui tombent doucement (décor du haut de page) */
export function Petales({ nombre = 14 }: { nombre?: number }) {
  const petales = useMemo(() => {
    const r = rng(11)
    return Array.from({ length: nombre }, (_, i) => ({
      i,
      x: r() * 100,
      taille: 9 + r() * 10,
      duree: 9 + r() * 8,
      delai: r() * 10,
      derive: (r() - 0.5) * 120,
      tours: (r() > 0.5 ? 1 : -1) * (180 + r() * 360),
      lavis: 0.25 + r() * 0.5,
    }))
  }, [nombre])

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {petales.map((p) => (
        <motion.svg
          key={p.i}
          viewBox="-10 -10 20 20"
          width={p.taille}
          height={p.taille}
          className="absolute -top-6"
          style={{ left: `${p.x}%` }}
          initial={{ y: -30, x: 0, rotate: 0, opacity: 0 }}
          animate={{ y: '105vh', x: [0, p.derive, p.derive * 0.4], rotate: p.tours, opacity: [0, 1, 1, 0] }}
          transition={{ duration: p.duree, delay: p.delai, repeat: Infinity, ease: 'linear' }}
        >
          <path d="M0-8.5C5.5-5 5.5 3.5 0 8.5-5.5 3.5-5.5-5 0-8.5Z" fill="#6F8CC8" fillOpacity={p.lavis} stroke="#203F8E" strokeOpacity=".45" strokeWidth=".6" />
        </motion.svg>
      ))}
    </div>
  )
}

/* Titre de section : les lettres montent une à une, puis un trait de pinceau se dessine */
export function Titre({ children, sous }: { children: string; sous?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const vu = useInView(ref, { once: true, margin: '-15% 0px' })
  return (
    <div ref={ref} className="mb-10 text-center">
      <h2 className="font-display text-[clamp(2.4rem,10vw,3.6rem)] leading-[1.05] text-cobalt" aria-label={children}>
        {children.split(' ').map((mot, m, mots) => {
          const avant = mots.slice(0, m).join(' ').length + (m ? 1 : 0)
          return (
            <Fragment key={m}>
            <span aria-hidden="true" className="inline-block whitespace-nowrap">
              {mot.split('').map((c, i) => (
                <motion.span
                  key={i}
                  className="inline-block whitespace-pre"
                  initial={{ y: '0.6em', opacity: 0, rotate: 6 }}
                  animate={vu ? { y: 0, opacity: 1, rotate: 0 } : {}}
                  transition={{ type: 'spring', stiffness: 300, damping: 20, delay: (avant + i) * 0.035 }}
                >
                  {c}
                </motion.span>
              ))}
            </span>
            {m < mots.length - 1 && ' '}
            </Fragment>
          )
        })}
      </h2>
      <svg viewBox="0 0 160 14" className="mx-auto mt-3 h-3.5 w-40" aria-hidden="true">
        <motion.path
          d="M2 9c26-7 48-7 70-2s46 6 86-4"
          fill="none"
          stroke="#6F8CC8"
          strokeWidth="1.6"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={vu ? { pathLength: 1 } : {}}
          transition={{ duration: 0.9, delay: 0.25 + children.length * 0.035, ease: 'easeInOut' }}
        />
      </svg>
      {sous && (
        <motion.p
          className="mx-auto mt-4 max-w-[28em] text-brume"
          initial={{ opacity: 0 }}
          animate={vu ? { opacity: 1 } : {}}
          transition={{ delay: 0.6, duration: 0.8 }}
        >
          {sous}
        </motion.p>
      )}
    </div>
  )
}

/* Apparition simple au défilement */
export function Apparait({ children, delai = 0, className = '' }: { children: React.ReactNode; delai?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.8, delay: delai, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

/* Séparateur : un petit brin d'hortensia, et deux traits fins qui s'étirent de part et d'autre */
export function Frise({ blanche = false }: { blanche?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const vu = useInView(ref, { once: true, margin: '-10% 0px' })
  const c = blanche ? '#ffffff' : '#203F8E'
  const brin: [number, number, number, number][] = [
    [0, -2, 1.05, 0.75], [-9, 3, 0.8, 0.4], [9, 3, 0.8, 0.55], [-4, 9, 0.7, 0.25], [5, 10, 0.65, 0.35], [0, -12, 0.6, 0.3],
  ]
  return (
    <div ref={ref} className="flex items-center justify-center gap-4 py-6" aria-hidden="true">
      <motion.span className="h-px w-[min(28vw,140px)] origin-right" style={{ background: `linear-gradient(to left, ${c}66, transparent)` }}
        initial={{ scaleX: 0 }} animate={vu ? { scaleX: 1 } : {}} transition={{ duration: 0.9, delay: 0.4, ease: 'easeOut' }} />
      <svg viewBox="-20 -22 40 40" className="h-12 w-12">
        {brin.map(([x, y, s, o], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${i * 23})`}>
            <motion.path d={FLEURON} fill={c} fillOpacity={o} stroke={c} strokeOpacity=".8" strokeWidth=".6"
              initial={{ scale: 0 }} animate={vu ? { scale: s } : {}}
              transition={{ type: 'spring', stiffness: 300, damping: 13, delay: i * 0.07 }} />
          </g>
        ))}
      </svg>
      <motion.span className="h-px w-[min(28vw,140px)] origin-left" style={{ background: `linear-gradient(to right, ${c}66, transparent)` }}
        initial={{ scaleX: 0 }} animate={vu ? { scaleX: 1 } : {}} transition={{ duration: 0.9, delay: 0.4, ease: 'easeOut' }} />
    </div>
  )
}
