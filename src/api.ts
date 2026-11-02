import { CONFIG } from './config'

export type Statut = 'Présent' | 'Absent'
export type Membre = { id: string; nom: string; statut: Statut | '' }
type Reponse<T> = ({ ok: true } & T) | { ok: false; error: string }

export const DEMO = !CONFIG.API_URL
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms))

export async function chercherInvitation(tel: string): Promise<Reponse<{ billet: string; membres: Membre[]; cloture: boolean }>> {
  if (DEMO) {
    await pause(700)
    return {
      ok: true,
      billet: 'B000',
      cloture: false,
      membres: [
        { id: 'P001', nom: 'Jean Kamga', statut: '' },
        { id: 'P002', nom: 'Marie Kamga', statut: '' },
        { id: 'P003', nom: 'Lucas Kamga', statut: '' },
      ],
    }
  }
  const r = await fetch(`${CONFIG.API_URL}?tel=${encodeURIComponent(tel)}`)
  return r.json()
}

export async function envoyerReponse(corps: { tel: string; reponses: Record<string, Statut>; message: string }): Promise<Reponse<{ maj?: number }>> {
  if (DEMO) {
    await pause(800)
    return { ok: true }
  }
  // Pas d'en-tête Content-Type : la requête part en text/plain,
  // ce qui évite le pré-vol CORS refusé par Apps Script.
  const r = await fetch(CONFIG.API_URL, { method: 'POST', body: JSON.stringify(corps) })
  return r.json()
}
