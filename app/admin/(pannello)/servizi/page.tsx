import { richiediAdmin } from '@/lib/auth'
import Link from 'next/link'
import { getImpostazioni, getServizi } from '@/lib/dati'
import { creaServizio, aggiornaServizio, impostaAttivo, eliminaServizio } from './azioni'
import { Submit } from '@/components/admin/Submit'

export default async function PaginaServiziAdmin() {
  await richiediAdmin()
  const servizi = getServizi()
  const sezioneAttiva = getImpostazioni().branding.sezioni.servizi

  return (
    <>
      <h1>Servizi</h1>
      <p>Gestisci i servizi e i loro loghi, ad esempio Sky o DAZN. Sul sito compaiono in fondo alla pagina iniziale, sotto gli eventi; senza servizi visibili la sezione non compare.</p>
      {!sezioneAttiva && (
        <div className="admin-notice warning">
          <p>La sezione Servizi è spenta: i servizi non compaiono sul sito. <Link href="/admin/aspetto#sezioni">Accendila in Aspetto e testi</Link>.</p>
        </div>
      )}

      <section aria-label="Nuovo servizio">
        <h2>Nuovo servizio</h2>
        <form action={creaServizio} encType="multipart/form-data">
          <label>
            Nome
            <input name="nome" placeholder="Es. Sky" required />
          </label>
          <label>
            Posizione (1 = il primo)
            <input type="number" name="ordine" defaultValue={servizi.length + 1} min={1} />
          </label>
          <label>
            Logo
            <input type="file" name="logo" accept="image/*" />
          </label>
          <Submit pending="Creazione…">Aggiungi</Submit>
        </form>
      </section>

      {servizi.length === 0 ? (
        <p>Nessun servizio inserito.</p>
      ) : (
        <ul>
          {servizi.map((servizio) => (
            <li key={servizio.id}>
              {servizio.logo && (
                <img src={`/uploads/${servizio.logo}`} alt="" style={{ height: 40 }} />
              )}
              <form id={`servizio-${servizio.id}`} action={aggiornaServizio} encType="multipart/form-data">
                <input type="hidden" name="id" value={servizio.id} />
                <label>
                  Nome
                  <input name="nome" defaultValue={servizio.nome} required />
                </label>
                <label>
                  Posizione (1 = il primo)
                  <input type="number" name="ordine" defaultValue={servizio.ordine + 1} min={1} />
                </label>
                <label>
                  Sostituisci logo
                  <input type="file" name="logo" accept="image/*" />
                </label>
              </form>
              <div className="admin-actions admin-servizio-azioni">
                <Submit form={`servizio-${servizio.id}`}>Salva</Submit>
                <form action={impostaAttivo}>
                  <input type="hidden" name="id" value={servizio.id} />
                  <input type="hidden" name="attivo" value={servizio.attivo ? '0' : '1'} />
                  <Submit className="secondario" pending="Aggiornamento…">{servizio.attivo ? 'Nascondi dal sito' : 'Mostra sul sito'}</Submit>
                </form>
                <details className="pericolo admin-popover-elimina">
                  <summary>Elimina</summary>
                  <form action={eliminaServizio}>
                    <input type="hidden" name="id" value={servizio.id} />
                    <Submit pending="Eliminazione…">Conferma eliminazione di “{servizio.nome}”</Submit>
                  </form>
                </details>
                {!servizio.attivo && <span className="admin-badge">Nascosto dal sito</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
