'use client'

import { useEffect, useRef } from 'react'

const CHIAVE_STORAGE = 'popup-avviso-chiuso'

/**
 * Avviso del pannello (Popup), con l'aspetto del Modal del design. Usa il
 * <dialog> nativo: overlay, centratura, focus e chiusura con Esc li gestisce il
 * browser. Una volta chiuso non riappare nella stessa sessione di navigazione,
 * ma un avviso con testo diverso viene mostrato di nuovo.
 */
export function Popup({
  titolo,
  messaggio,
  testoChiudi,
}: {
  titolo: string
  messaggio?: string
  testoChiudi: string
}) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const chiave = `${titolo}|${messaggio ?? ''}`

  useEffect(() => {
    const d = dialogo.current
    if (d && sessionStorage.getItem(CHIAVE_STORAGE) !== chiave) {
      d.showModal()
      // showModal mette il focus sulla ×, che apparirebbe selezionata come se ci
      // si fosse arrivati col Tab: lo spostiamo sulla finestra stessa.
      // Il Tab porta comunque alla × ed Esc chiude come prima.
      d.focus()
    }
  }, [chiave])

  const ricordaChiusura = () => sessionStorage.setItem(CHIAVE_STORAGE, chiave)

  return (
    <dialog
      ref={dialogo}
      tabIndex={-1}
      className="db-popup"
      onClose={ricordaChiusura}
      onClick={(e) => { if (e.target === dialogo.current) dialogo.current?.close() }}
      aria-labelledby="popup-titolo"
    >
      <div className="db-popup-box">
        <form method="dialog">
          <button type="submit" className="db-popup-chiudi" aria-label={testoChiudi}>×</button>
        </form>
        <h2 id="popup-titolo">{titolo}</h2>
        {messaggio && <p style={{ whiteSpace: 'pre-line' }}>{messaggio}</p>}
      </div>
    </dialog>
  )
}
