import type { Evento } from '@/lib/tipi'

export function FormEvento({
  evento,
  azione,
}: {
  evento: Evento | null
  azione: (formData: FormData) => Promise<void>
}) {
  return (
    <form action={azione}>
      {evento && <input type="hidden" name="id" value={evento.id} />}
      <p>
        <label>
          Titolo
          <input name="titolo" defaultValue={evento?.titolo ?? ''} required />
        </label>
      </p>
      <p>
        <label>
          Data e ora
          <input type="datetime-local" name="dataOra" defaultValue={evento?.dataOra ?? ''} required />
        </label>
      </p>
      <p>
        <label>
          Ora di fine (facoltativa)
          <input type="time" name="oraFine" defaultValue={evento?.oraFine ?? ''} />
        </label>
      </p>
      <p>
        <label>
          <input type="checkbox" name="settimanale" defaultChecked={evento?.settimanale ?? false} /> Si ripete ogni
          settimana, nello stesso giorno e alla stessa ora
        </label>
      </p>
      <p>
        <label>
          Descrizione (facoltativa)
          <textarea name="descrizione" defaultValue={evento?.descrizione ?? ''} rows={3} />
        </label>
      </p>
      {evento?.immagine && (
        <p>
          Immagine attuale: <img src={`/uploads/${evento.immagine}`} alt="" style={{ height: 80 }} />{' '}
          <label>
            <input type="checkbox" name="rimuoviImmagine" /> Rimuovi immagine
          </label>
        </p>
      )}
      <p>
        <label>
          {evento?.immagine ? 'Sostituisci immagine' : 'Immagine (facoltativa)'}
          <input type="file" name="immagine" accept="image/*" />
        </label>
      </p>
      <button>Salva</button>
    </form>
  )
}
