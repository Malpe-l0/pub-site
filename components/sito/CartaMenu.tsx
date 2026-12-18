'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { CategoriaConVoci } from '@/lib/tipi'
import { prezzoVoce } from '@/lib/prezzi'
import { ancoraFiltro, filtriMenu, type Filtro } from '@/lib/filtri-menu'

/**
 * Menu del design: da PC i filtri dei cibi nella prima riga e delle bevande in quella sotto,
 * tutti a sinistra (casella "È una categoria di bevande" nel pannello); da telefono una
 * tendina "Categoria". Sotto, le categorie del filtro scelto.
 */
export function CartaMenu({ categorie, etichette }: {
  categorie: CategoriaConVoci[]
  etichette: { cibo: string; bevande: string; categoria: string; chiudi: string }
}) {
  const filtri = filtriMenu(categorie)
  const [attivo, setAttivo] = useState(0)
  // Dalla home si arriva qui con l'ancora del filtro scelto (es. /menu#drink).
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
  const barraFiltri = useRef<HTMLDivElement>(null)
  const voci = useRef<HTMLDivElement>(null)
  const tendina = useRef<HTMLDivElement>(null)
  const foglio = useRef<HTMLDivElement>(null)
  const [posizione, setPosizione] = useState<{ top: number; alto: number } | null>(null)
  const [contenitore, setContenitore] = useState<Element | null>(null)
  const apriTendina = useRef<HTMLButtonElement>(null)
  const [aperta, setAperta] = useState(false)
  // Con la tendina aperta la pagina sotto non scorre: così la barra degli indirizzi del
  // browser (Firefox e Safari su iPhone) non si nasconde né ricompare mentre si sceglie.
  // Tendina e velo non sono "fixed" ma posizionati nella pagina, appoggiati al fondo di ciò
  // che si vede: Firefox su iPhone, con la sua barra in basso nascosta, ritaglia gli
  // elementi fissi all'altezza della schermata con la barra e lascerebbe scoperta una
  // striscia. Nella pagina invece fondo crema e velo continuano fin sotto il bordo.
  useEffect(() => {
    if (!aperta) return
    const html = document.documentElement
    const pulsanteApri = apriTendina.current
    const prima = html.style.overflow
    html.style.overflow = 'hidden'
    const appoggia = () => {
      const alto = Math.max(window.innerHeight, window.visualViewport?.height ?? 0)
      const h = tendina.current?.offsetHeight ?? 0
      setPosizione({ top: window.scrollY + alto - h, alto })
    }
    appoggia()
    const tasto = (e: KeyboardEvent) => { if (e.key === 'Escape') setAperta(false) }
    window.addEventListener('keydown', tasto)
    window.addEventListener('resize', appoggia)
    window.visualViewport?.addEventListener('resize', appoggia)
    return () => {
      html.style.overflow = prima
      window.removeEventListener('keydown', tasto)
      window.removeEventListener('resize', appoggia)
      window.visualViewport?.removeEventListener('resize', appoggia)
      pulsanteApri?.focus({ preventScroll: true })
    }
  }, [aperta])
  // Il foglio prende il focus quando è visibile, cioè dopo che è stato posizionato.
  const posizionata = posizione !== null
  useEffect(() => {
    if (aperta && posizionata) foglio.current?.focus({ preventScroll: true })
  }, [aperta, posizionata])
  const corrente = filtri[attivo] ?? filtri[0]
  if (!corrente) return null

  // Da telefono la barra resta in alto (sticky, vedi sito.css): scegliendo un filtro,
  // se si è già scesi nella lista, la pagina torna all'inizio della nuova categoria,
  // appena sotto la barra.
  const scegli = (i: number) => {
    setAttivo(i)
    requestAnimationFrame(() => {
      const riga = barraFiltri.current
      if (!riga || !voci.current) return
      const fissa = getComputedStyle(riga).position === 'sticky' ? riga.getBoundingClientRect().bottom : 0
      const inizio = voci.current.getBoundingClientRect().top
      if (inizio < fissa) window.scrollTo({ top: window.scrollY + inizio - fissa - 16 })
    })
  }
  const chiudi = () => setAperta(false)
  const pulsante = (f: Filtro) => {
    const i = filtri.indexOf(f)
    return (
      <button key={`${f.nome}-${i}`} type="button" aria-pressed={f === corrente} aria-controls="db-menu-voci"
        className={`db-btn db-btn-sm ${f === corrente ? 'db-btn-green' : 'db-btn-outline'}`} onClick={() => scegli(i)}>
        {f.nome}
      </button>
    )
  }
  const gruppi = [
    { titolo: etichette.cibo, filtri: filtri.filter((f) => !f.bevanda) },
    { titolo: etichette.bevande, filtri: filtri.filter((f) => f.bevanda) },
  ]

  return <>
    <div ref={barraFiltri} className="db-filtri">
      {/* Da PC: due righe a sinistra, cibi sopra e bevande sotto. */}
      {gruppi.map((g) => g.filtri.length > 0 && (
        <div key={g.titolo} role="group" aria-label={g.titolo} className="db-filtri-gruppo">{g.filtri.map(pulsante)}</div>
      ))}
      {/* Da telefono: un solo pulsante con la categoria scelta, che apre la tendina. */}
      <button ref={apriTendina} type="button" className="db-filtri-scelta" aria-haspopup="dialog" aria-expanded={aperta}
        onClick={(e) => { setContenitore(e.currentTarget.closest('.db-sito')); setPosizione(null); setAperta(true) }}>
        <span className="db-filtri-scelta-etichetta">{etichette.categoria}</span>
        <span className="db-filtri-scelta-nome">{corrente.nome}</span>
        <span aria-hidden className="db-filtri-scelta-freccia">▾</span>
      </button>
    </div>
    {aperta && contenitore && createPortal(<>
      <div className="db-tendina-velo" aria-hidden onClick={chiudi}
        style={posizione ? { top: posizione.top - posizione.alto, height: posizione.alto * 3 } : undefined} />
      {/* Il focus va sul foglio, non sulla ×: niente riquadro di focus all'apertura col dito. */}
      <div ref={tendina} role="dialog" aria-modal="true" aria-label={etichette.categoria} className="db-tendina"
        style={posizione ? { top: posizione.top } : { visibility: 'hidden' }}>
        <div ref={foglio} className="db-tendina-foglio" tabIndex={-1}>
          <div className="db-tendina-testa">
            <span aria-hidden className="db-tendina-maniglia" />
            <button type="button" className="db-tendina-chiudi" onClick={chiudi} aria-label={etichette.chiudi}>×</button>
          </div>
          {gruppi.map((g) => g.filtri.length > 0 && (
            <section key={g.titolo} aria-label={g.titolo}>
              <h3 className="db-tendina-gruppo">{g.titolo}</h3>
              <ul>
                {g.filtri.map((f) => {
                  const i = filtri.indexOf(f)
                  return (
                    <li key={`${f.nome}-${i}`}>
                      <button type="button" aria-current={f === corrente ? 'true' : undefined} onClick={() => { scegli(i); chiudi() }}>
                        {f.nome}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>, contenitore)}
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
