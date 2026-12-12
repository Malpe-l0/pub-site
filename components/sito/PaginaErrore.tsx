import { BoccaleRovesciato } from './BoccaleRovesciato'

/** Contenuto comune delle pagine di errore: il boccale, il codice, il titolo, il testo e le azioni. */
export function PaginaErrore({ codice, titolo, testo, etichetta, children }: {
  codice?: string
  titolo: string
  testo: string
  etichetta: string
  children: React.ReactNode
}) {
  return (
    <main id="contenuto" className="db-errore" tabIndex={-1}>
      <BoccaleRovesciato etichetta={etichetta} />
      {codice && <p className="db-errore-codice">{codice}</p>}
      <h1>{titolo}</h1>
      <p className="db-errore-testo">{testo}</p>
      <div className="db-errore-azioni">{children}</div>
    </main>
  )
}
