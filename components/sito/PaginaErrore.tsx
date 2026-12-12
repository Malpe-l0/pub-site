/** Pagina di errore minimale del design: il boccale rovesciato, un titolo, un'azione. */
export function PaginaErrore({ titolo, etichetta, children }: {
  titolo: string
  etichetta: string
  children: React.ReactNode
}) {
  return (
    <main id="contenuto" className="db-errore" tabIndex={-1}>
      {/* eslint-disable-next-line @next/next/no-img-element -- la 404 globale non passa dall'ottimizzazione immagini */}
      <img className="db-boccale" src="/dabaffo/boccale-rovesciato.png" width={1100} height={774} alt={etichetta} />
      <h1>{titolo}</h1>
      <div className="db-errore-azioni">{children}</div>
    </main>
  )
}
