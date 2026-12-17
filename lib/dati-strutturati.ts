import type { EventoInProgramma, FasciaOraria, Impostazioni } from './tipi'

/**
 * Dati strutturati schema.org (JSON-LD) per Google: la scheda del locale
 * (BarOrPub, con indirizzo, telefono e orari) e gli eventi in programma.
 * Tutto viene dal pannello; i campi vuoti o non interpretabili si omettono,
 * così Google non riceve mai dati sbagliati.
 */

const GIORNI = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const
const ABBREVIAZIONI: Record<string, number> = {
  lun: 0, mar: 1, mer: 2, gio: 3, ven: 4, sab: 5, dom: 6,
  mon: 0, tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6,
}

/** "Lun — Gio", "Ven-Sab", "Dom", "Lun, Mer", "Tutti i giorni" → giorni schema.org. */
export function giorniDaTesto(testo: string): string[] | null {
  const t = testo.toLowerCase().trim()
  if (/^(tutti i giorni|tutta la settimana|every ?day|daily)$/.test(t)) return [...GIORNI]
  const giorno = (s: string) => ABBREVIAZIONI[s.trim().slice(0, 3)]
  const out = new Set<number>()
  for (const pezzo of t.split(/\s*(?:,|\be\b|&|\/|\band\b)\s*/).filter(Boolean)) {
    const intervallo = pezzo.split(/\s*[—–-]\s*|\s+al?\s+|\s+to\s+/).filter(Boolean)
    if (intervallo.length === 1) {
      const g = giorno(intervallo[0])
      if (g === undefined) return null
      out.add(g)
    } else if (intervallo.length === 2) {
      const da = giorno(intervallo[0]), a = giorno(intervallo[1])
      if (da === undefined || a === undefined) return null
      for (let g = da; ; g = (g + 1) % 7) { out.add(g); if (g === a) break }
    } else return null
  }
  return out.size ? [...out].sort().map((g) => GIORNI[g]) : null
}

/** "19.30 — 02.00" o "19:30-2:00" → ["19:30", "02:00"]. */
export function orarioDaTesto(testo: string): [string, string] | null {
  const ore = [...testo.matchAll(/(\d{1,2})[.:](\d{2})/g)].map(([, h, m]) => `${h.padStart(2, '0')}:${m}`)
  if (ore.length !== 2 || ore.some((o) => Number(o.slice(0, 2)) > 24 || Number(o.slice(3)) > 59)) return null
  return [ore[0], ore[1]]
}

function orariStrutturati(orari: FasciaOraria[]) {
  const out = []
  for (const f of orari) {
    const giorni = giorniDaTesto(f.giorni)
    const orario = orarioDaTesto(f.orario)
    // Una fascia non interpretabile: meglio nessun orario che orari incompleti.
    if (!giorni || !orario) return undefined
    out.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: giorni, opens: orario[0], closes: orario[1] })
  }
  return out.length ? out : undefined
}

/** Scarto dell'ora italiana da UTC in quella data, es. "+01:00" o "+02:00". */
function scartoItalia(naive: string): string {
  const [d, h = '12:00'] = naive.split('T')
  const utc = new Date(`${d}T${h}:00Z`)
  const nome = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Rome', timeZoneName: 'longOffset' })
    .formatToParts(utc).find((p) => p.type === 'timeZoneName')?.value ?? 'GMT+01:00'
  return nome === 'GMT' ? '+00:00' : nome.replace('GMT', '')
}
const conFuso = (naive: string) => `${naive}:00${scartoItalia(naive)}`

function fineEvento(inizio: string, oraFine: string): string | undefined {
  if (!/^\d{2}:\d{2}$/.test(oraFine)) return undefined
  const [data, ora] = inizio.split('T')
  let giorno = data
  // Finisce dopo mezzanotte (es. 21:00 → 01:00): il giorno dopo.
  if (oraFine <= ora) {
    const d = new Date(`${data}T00:00:00Z`)
    d.setUTCDate(d.getUTCDate() + 1)
    giorno = d.toISOString().slice(0, 10)
  }
  return conFuso(`${giorno}T${oraFine}`)
}

/** "Viale Rivalta, 99/a — 40026 Imola (BO)" → via, CAP, città e provincia; se non si riconosce, tutto in via. */
export function indirizzoStrutturato(testo: string) {
  const riga = testo.replace(/\s*\n\s*/g, ', ').trim()
  const m = riga.match(/^(.*?)[\s,—–-]+(\d{5})\s+([^()]+?)\s*(?:\(([A-Za-z]{2})\))?$/)
  return m
    ? { '@type': 'PostalAddress', streetAddress: m[1], postalCode: m[2], addressLocality: m[3], ...(m[4] && { addressRegion: m[4].toUpperCase() }), addressCountry: 'IT' }
    : { '@type': 'PostalAddress', streetAddress: riga, addressCountry: 'IT' }
}

const pulito = <T extends Record<string, unknown>>(o: T) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)))

export function datiStrutturatiHome({ imp, base, url, descrizione, immagine, eventi }: {
  imp: Impostazioni; base: string; url: string; descrizione: string; immagine?: string
  eventi: EventoInProgramma[]
}) {
  const nome = imp.nomePub || 'da Baffo'
  const assoluto = (src?: string | null) => (src ? new URL(src, base).toString() : undefined)
  const idLocale = `${base}/#locale`
  const locale = pulito({
    '@type': 'BarOrPub',
    '@id': idLocale,
    name: nome,
    url,
    description: descrizione,
    image: assoluto(immagine),
    logo: assoluto(imp.branding.logo || '/dabaffo/baffi.svg'),
    telephone: imp.telefono,
    email: imp.email,
    address: imp.indirizzo ? indirizzoStrutturato(imp.indirizzo) : undefined,
    openingHoursSpecification: orariStrutturati(imp.orari),
    sameAs: [imp.instagram, imp.facebook].filter((s) => /^https?:\/\//.test(s)),
  })
  const luogo = pulito({ '@type': 'Place', name: nome, address: locale.address })
  const evs = eventi.map((e) => pulito({
    '@type': 'Event',
    name: e.titolo,
    description: e.descrizione,
    startDate: conFuso(e.prossima),
    endDate: fineEvento(e.prossima, e.oraFine),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    image: assoluto(e.immagine ? `/uploads/${e.immagine}` : undefined),
    location: luogo,
    organizer: { '@id': idLocale },
    url: `${url}#eventi`,
  }))
  return { '@context': 'https://schema.org', '@graph': [locale, ...evs] }
}

/** JSON sicuro dentro <script>: niente "</script>" o commenti HTML iniettabili. */
export function jsonLd(dati: unknown): string {
  return JSON.stringify(dati).replace(/</g, '\\u003c')
}
