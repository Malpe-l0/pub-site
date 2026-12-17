import { richiediAdmin } from '@/lib/auth'
import { getImpostazioni } from '@/lib/dati'
import { OrariEditor } from '@/components/admin/OrariEditor'
import { salvaImpostazioni } from './azioni'
import { Submit } from '@/components/admin/Submit'

export default async function PaginaImpostazioni({
  searchParams,
}: {
  searchParams: Promise<{ salvato?: string }>
}) {
  await richiediAdmin('owner')
  const impostazioni = getImpostazioni()
  const { salvato } = await searchParams
  const legale = impostazioni.legale

  return (
    <>
      <h1>Informazioni del locale</h1>
      <p>Nome, contatti e orari che i clienti trovano sul sito.</p>
      {salvato && <p role="status">Salvato.</p>}
      <form action={salvaImpostazioni}>
        <h2>Presentazione</h2>
        <p>
          <label>
            Nome del pub
            <input name="nomePub" defaultValue={impostazioni.nomePub} required />
          </label>
        </p>
        <p>
          <label>
            Descrizione breve
            <textarea name="descrizione" defaultValue={impostazioni.descrizione} rows={3} />
          </label>
        </p>
        <h2>Contatti e indirizzo</h2>
        <p>
          <label>
            Indirizzo
            <input name="indirizzo" defaultValue={impostazioni.indirizzo} />
          </label>
        </p>
        <p>
          <label>
            Telefono
            <input name="telefono" defaultValue={impostazioni.telefono} />
          </label>
        </p>
        <p>
          <label>
            Email
            <input type="email" name="email" defaultValue={impostazioni.email} />
          </label>
        </p>
        <p>
          <label>
            Pagina Facebook (link)
            <input type="url" name="facebook" defaultValue={impostazioni.facebook} />
          </label>
        </p>
        <p>
          <label>
            Profilo Instagram (link)
            <input type="url" name="instagram" defaultValue={impostazioni.instagram} />
          </label>
        </p>
        <h2>Dati legali</h2>
        <p>Compaiono nel piede pagina di ogni pagina e nelle pagine Privacy e Cookie. La Partita IVA in home page è obbligatoria (art. 35 DPR 633/1972).</p>
        <p>
          <label>
            Ragione sociale (es. Rossi Mario, oppure da Baffo S.r.l.)
            <input name="ragioneSociale" defaultValue={legale.ragioneSociale} />
          </label>
        </p>
        <p>
          <label>
            Partita IVA
            <input name="partitaIva" defaultValue={legale.partitaIva} inputMode="numeric" maxLength={16} />
          </label>
        </p>
        <p>
          <label>
            Sede legale (se diversa dal locale)
            <input name="sedeLegale" defaultValue={legale.sedeLegale} />
          </label>
        </p>
        <p>
          <label>
            Numero REA (solo società, es. BO-123456)
            <input name="rea" defaultValue={legale.rea} />
          </label>
        </p>
        <p>
          <label>
            Capitale sociale versato (solo S.r.l., es. € 10.000,00 i.v.)
            <input name="capitaleSociale" defaultValue={legale.capitaleSociale} />
          </label>
        </p>
        <p>
          <label>
            Email per le richieste sulla privacy
            <input name="emailPrivacy" defaultValue={legale.emailPrivacy} type="email" />
          </label>
        </p>
        <p>
          <label>
            Fornitore di hosting del sito (es. Hetzner Online GmbH)
            <input name="hosting" defaultValue={legale.hosting} />
          </label>
        </p>
        <h2>Statistiche</h2>
        <p>Con un ID impostato, il sito mostra il banner dei cookie e carica Google Analytics solo per chi accetta. Lascia vuoto per non usare Google Analytics.</p>
        <p>
          <label>
            ID di misurazione Google Analytics (G-…)
            <input name="gaId" defaultValue={legale.gaId} pattern="G-[A-Za-z0-9]{4,15}" autoComplete="off" />
          </label>
        </p>
        <OrariEditor iniziali={impostazioni.orari} />
        <fieldset>
          <legend>Struttura del sito</legend>
          <p>
            <label>
              <input
                type="radio"
                name="stileSito"
                value="multipagina"
                defaultChecked={impostazioni.stileSito === 'multipagina'}
              />{' '}
              Multipagina — menu e galleria su pagine separate
            </label>
          </p>
          <p>
            <label>
              <input
                type="radio"
                name="stileSito"
                value="onepage"
                defaultChecked={impostazioni.stileSito === 'onepage'}
              />{' '}
              Pagina unica — tutto in home, la barra in alto scorre alle sezioni
            </label>
          </p>
        </fieldset>
        <Submit>Salva informazioni</Submit>
      </form>
    </>
  )
}
