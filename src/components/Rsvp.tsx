import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState, type FormEvent } from 'react'
import { DEMO, chercherInvitation, envoyerReponse, type Membre, type Statut } from '../api'
import { CONFIG } from '../config'
import { FLEURON, Titre, rng } from './Ornements'

type Etape = 'numero' | 'reponse' | 'merci' | 'cloture'

/* Pluie de fleurons quand la réponse est envoyée */
function Celebration() {
  const bouts = useMemo(() => {
    const r = rng(23)
    return Array.from({ length: 46 }, (_, i) => ({
      i,
      x: (r() - 0.5) * 520,
      y: -(120 + r() * 320),
      rot: (r() - 0.5) * 720,
      t: 10 + r() * 14,
      c: ['#203F8E', '#6F8CC8', '#CBE6F2', '#9DB3E0'][i % 4],
      d: r() * 0.15,
    }))
  }, [])
  return (
    <div className="pointer-events-none absolute left-1/2 top-24 z-10" aria-hidden="true">
      {bouts.map((b) => (
        <motion.svg
          key={b.i}
          viewBox="-10 -10 20 20"
          width={b.t}
          height={b.t}
          className="absolute"
          initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 420], scale: [0, 1.2, 1], rotate: b.rot, opacity: [1, 1, 0] }}
          transition={{ duration: 2.4, delay: b.d, ease: [0.2, 0.7, 0.4, 1], times: [0, 0.35, 1] }}
        >
          <path d={FLEURON} fill={b.c} />
        </motion.svg>
      ))}
    </div>
  )
}

function Case({ coche }: { coche: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 flex-none" aria-hidden="true">
      <motion.rect
        x="2" y="2" width="20" height="20" rx="5"
        animate={{ fill: coche ? '#203F8E' : '#ffffff', stroke: coche ? '#203F8E' : '#9AA3BE' }}
        strokeWidth="1.4"
      />
      <motion.path
        d="M6.5 12.5l3.8 4L17.5 8"
        fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
        initial={false}
        animate={{ pathLength: coche ? 1 : 0 }}
        transition={{ duration: 0.25 }}
      />
    </svg>
  )
}

const glisse = {
  initial: { opacity: 0, x: 60 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -60 },
  transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
}

export function Rsvp() {
  const cloture = Date.now() > new Date(CONFIG.DATE_LIMITE).getTime()
  const [etape, setEtape] = useState<Etape>(cloture ? 'cloture' : 'numero')
  const [tel, setTel] = useState('')
  const [membres, setMembres] = useState<Membre[]>([])
  const [choix, setChoix] = useState<Record<string, Statut>>({})
  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState('')
  const [occupe, setOccupe] = useState(false)
  const [secoue, setSecoue] = useState(0)

  const echec = (m: string) => { setErreur(m); setSecoue((s) => s + 1) }

  async function chercher(e: FormEvent) {
    e.preventDefault()
    setErreur('')
    if (tel.replace(/\D/g, '').length < 9) return echec('Le numéro doit compter 9 chiffres, par exemple 699 11 22 33.')
    setOccupe(true)
    try {
      const d = await chercherInvitation(tel)
      if (!d.ok) return echec(d.error || "Ce numéro ne figure pas dans la liste des invités. Essayez celui auquel vous avez reçu l'invitation.")
      if (d.cloture) return setEtape('cloture')
      setMembres(d.membres)
      const c: Record<string, Statut> = {}
      d.membres.forEach((m) => { if (m.statut) c[m.id] = m.statut })
      setChoix(c)
      setEtape('reponse')
    } catch {
      echec('La liste des invités est injoignable. Vérifiez votre connexion et réessayez.')
    } finally {
      setOccupe(false)
    }
  }

  async function envoyer(e: FormEvent) {
    e.preventDefault()
    setErreur('')
    const manque = membres.filter((m) => !choix[m.id])
    if (manque.length) return echec(`Il manque une réponse pour ${manque.map((m) => m.nom).join(', ')}.`)
    setOccupe(true)
    try {
      const d = await envoyerReponse({ tel, reponses: choix, message: message.trim() })
      if (!d.ok) return echec(d.error || "La réponse n'a pas été enregistrée. Réessayez dans un instant.")
      setEtape('merci')
    } catch {
      echec("La réponse n'a pas pu partir. Vérifiez votre connexion et réessayez.")
    } finally {
      setOccupe(false)
    }
  }

  const n = membres.length
  const repondus = membres.filter((m) => choix[m.id]).length
  const presents = membres.filter((m) => choix[m.id] === 'Présent').length
  const merci =
    presents === 0 ? 'Votre réponse est enregistrée. Vous nous manquerez, merci de nous avoir prévenus.'
    : n === 1 ? 'Votre présence est enregistrée. Nous avons hâte de vous voir le 9 janvier.'
    : presents === n ? `Votre réponse est enregistrée : vous serez ${presents} à nos côtés le 9 janvier.`
    : `Votre réponse est enregistrée : ${presents} personne${presents > 1 ? 's' : ''} sur ${n} à nos côtés le 9 janvier.`

  const Bouton = ({ children }: { children: string }) => (
    <motion.button
      type="submit"
      disabled={occupe}
      className="mt-2 inline-flex min-w-56 items-center justify-center rounded-full bg-cobalt px-8 py-4 font-medium text-white disabled:opacity-60"
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.95 }}
    >
      {occupe ? (
        <motion.span className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white" animate={{ rotate: 360 }} transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }} />
      ) : children}
    </motion.button>
  )

  const Erreur = () => (
    <AnimatePresence>
      {erreur && (
        <motion.p key={secoue} role="alert" className="mt-4 text-[0.95rem] text-[#9C2F3B]" initial={{ x: 0, opacity: 0 }} animate={{ x: [0, -10, 10, -6, 6, 0], opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
          {erreur}
        </motion.p>
      )}
    </AnimatePresence>
  )

  return (
    <section id="rsvp" className="relative overflow-hidden bg-white px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-xl">
        <Titre sous="Merci de répondre avant le dimanche 20 décembre 2026, pour la mairie et la réception du 9 janvier.">{'Serez-vous des nôtres\u00a0?'}</Titre>

        {DEMO && (
          <p className="mb-8 rounded-lg border border-dashed border-[#B58A2C] px-3 py-2 text-center text-sm text-[#7A5A12]">
            Mode démo : le formulaire n'est pas encore relié à la liste des invités.
          </p>
        )}

        <AnimatePresence mode="wait">
          {etape === 'numero' && (
            <motion.form key="numero" onSubmit={chercher} noValidate {...glisse}>
              <label htmlFor="tel" className="block text-brume">Votre numéro de téléphone</label>
              <input
                id="tel"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="6XX XX XX XX"
                value={tel}
                onChange={(e) => setTel(e.target.value)}
                className="mt-1 w-full border-0 border-b-2 border-cobalt/40 bg-transparent py-2 text-2xl tracking-wide text-encre outline-none transition-colors placeholder:text-encre/25 focus:border-cobalt"
              />
              <p className="mb-8 mt-2 text-sm text-brume">Celui auquel vous avez reçu l'invitation.</p>
              <Bouton>Retrouver mon invitation</Bouton>
              <Erreur />
            </motion.form>
          )}

          {etape === 'reponse' && (
            <motion.form key="reponse" onSubmit={envoyer} noValidate {...glisse}>
              <p className="font-display text-3xl leading-tight text-cobalt">Bonjour {membres[0]?.nom}</p>
              <p className="mt-2 text-brume">
                {n > 1 ? `Votre invitation est valable pour ${n} personnes. Indiquez pour chacune si elle sera là le 9 janvier.` : 'Serez-vous là le 9 janvier ?'}
              </p>

              {n > 1 && (
                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-lavande" aria-label={`${repondus} réponses sur ${n}`}>
                  <motion.div className="h-full rounded-full bg-hortensia" animate={{ width: `${(repondus / n) * 100}%` }} transition={{ type: 'spring', stiffness: 200, damping: 25 }} />
                </div>
              )}

              <div className="mt-4">
                {membres.map((m, i) => (
                  <motion.div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-cobalt/15 py-4"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.1 }}
                  >
                    <span className="text-lg">{m.nom}</span>
                    <span className="flex gap-5" role="group" aria-label={`Réponse pour ${m.nom}`}>
                      {(['Présent', 'Absent'] as const).map((v) => (
                        <motion.button
                          key={v}
                          type="button"
                          aria-pressed={choix[m.id] === v}
                          onClick={() => { setChoix((c) => ({ ...c, [m.id]: v })); setErreur('') }}
                          className={`flex items-center gap-2 ${choix[m.id] === v ? 'font-semibold text-cobalt' : 'text-brume'}`}
                          whileTap={{ scale: 0.88 }}
                        >
                          <Case coche={choix[m.id] === v} />
                          {v}
                        </motion.button>
                      ))}
                    </span>
                  </motion.div>
                ))}
              </div>

              {n > 1 && (
                <button
                  type="button"
                  onClick={() => setChoix(Object.fromEntries(membres.map((m) => [m.id, 'Présent' as Statut])))}
                  className="mt-4 text-cobalt underline underline-offset-4"
                >
                  Tout le monde sera là
                </button>
              )}

              <label htmlFor="message" className="mt-8 block text-brume">Un mot pour les mariés, si vous le souhaitez</label>
              <textarea
                id="message"
                maxLength={500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="mb-8 mt-2 w-full resize-y rounded-xl border border-cobalt/25 bg-porcelaine p-3 outline-none transition-colors focus:border-cobalt"
              />
              <Bouton>Envoyer ma réponse</Bouton>
              <Erreur />
              <button type="button" onClick={() => { setTel(''); setErreur(''); setEtape('numero') }} className="mt-6 block text-sm text-brume underline underline-offset-4">
                Ce n'est pas mon invitation
              </button>
            </motion.form>
          )}

          {etape === 'merci' && (
            <motion.div key="merci" className="text-center" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 14 }}>
              <Celebration />
              <p className="font-display text-6xl text-cobalt">Merci</p>
              <p className="mx-auto mt-4 max-w-[26em] text-lg">{merci}</p>
              <p className="mt-3 text-sm text-brume">Vous pouvez changer votre réponse jusqu'au 20 décembre en revenant sur cette page.</p>
              <button type="button" onClick={() => setEtape('reponse')} className="mt-6 text-cobalt underline underline-offset-4">
                Changer ma réponse
              </button>
            </motion.div>
          )}

          {etape === 'cloture' && (
            <motion.div key="cloture" className="text-center" {...glisse}>
              <p className="text-lg">Les réponses sont closes depuis le 20 décembre 2026.</p>
              <p className="mt-2 text-sm text-brume">Pour toute question, contactez directement les mariés.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
