/** Mentre una pagina del pannello si carica compare la ruota al posto del contenuto. */
export default function Caricamento() {
  return <div className="admin-attesa" role="status"><span className="admin-ruota" aria-hidden="true" />Caricamento…</div>
}
