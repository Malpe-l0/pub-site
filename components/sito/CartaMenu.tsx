'use client'

import { useState } from 'react'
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
 * Menu del design: filtri dei cibi a sinistra e delle bevande a destra (casella
 * "È una categoria di bevande" nel pannello), poi le categorie del filtro scelto.
 */
export function CartaMenu({ categorie, etichette }: {
  categorie: CategoriaConVoci[]
  etichette: { cibo: string; bevande: string }
}) {
  const filtri = filtriMenu(categorie)
  const [attivo, setAttivo] = useState(0)
  const corrente = filtri[attivo] ?? filtri[0]
  if (!corrente) return null
  const pulsante = (f: Filtro) => {
    const i = filtri.indexOf(f)
    return (
      <button key={`${f.nome}-${i}`} type="button" aria-pressed={f === corrente} aria-controls="db-menu-voci"
        className={`db-btn db-btn-sm ${f === corrente ? 'db-btn-green' : 'db-btn-outline'}`} onClick={() => setAttivo(i)}>
        {f.nome}
      </button>
    )
  }

  return <>
    <div className="db-filtri">
      <div role="group" aria-label={etichette.cibo} className="db-filtri-gruppo">{filtri.filter((f) => !f.bevanda).map(pulsante)}</div>
      <div role="group" aria-label={etichette.bevande} className="db-filtri-gruppo">{filtri.filter((f) => f.bevanda).map(pulsante)}</div>
    </div>
    <div id="db-menu-voci" className="db-menu-gruppi" aria-live="polite">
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
