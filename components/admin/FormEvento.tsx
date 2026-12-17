import type { Evento } from '@/lib/tipi'
import { FileConRitaglio } from './FileConRitaglio'
import { Submit } from './Submit'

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
      <fieldset>
        <legend>Tipo di evento</legend>
        <p>
          <label>
            <input type="radio" name="settimanale" value="" defaultChecked={!evento?.settimanale} /> Singolo: una sola
            serata (sul sito sotto la locandina compare la data, per esempio “22 dicembre · 20.30”)
          </label>
        </p>
        <p>
          <label>
            <input type="radio" name="settimanale" value="on" defaultChecked={evento?.settimanale ?? false} /> Ricorrente:
            si ripete ogni settimana nello stesso giorno e alla stessa ora (sul sito compare per esempio “Ogni giovedì · 19.30”)
          </label>
        </p>
      </fieldset>
      <p>
        <label>
          Data e ora (per un evento ricorrente: la prima serata)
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
          <FileConRitaglio name="immagine" accept="image/*" formati={[{ etichetta: 'locandina 4:5', rapporto: 4 / 5 }]} />
        </label>
      </p>
      <Submit>Salva</Submit>
    </form>
  )
}
