'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import type { FotoVetrina } from '@/lib/tipi'
import type { Dizionario } from '@/lib/dizionario'

/** Colonne di foto della pagina galleria con la vista ingrandita del design (‹ › e Esc). */
export function GalleriaFoto({ foto, t }: { foto: FotoVetrina[]; t: Dizionario['galleria'] }) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const [indice, setIndice] = useState(-1)
  const apri = (i: number) => { setIndice(i); dialogo.current?.showModal() }
  const sposta = (passo: number) => setIndice((i) => (i + passo + foto.length) % foto.length)
  const corrente = foto[indice]
  const testo = (f: FotoVetrina) => f.didascalia || t.altFoto

  return <>
    <ul className="db-colonne">
      {foto.map((f, i) => (
        <li key={`${f.src}-${i}`}>
          <figure>
            <button type="button" className="db-foto-btn" onClick={() => apri(i)} aria-label={t.ingrandisci + testo(f)}>
              <Image src={f.src} alt={testo(f)} width={1100} height={1100} style={{ height: 'auto' }}
                sizes="(max-width: 599px) 100vw, (max-width: 999px) 50vw, 350px" preload={i < 3} />
            </button>
            {f.didascalia && <figcaption>{f.didascalia}</figcaption>}
          </figure>
        </li>
      ))}
    </ul>
    <dialog ref={dialogo} className="db-lightbox" aria-label={corrente ? testo(corrente) : t.pagina} onClose={() => setIndice(-1)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') sposta(-1)
        if (e.key === 'ArrowRight') sposta(1)
      }}
      onClick={(e) => { if (e.target === dialogo.current) dialogo.current?.close() }}>
      <button type="button" className="db-lightbox-chiudi" onClick={() => dialogo.current?.close()} aria-label={t.chiudi}>×</button>
      {corrente && <>
        {/* eslint-disable-next-line @next/next/no-img-element -- foto intera alla sua proporzione */}
        <img src={corrente.src} alt={testo(corrente)} />
        <div className="db-lightbox-barra">
          <button type="button" onClick={() => sposta(-1)} aria-label={t.precedente}>‹</button>
          <span className="db-lightbox-didascalia">
            {corrente.didascalia} <span className="db-lightbox-contatore">{indice + 1} / {foto.length}</span>
          </span>
          <button type="button" onClick={() => sposta(1)} aria-label={t.successiva}>›</button>
        </div>
      </>}
    </dialog>
  </>
}
