import { leggiBranding } from './branding'
import { leggiDatiLegali } from './legale'
import { db } from './db'
import { instagramAttivo } from './instagram-attivo'
import { adessoInItalia, prossimaSerata } from './dataora'
import type {
  Impostazioni,
  Popup,
  Categoria,
  CategoriaConVoci,
  VoceMenu,
  Evento,
  EventoInProgramma,
  Servizio,
  FotoGalleria,
  FotoVetrina,
} from './tipi'

// Letture dal database. Le pagine pubbliche sono dinamiche (force-dynamic),
// quindi ogni richiesta vede subito le modifiche fatte dal pannello admin.

type RigaImpostazioni = {
  nome_pub: string
  descrizione: string
  indirizzo: string
  telefono: string
  email: string
  facebook: string
  instagram: string
  orari: string
  stile_sito: string
  branding_json: string
  dati_legali: string
}

export function getImpostazioni(): Impostazioni {
  const riga = db.prepare('SELECT * FROM impostazioni WHERE id = 1').get() as RigaImpostazioni
  return {
    branding: leggiBranding(riga.branding_json),
    nomePub: riga.nome_pub,
    descrizione: riga.descrizione,
    indirizzo: riga.indirizzo,
    telefono: riga.telefono,
    email: riga.email,
    facebook: riga.facebook,
    instagram: riga.instagram,
    orari: JSON.parse(riga.orari),
    stileSito: riga.stile_sito === 'onepage' ? 'onepage' : 'multipagina',
    legale: leggiDatiLegali(riga.dati_legali),
  }
}

type RigaPopup = {
  attivo: number
  titolo: string
  messaggio: string
  data_inizio: string | null
  data_fine: string | null
}

export function getPopup(): Popup {
  const riga = db.prepare('SELECT * FROM popup WHERE id = 1').get() as RigaPopup
  return {
    attivo: riga.attivo === 1,
    titolo: riga.titolo,
    messaggio: riga.messaggio,
    dataInizio: riga.data_inizio,
    dataFine: riga.data_fine,
  }
}

export function getCategorie(): Categoria[] {
  const righe = db
    .prepare('SELECT id, nome, ordine, bevanda, gruppo, nota FROM categorie ORDER BY ordine, nome')
    .all() as (Omit<Categoria, 'bevanda'> & { bevanda: number })[]
  return righe.map((r) => ({ ...r, bevanda: r.bevanda === 1 }))
}

type RigaVoce = {
  id: number
  nome: string
  descrizione: string
  prezzo_centesimi: number
  prezzo2_centesimi: number | null
  categoria_id: number
  disponibile: number
  ordine: number
  foto: string | null
}

function vociDaRighe(righe: RigaVoce[]): VoceMenu[] {
  return righe.map((r) => ({
    id: r.id,
    nome: r.nome,
    descrizione: r.descrizione,
    prezzoCentesimi: r.prezzo_centesimi,
    prezzo2Centesimi: r.prezzo2_centesimi ?? null,
    categoriaId: r.categoria_id,
    disponibile: r.disponibile === 1,
    ordine: r.ordine,
    foto: r.foto,
  }))
}

/** Menu pubblico: solo voci disponibili, raggruppate per categoria. */
export function getMenuPubblico(): CategoriaConVoci[] {
  const categorie = getCategorie()
  const voci = vociDaRighe(
    db
      .prepare('SELECT * FROM voci_menu WHERE disponibile = 1 ORDER BY ordine, nome')
      .all() as RigaVoce[]
  )
  return categorie.map((categoria) => ({
    ...categoria,
    voci: voci.filter((voce) => voce.categoriaId === categoria.id),
  }))
}

/** Tutte le voci (anche nascoste), per il pannello admin. */
export function getMenuCompleto(): CategoriaConVoci[] {
  const categorie = getCategorie()
  const voci = vociDaRighe(
    db.prepare('SELECT * FROM voci_menu ORDER BY ordine, nome').all() as RigaVoce[]
  )
  return categorie.map((categoria) => ({
    ...categoria,
    voci: voci.filter((voce) => voce.categoriaId === categoria.id),
  }))
}

export function getVoceMenu(id: number): VoceMenu | null {
  const riga = db.prepare('SELECT * FROM voci_menu WHERE id = ?').get(id) as RigaVoce | undefined
  return riga ? vociDaRighe([riga])[0] : null
}

type RigaEvento = {
  id: number
  titolo: string
  data_ora: string
  descrizione: string
  immagine: string | null
  settimanale: number
  ora_fine: string
}

function eventiDaRighe(righe: RigaEvento[]): Evento[] {
  return righe.map((r) => ({
    id: r.id,
    titolo: r.titolo,
    dataOra: r.data_ora,
    descrizione: r.descrizione,
    immagine: r.immagine,
    settimanale: r.settimanale === 1,
    oraFine: r.ora_fine,
  }))
}

/**
 * Eventi in programma, ordinati per prossima serata: quelli passati spariscono
 * da soli dal sito, quelli settimanali restano e mostrano la serata successiva.
 */
export function getEventiFuturi(): EventoInProgramma[] {
  const adesso = adessoInItalia()
  return eventiDaRighe(db.prepare('SELECT * FROM eventi ORDER BY data_ora').all() as RigaEvento[])
    .map((e) => ({ ...e, prossima: prossimaSerata(e.dataOra, e.settimanale, e.oraFine, adesso) }))
    .filter((e): e is EventoInProgramma => e.prossima !== null)
    .sort((a, b) => a.prossima.localeCompare(b.prossima))
}

/** Tutti gli eventi, per il pannello admin. */
export function getEventi(): Evento[] {
  return eventiDaRighe(
    db.prepare('SELECT * FROM eventi ORDER BY data_ora DESC').all() as RigaEvento[]
  )
}

export function getEvento(id: number): Evento | null {
  const riga = db.prepare('SELECT * FROM eventi WHERE id = ?').get(id) as RigaEvento | undefined
  return riga ? eventiDaRighe([riga])[0] : null
}

type RigaServizio = { id: number; nome: string; logo: string | null; ordine: number; attivo: number }

function serviziDaRighe(righe: RigaServizio[]): Servizio[] {
  return righe.map((r) => ({ ...r, attivo: r.attivo === 1 }))
}

export function getServiziAttivi(): Servizio[] {
  return serviziDaRighe(
    db
      .prepare('SELECT * FROM servizi WHERE attivo = 1 ORDER BY ordine, nome')
      .all() as RigaServizio[]
  )
}

export function getServizi(): Servizio[] {
  return serviziDaRighe(
    db.prepare('SELECT * FROM servizi ORDER BY ordine, nome').all() as RigaServizio[]
  )
}

export function getServizio(id: number): Servizio | null {
  const riga = db.prepare('SELECT * FROM servizi WHERE id = ?').get(id) as RigaServizio | undefined
  return riga ? serviziDaRighe([riga])[0] : null
}

export function getGalleria(): FotoGalleria[] {
  return db
    .prepare('SELECT id, file, didascalia, ordine FROM foto_galleria ORDER BY ordine, id')
    .all() as FotoGalleria[]
}

function fotoInstagramVetrina(): FotoVetrina[] {
  const righe = db
    .prepare('SELECT file, permalink, didascalia FROM foto_instagram WHERE nascosta=0 ORDER BY ordine, id')
    .all() as { file: string; permalink: string; didascalia: string }[]
  return righe.map((r) => ({ src: `/uploads/${r.file}`, didascalia: r.didascalia, href: r.permalink || null }))
}

/**
 * Selezione pubblica secondo la fonte scelta nel pannello. La modalità
 * automatica usa le foto manuali quando non ci sono foto Instagram visibili;
 * gli errori dell'API conservano invece la cache già importata.
 */
export function getGalleriaPubblica(): { fonte: 'instagram' | 'manuale' | 'mista'; foto: FotoVetrina[] } {
  const config = db.prepare('SELECT fonte FROM galleria_config WHERE id=1').get() as {fonte:string}
  const instagram = fotoInstagramVetrina()
  const manuali: FotoVetrina[] = getGalleria().map((f) => ({
    src: `/uploads/${f.file}`,
    didascalia: f.didascalia,
    href: null,
  }))
  // Con Instagram nascosto dal pannello la fonte non è modificabile: si usano le foto manuali.
  if (!instagramAttivo()) return { fonte: 'manuale', foto: manuali }
  if (config.fonte === 'mista') return {fonte:'mista',foto:[...manuali,...instagram]}
  if (config.fonte === 'instagram') return {fonte:'instagram',foto:instagram}
  if (config.fonte === 'automatica' && instagram.length) return {fonte:'instagram',foto:instagram}
  return { fonte: 'manuale', foto: manuali }
}
