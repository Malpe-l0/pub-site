'use client'

import { useRef, useState, type MouseEvent } from 'react'
import type { CategoriaConVoci } from '@/lib/tipi'
import { prezzoVoce } from '@/lib/prezzi'

type Filtro = { nome: string; bevanda: boolean; categorie: CategoriaConVoci[] }

/** Categorie con lo stesso "filtro" del pannello stanno sotto un solo pulsante, nell'ordine del menu. */
export function filtriMenu(categorie: CategoriaConVoci[]): Filtro[] {
  const filtri: Filtro[] = []
  for (const c of categorie) {
    const nome = c.gruppo || c.nome
    const esistente = filtri.find((f) => f.nome === nome && f.bevanda === c.bevanda)
    if (esistente) esistente.categorie.push(c)
    else filtri.push({ nome, bevanda: c.bevanda, categorie: [c] })
  }
  return filtri
}

/**
 * Menu del design: filtri dei cibi nella prima riga e delle bevande in quella sotto, tutti a sinistra (casella
 * "È una categoria di bevande" nel pannello), poi le categorie del filtro scelto.
 */
export function CartaMenu({ categorie, etichette }: {
  categorie: CategoriaConVoci[]
  etichette: { cibo: string; bevande: string }
}) {
  const filtri = filtriMenu(categorie)
  const [attivo, setAttivo] = useState(0)
  const barraFiltri = useRef<HTMLDivElement>(null)
  const voci = useRef<HTMLDivElement>(null)
  const corrente = filtri[attivo] ?? filtri[0]
  if (!corrente) return null

  // Da telefono la riga dei filtri resta in alto (sticky, vedi sito.css): toccando un
  // filtro la riga si sposta per mostrarlo e, se si è già scesi nella lista, la pagina
  // torna all'inizio della nuova categoria, appena sotto la riga.
  const scegli = (i: number, e: MouseEvent<HTMLButtonElement>) => {
    setAttivo(i)
    const riga = barraFiltri.current, bottone = e.currentTarget
    if (riga && riga.scrollWidth > riga.clientWidth)
      riga.scrollTo({ left: bottone.offsetLeft - (riga.clientWidth - bottone.offsetWidth) / 2, behavior: 'smooth' })
    requestAnimationFrame(() => {
      if (!riga || !voci.current) return
      const fissa = getComputedStyle(riga).position === 'sticky' ? riga.getBoundingClientRect().bottom : 0
      const inizio = voci.current.getBoundingClientRect().top
      if (inizio < fissa) window.scrollTo({ top: window.scrollY + inizio - fissa - 16 })
    })
  }
  const pulsante = (f: Filtro) => {
    const i = filtri.indexOf(f)
    return (
      <button key={`${f.nome}-${i}`} type="button" aria-pressed={f === corrente} aria-controls="db-menu-voci"
        className={`db-btn db-btn-sm ${f === corrente ? 'db-btn-green' : 'db-btn-outline'}`} onClick={(e) => scegli(i, e)}>
        {f.nome}
      </button>
    )
  }

  const cibi = filtri.filter((f) => !f.bevanda)
  const bevande = filtri.filter((f) => f.bevanda)
  // Da telefono un interruttore Cibo | Bevande mostra solo i filtri di un gruppo,
  // che vanno a capo: niente da scorrere di lato. Da PC si vedono entrambe le righe.
  const passaA = (bevanda: boolean) => {
    if (corrente.bevanda === bevanda) return
    const primo = filtri.findIndex((f) => f.bevanda === bevanda)
    if (primo < 0) return
    setAttivo(primo)
    requestAnimationFrame(() => {
      const riga = barraFiltri.current
      if (!riga || !voci.current) return
      const fissa = getComputedStyle(riga).position === 'sticky' ? riga.getBoundingClientRect().bottom : 0
      const inizio = voci.current.getBoundingClientRect().top
      if (inizio < fissa) window.scrollTo({ top: window.scrollY + inizio - fissa - 16 })
    })
  }

  return <>
    <div ref={barraFiltri} className="db-filtri">
      {cibi.length > 0 && bevande.length > 0 && (
        <div className="db-filtri-tipo" role="group" aria-label={`${etichette.cibo} / ${etichette.bevande}`}>
          <button type="button" aria-pressed={!corrente.bevanda} onClick={() => passaA(false)}>{etichette.cibo}</button>
          <button type="button" aria-pressed={corrente.bevanda} onClick={() => passaA(true)}>{etichette.bevande}</button>
        </div>
      )}
      <div role="group" aria-label={etichette.cibo} className={`db-filtri-gruppo${corrente.bevanda ? ' db-filtri-altro' : ''}`}>{cibi.map(pulsante)}</div>
      <div role="group" aria-label={etichette.bevande} className={`db-filtri-gruppo${corrente.bevanda ? '' : ' db-filtri-altro'}`}>{bevande.map(pulsante)}</div>
    </div>
    <div ref={voci} id="db-menu-voci" className="db-menu-gruppi" aria-live="polite">
      {corrente.categorie.map((c) => (
        <section key={c.id} className="db-menu-gruppo" aria-labelledby={`db-cat-${c.id}`}>
          <h3 id={`db-cat-${c.id}`}>{c.nome}</h3>
          {c.nota && <p className="db-menu-nota">{c.nota}</p>}
          <ul className="db-menu-voci">
            {c.voci.map((v) => (
              <li key={v.id} className="db-voce">
                <div className="db-voce-riga">
                  <h4 className="db-voce-nome">{v.nome}</h4>
                  <span className="db-voce-prezzo">{prezzoVoce(v)}</span>
                </div>
                {v.descrizione && <p className="db-voce-desc">{v.descrizione}</p>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  </>
}
