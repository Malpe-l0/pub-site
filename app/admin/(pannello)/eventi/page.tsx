import Link from 'next/link'
import { richiediAdmin } from '@/lib/auth'
import { getEventi } from '@/lib/dati'
import { adessoInItalia, formattaDataOra } from '@/lib/dataora'
import { eliminaEvento } from './azioni'
import { Submit } from '@/components/admin/Submit'

export default async function PaginaEventiAdmin() {
  await richiediAdmin()
  const eventi = getEventi()
  const adesso = adessoInItalia()

  return (
    <>
      <h1>Eventi</h1>
      <p>
        Gli eventi con data futura compaiono in home; quelli passati spariscono da soli (qui
        restano, per riusarli).
      </p>
      <p>
        <Link href="/admin/eventi/nuovo">+ Nuovo evento</Link>
      </p>
      {eventi.length === 0 ? (
        <p>Nessun evento inserito.</p>
      ) : (
        <ul>
          {eventi.map((evento) => (
            <li key={evento.id} className="admin-voce">
              <span className="admin-voce-testo">
                <span className="admin-voce-nome">{evento.titolo}</span>
                <span className="admin-voce-prezzo">{formattaDataOra(evento.dataOra)}</span>
                {evento.settimanale ? <span className="admin-badge">Ogni settimana</span> : evento.dataOra < adesso && <span className="admin-badge">Passato, non visibile sul sito</span>}
              </span>
              <div className="admin-voce-azioni due">
                <Link href={`/admin/eventi/${evento.id}`} className="admin-button secondario">Modifica</Link>
                <details className="pericolo admin-popover-elimina">
                  <summary>Elimina</summary>
                  <form action={eliminaEvento}>
                    <input type="hidden" name="id" value={evento.id} />
                    <Submit pending="Eliminazione…">Conferma eliminazione di “{evento.titolo}”</Submit>
                  </form>
                </details>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
