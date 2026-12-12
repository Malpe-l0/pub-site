/**
 * Dati legali dell'attività e statistiche, salvati in impostazioni.dati_legali.
 * Servono per il piede pagina (P.IVA in home page, art. 35 DPR 633/1972), per
 * le pagine Privacy e Cookie e per Google Analytics (solo dopo il consenso).
 */
export type DatiLegali = {
  ragioneSociale: string
  partitaIva: string
  sedeLegale: string
  rea: string
  capitaleSociale: string
  emailPrivacy: string
  hosting: string
  gaId: string
}

export const DATI_LEGALI_VUOTI: DatiLegali = {
  ragioneSociale: '', partitaIva: '', sedeLegale: '', rea: '', capitaleSociale: '', emailPrivacy: '', hosting: '', gaId: '',
}

const MAX: Record<keyof DatiLegali, number> = {
  ragioneSociale: 160, partitaIva: 16, sedeLegale: 200, rea: 40, capitaleSociale: 60, emailPrivacy: 160, hosting: 160, gaId: 20,
}

export function leggiDatiLegali(json: string | null | undefined): DatiLegali {
  let grezzi: Record<string, unknown> = {}
  try { grezzi = JSON.parse(json || '{}') } catch { /* JSON rovinato: valori vuoti */ }
  const dati = { ...DATI_LEGALI_VUOTI }
  for (const chiave of Object.keys(dati) as (keyof DatiLegali)[]) {
    const v = grezzi[chiave]
    if (typeof v === 'string') dati[chiave] = v.slice(0, MAX[chiave])
  }
  if (!gaIdValido(dati.gaId)) dati.gaId = ''
  return dati
}

/** ID di misurazione GA4: "G-" seguito da lettere maiuscole e cifre. */
export const gaIdValido = (id: string) => id === '' || /^G-[A-Z0-9]{4,15}$/.test(id)

/** Partita IVA italiana (11 cifre, con o senza "IT") con la cifra di controllo. */
export function partitaIvaValida(valore: string): boolean {
  if (valore === '') return true
  const cifre = valore.replace(/^IT/i, '').replace(/\s/g, '')
  if (!/^\d{11}$/.test(cifre)) return false
  let somma = 0
  for (let i = 0; i < 10; i++) {
    let n = Number(cifre[i])
    if (i % 2 === 1) { n *= 2; if (n > 9) n -= 9 }
    somma += n
  }
  return (10 - (somma % 10)) % 10 === Number(cifre[10])
}

/** Valida i campi del form del pannello; lancia un errore leggibile se qualcosa non va. */
export function datiLegaliDaForm(valori: Record<keyof DatiLegali, string>): DatiLegali {
  const dati = { ...DATI_LEGALI_VUOTI }
  for (const chiave of Object.keys(dati) as (keyof DatiLegali)[]) {
    const v = (valori[chiave] ?? '').trim()
    if (v.length > MAX[chiave]) throw new Error('Testo troppo lungo')
    dati[chiave] = v
  }
  dati.partitaIva = dati.partitaIva.replace(/\s/g, '').toUpperCase()
  dati.gaId = dati.gaId.toUpperCase()
  if (!partitaIvaValida(dati.partitaIva)) throw new Error('Partita IVA non valida')
  if (!gaIdValido(dati.gaId)) throw new Error('ID di Google Analytics non valido (deve iniziare con G-)')
  if (dati.emailPrivacy && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dati.emailPrivacy)) throw new Error('Email per la privacy non valida')
  return dati
}
