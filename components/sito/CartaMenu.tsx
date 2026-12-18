'use client'

import { useEffect, useRef, useState } from 'react'
import type { CategoriaConVoci } from '@/lib/tipi'
import { prezzoVoce } from '@/lib/prezzi'
import { ancoraFiltro, filtriMenu, type Filtro } from '@/lib/filtri-menu'

/**
 * Menu del design. Da PC i filtri dei cibi nella prima riga e delle bevande in quella sotto,
 * tutti a sinistra (casella "È una categoria di bevande" nel pannello), e sotto le categorie
 * del filtro scelto. Da telefono niente selettore: tutto il menu in una lista lunga, con un
 * indice in cima per saltare alle categorie e una freccia per tornare su.
 * Le due versioni sono entrambe nella pagina; sito.css mostra quella giusta.
 */
export function CartaMenu({ categorie, etichette }: {
  categorie: CategoriaConVoci[]
  etichette: { cibo: string; bevande: string; indice: string; suInCima: string }
}) {
  const filtri = filtriMenu(categorie)
  const [attivo, setAttivo] = useState(0)
  // Dalla home si arriva qui con l'ancora del filtro scelto (es. /menu#drink): da PC
  // seleziona quel filtro, da telefono il browser scende alla sua sezione della lista.
  useEffect(() => {
    const leggi = () => {
      const i = filtri.findIndex((f) => ancoraFiltro(f.nome) === decodeURIComponent(location.hash.slice(1)))
      if (i >= 0) setAttivo(i)
    }
    leggi()
    window.addEventListener('hashchange', leggi)
    return () => window.removeEventListener('hashchange', leggi)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // La freccia "torna su" compare quando l'indice è uscito dallo schermo verso l'alto.
  const indice = useRef<HTMLElement>(null)
  const [freccia, setFreccia] = useState(false)
  useEffect(() => {
    const el = indice.current
    if (!el) return
    const osserva = new IntersectionObserver(([e]) => setFreccia(!e.isIntersecting && e.boundingClientRect.top < 0))
    osserva.observe(el)
    return () => osserva.disconnect()
  }, [])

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
  const gruppi = [
    { titolo: etichette.cibo, filtri: filtri.filter((f) => !f.bevanda) },
    { titolo: etichette.bevande, filtri: filtri.filter((f) => f.bevanda) },
  ].filter((g) => g.filtri.length > 0)

  const categoria = (c: CategoriaConVoci, prefisso: string, titolo = true) => (
    <section key={c.id} className="db-menu-gruppo" aria-labelledby={titolo ? `${prefisso}-${c.id}` : undefined}>
      {titolo && <h3 id={`${prefisso}-${c.id}`}>{c.nome}</h3>}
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
  )

  return <>
    {/* Da PC: due righe di filtri a sinistra, cibi sopra e bevande sotto. */}
    <div className="db-carta-pc">
      <div className="db-filtri">
        {gruppi.map((g) => (
          <div key={g.titolo} role="group" aria-label={g.titolo} className="db-filtri-gruppo">{g.filtri.map(pulsante)}</div>
        ))}
      </div>
      <div id="db-menu-voci" className="db-menu-gruppi" aria-live="polite">
        {corrente.categorie.map((c) => categoria(c, 'db-cat'))}
      </div>
    </div>

    {/* Da telefono: indice in cima e poi tutto il menu, una categoria dopo l'altra. */}
    <div className="db-carta-lista">
      <nav ref={indice} id="indice" className="db-indice" aria-label={etichette.indice}>
        {gruppi.map((g) => (
          <div key={g.titolo} className="db-indice-gruppo">
            <h2>{g.titolo}</h2>
            <ul>
              {g.filtri.map((f) => <li key={f.nome}><a href={`#${ancoraFiltro(f.nome)}`}>{f.nome}</a></li>)}
            </ul>
          </div>
        ))}
      </nav>
      {filtri.map((f) => {
        return (
          <section key={`${f.nome}-${f.bevanda}`} id={ancoraFiltro(f.nome)} className="db-lista-filtro" aria-labelledby={`db-lista-${ancoraFiltro(f.nome)}`}>
            <h2 id={`db-lista-${ancoraFiltro(f.nome)}`}>{f.nome}</h2>
            {/* Una categoria con lo stesso nome del filtro non ripete il titolo. */}
            {f.categorie.map((c) => categoria(c, 'db-lista-cat', c.nome !== f.nome))}
          </section>
        )
      })}
      <a href="#indice" className="db-torna-su" data-visibile={freccia ? 'si' : undefined} aria-label={etichette.suInCima}
        tabIndex={freccia ? undefined : -1} aria-hidden={!freccia || undefined}>↑</a>
    </div>
  </>
}
