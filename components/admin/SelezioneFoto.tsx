'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Submit } from './Submit'

/**
 * Barra per la selezione multipla delle foto. Le caselle sulle singole foto
 * appartengono a questo modulo tramite l'attributo `form`, così restano accanto
 * all'immagine senza annidare i moduli di modifica di ciascuna foto.
 */
export function SelezioneFoto({ formId, totale, azione }: { formId: string; totale: number; azione: (formData: FormData) => Promise<void> }) {
  const [selezionate, setSelezionate] = useState(0)
  const [conferma, setConferma] = useState(false)
  const tutte = useRef<HTMLInputElement>(null)
  const caselle = useCallback(
    () => [...document.querySelectorAll<HTMLInputElement>(`input[type="checkbox"][name="id"][form="${formId}"]`)],
    [formId]
  )
  const aggiorna = useCallback(() => {
    const lista = caselle()
    const n = lista.filter((c) => c.checked).length
    setSelezionate(n)
    if (!n) setConferma(false)
    if (tutte.current) tutte.current.indeterminate = n > 0 && n < lista.length
  }, [caselle])
  useEffect(() => {
    const onChange = (e: Event) => {
      const t = e.target
      if (t instanceof HTMLInputElement && t.getAttribute('form') === formId) aggiorna()
    }
    document.addEventListener('change', onChange)
    return () => document.removeEventListener('change', onChange)
  }, [aggiorna, formId])
  const selezionaTutte = (valore: boolean) => {
    for (const c of caselle()) c.checked = valore
    aggiorna()
  }
  const etichetta = selezionate === 1 ? '1 foto' : `${selezionate} foto`
  return (
    <form id={formId} action={azione} className="admin-selection-bar" autoComplete="off" aria-label="Selezione multipla delle foto">
      <label className="admin-selection-all">
        <input
          ref={tutte}
          type="checkbox"
          autoComplete="off"
          checked={totale > 0 && selezionate === totale}
          onChange={(e) => selezionaTutte(e.target.checked)}
        />{' '}
        Seleziona tutte
      </label>
      <span className="admin-selection-count" aria-live="polite">
        {selezionate === 1 ? '1 foto selezionata' : selezionate ? `${etichetta} selezionate` : 'Nessuna foto selezionata'}
      </span>
      {!conferma ? (
        <button type="button" className="admin-danger-button" disabled={!selezionate} onClick={() => setConferma(true)}>
          Elimina selezionate
        </button>
      ) : (
        <div className="admin-selection-confirm" role="alert">
          <p>
            Vuoi eliminare {etichetta}? Spariranno dalla galleria del sito e non potrai recuperarle.
          </p>
          <div>
            <Submit className="admin-danger-button" pending="Eliminazione…">
              Elimina {etichetta}
            </Submit>
            <button type="button" className="secondario" onClick={() => setConferma(false)}>
              Annulla
            </button>
          </div>
        </div>
      )}
    </form>
  )
}
