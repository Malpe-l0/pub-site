/**
 * Scelta del visitatore sui cookie di statistica, salvata in un cookie tecnico
 * (Garante, Linee guida cookie 10 giugno 2021, par. 6.2): il banner non torna
 * per 6 mesi, salvo una nuova versione dell'informativa (VERSIONE_CONSENSO).
 */
export const COOKIE_CONSENSO = 'consenso-cookie'
export const VERSIONE_CONSENSO = 1
export const DURATA_CONSENSO_S = 183 * 24 * 3600 // circa 6 mesi

export type Scelta = 'si' | 'no'

/** Valore del cookie: versione.scelta.data, es. "1.si.1765400000000". */
export const valoreConsenso = (scelta: Scelta, adesso = Date.now()) => `${VERSIONE_CONSENSO}.${scelta}.${adesso}`

/** Legge la scelta da document.cookie; null se manca, è scaduta o è di una versione vecchia. */
export function leggiConsenso(cookie: string, adesso = Date.now()): Scelta | null {
  const voce = cookie.split(/;\s*/).find((c) => c.startsWith(`${COOKIE_CONSENSO}=`))
  const m = voce?.slice(COOKIE_CONSENSO.length + 1).match(/^(\d+)\.(si|no)\.(\d{10,14})$/)
  if (!m || Number(m[1]) !== VERSIONE_CONSENSO) return null
  if (adesso - Number(m[3]) > DURATA_CONSENSO_S * 1000) return null
  return m[2] as Scelta
}
