// Le date/ore di eventi e pop-up sono salvate come stringhe "naive"
// (YYYY-MM-DD e YYYY-MM-DDTHH:MM) intese come ora italiana. Formattazione e
// confronti passano da qui, così il fuso orario del server non conta.

/** Data odierna in Italia, formato YYYY-MM-DD (confrontabile come stringa). */
export function oggiInItalia(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date())
}

/** Data e ora attuali in Italia, formato YYYY-MM-DDTHH:MM. */
export function adessoInItalia(): string {
  const parti = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Rome',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date())
  const p = Object.fromEntries(parti.map(({ type, value }) => [type, value]))
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`
}

/** "2026-06-12T21:00" → { giorno: "12", mese: "giu" } per il blocchetto data. */
export function giornoMese(naive: string): { giorno: string; mese: string } {
  const [data] = naive.split('T')
  const [anno, mese, giorno] = data.split('-').map(Number)
  const d = new Date(Date.UTC(anno, mese - 1, giorno))
  return {
    giorno: String(giorno),
    mese: new Intl.DateTimeFormat('it-IT', { month: 'short', timeZone: 'UTC' }).format(d),
  }
}

/** "2026-06-10T21:30" → "mercoledì 10 giugno 2026, 21:30". */
export function formattaDataOra(naive: string): string {
  const [data, ora] = naive.split('T')
  const [anno, mese, giorno] = data.split('-').map(Number)
  const [ore, minuti] = (ora ?? '00:00').split(':').map(Number)
  // Costruita e formattata in UTC: nessuna dipendenza dal fuso del server.
  const d = new Date(Date.UTC(anno, mese - 1, giorno, ore, minuti))
  return new Intl.DateTimeFormat('it-IT', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(d)
}

function naiveUTC(naive: string): Date {
  const [data, ora] = naive.split('T')
  const [anno, mese, giorno] = data.split('-').map(Number)
  const [ore, minuti] = (ora ?? '00:00').split(':').map(Number)
  return new Date(Date.UTC(anno, mese - 1, giorno, ore, minuti))
}

/**
 * Prossima serata di un evento, come stringa naive, o null se è passato.
 * Un evento settimanale torna ogni 7 giorni dalla prima data; la serata in corso
 * resta valida fino all'ora di fine, se c'è, altrimenti fino all'ora d'inizio.
 */
export function prossimaSerata(dataOra: string, settimanale: boolean, oraFine: string, adesso: string): string | null {
  const fine = (inizio: string) => {
    if (!oraFine) return inizio
    const giorno = inizio.slice(0, 10)
    // Una fine "prima" dell'inizio (es. 02:00) cade il giorno dopo.
    if (oraFine > inizio.slice(11)) return `${giorno}T${oraFine}`
    const d = naiveUTC(`${giorno}T${oraFine}`)
    d.setUTCDate(d.getUTCDate() + 1)
    return d.toISOString().slice(0, 16)
  }
  if (!settimanale) return fine(dataOra) >= adesso ? dataOra : null
  if (fine(dataOra) >= adesso) return dataOra
  const d = naiveUTC(dataOra)
  const giorni = Math.floor((naiveUTC(adesso).getTime() - d.getTime()) / 864e5)
  d.setUTCDate(d.getUTCDate() + Math.floor(giorni / 7) * 7)
  let candidata = d.toISOString().slice(0, 16)
  while (fine(candidata) < adesso) {
    d.setUTCDate(d.getUTCDate() + 7)
    candidata = d.toISOString().slice(0, 16)
  }
  return candidata
}

/** Riga "quando" delle schede evento: "Ogni giovedì · 19.30 — 22.30" o "Giovedì 18 dicembre · 21.00". */
export function quandoEvento(naive: string, settimanale: boolean, oraFine: string, lang: 'it' | 'en'): string {
  const d = naiveUTC(naive)
  const locale = lang === 'it' ? 'it-IT' : 'en-GB'
  const ora = (hhmm: string) => hhmm.replace(':', '.')
  const orario = ora(naive.slice(11, 16)) + (oraFine ? ` — ${ora(oraFine)}` : '')
  const giorno = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(d)
  if (settimanale) return `${lang === 'it' ? 'Ogni' : 'Every'} ${giorno} · ${orario}`
  const data = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(d)
  return `${data.charAt(0).toUpperCase()}${data.slice(1)} · ${orario}`
}

/** Titolo di un gruppo nella sezione Eventi: "Martedì 22 dicembre", o solo "Giovedì" per gli eventi settimanali. */
export function giornoEvento(naive: string, settimanale: boolean, lang: 'it' | 'en'): string {
  const opzioni: Intl.DateTimeFormatOptions = settimanale
    ? { weekday: 'long', timeZone: 'UTC' }
    : { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }
  const data = new Intl.DateTimeFormat(lang === 'it' ? 'it-IT' : 'en-GB', opzioni).format(naiveUTC(naive))
  return `${data.charAt(0).toUpperCase()}${data.slice(1)}`
}

/** Riga sotto la locandina: "22 dicembre · 20.30" per i singoli, "Ogni giovedì · 19.30 — 22.30" per i ricorrenti. */
export function orarioEvento(naive: string, settimanale: boolean, oraFine: string, lang: 'it' | 'en'): string {
  if (settimanale) return quandoEvento(naive, true, oraFine, lang)
  const ora = (hhmm: string) => hhmm.replace(':', '.')
  const data = new Intl.DateTimeFormat(lang === 'it' ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(naiveUTC(naive))
  return `${data} · ${ora(naive.slice(11, 16))}${oraFine ? ` — ${ora(oraFine)}` : ''}`
}

/**
 * Raggruppa gli eventi (già ordinati per prossima serata): quelli singoli per data,
 * quelli settimanali per giorno della settimana.
 */
export function eventiPerGiorno<T extends { prossima: string; settimanale: boolean }>(eventi: T[]): { chiave: string; settimanale: boolean; prossima: string; eventi: T[] }[] {
  const gruppi = new Map<string, { chiave: string; settimanale: boolean; prossima: string; eventi: T[] }>()
  for (const e of eventi) {
    const chiave = e.settimanale ? `ogni-${naiveUTC(e.prossima).getUTCDay()}` : e.prossima.slice(0, 10)
    const gruppo = gruppi.get(chiave)
    if (gruppo) gruppo.eventi.push(e)
    else gruppi.set(chiave, { chiave, settimanale: e.settimanale, prossima: e.prossima, eventi: [e] })
  }
  return [...gruppi.values()]
}
