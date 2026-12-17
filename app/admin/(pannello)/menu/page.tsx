import Link from 'next/link'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { richiediAdmin } from '@/lib/auth'
import { getMenuCompleto } from '@/lib/dati'
import { filtriEsistenti } from '@/lib/menu-ordine'
import type { Categoria } from '@/lib/tipi'
import { Submit } from '@/components/admin/Submit'
import {
  creaCategoria,
  aggiornaCategoria,
  eliminaCategoria,
  spostaCategoria,
  impostaDisponibile,
  eliminaVoce,
  spostaVoce,
} from './azioni'

const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })

/** Coppia di frecce ↑ ↓: ognuna è un piccolo form, così funziona anche senza JavaScript. */
function Frecce({
  id,
  azione,
  primo,
  ultimo,
  nome,
}: {
  id: number
  azione: (formData: FormData) => Promise<void>
  primo: boolean
  ultimo: boolean
  nome: string
}) {
  return (
    <div className="admin-frecce">
      <form action={azione}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="direzione" value="su" />
        <Submit className="secondario" disabled={primo} aria-label={`Sposta “${nome}” più in alto`} title="Sposta più in alto" pending={null}>
          <ChevronUp aria-hidden size={16} />
        </Submit>
      </form>
      <form action={azione}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="direzione" value="giu" />
        <Submit className="secondario" disabled={ultimo} aria-label={`Sposta “${nome}” più in basso`} title="Sposta più in basso" pending={null}>
          <ChevronDown aria-hidden size={16} />
        </Submit>
      </form>
    </div>
  )
}

/** Campi di una categoria, uguali per "Nuova categoria" e "Impostazioni categoria". */
function CampiCategoria({ categoria, filtri }: { categoria?: Categoria; filtri: string[] }) {
  const opzioni = categoria?.gruppo && !filtri.includes(categoria.gruppo) ? [...filtri, categoria.gruppo] : filtri
  return (
    <>
      <label>
        Nome
        <input name="nome" defaultValue={categoria?.nome} placeholder="Es. Birre alla spina" required />
      </label>

      <fieldset>
        <legend>Dove compare sul sito</legend>
        <label>
          <input type="radio" name="bevanda" value="" defaultChecked={!categoria?.bevanda} /> Cibo: tra i filtri di sinistra
        </label>
        <label>
          <input type="radio" name="bevanda" value="on" defaultChecked={categoria?.bevanda ?? false} /> Bevande: tra i filtri di destra
        </label>
      </fieldset>

      <fieldset>
        <legend>Filtro sul sito</legend>
        <p className="admin-help">
          Sul sito ogni filtro è un pulsante. Le categorie con lo stesso filtro si vedono insieme (es. Ciabatte e Pinse sotto
          «Ciabatte &amp; Pinse»). Senza filtro, il pulsante usa il nome della categoria.
        </p>
        <label>
          Scegli un filtro esistente
          <select name="gruppo" defaultValue={categoria?.gruppo ?? ''}>
            <option value="">Nessuno: usa il nome della categoria</option>
            {opzioni.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </label>
        <label>
          Oppure crea un nuovo filtro
          <input name="gruppoNuovo" maxLength={60} placeholder="Lascia vuoto per usare la scelta qui sopra" />
        </label>
      </fieldset>

      <label>
        Nota sotto il titolo (facoltativa)
        <input name="nota" maxLength={200} defaultValue={categoria?.nota} placeholder="Es. Calice — bottiglia" />
      </label>
      <p className="admin-help">Compare in piccolo sotto il nome della categoria, sul sito.</p>
    </>
  )
}

export default async function PaginaMenuAdmin({
  searchParams,
}: {
  searchParams: Promise<{ impostazioni?: string; salvata?: string; errore?: string; categoria?: string }>
}) {
  await richiediAdmin()
  const q = await searchParams
  const categorie = getMenuCompleto()
  const filtri = filtriEsistenti(categorie.map((c) => c.gruppo))
  const aperta = Number(q.impostazioni)
  const salvata = Number(q.salvata)
  const erroreConferma = q.errore === 'conferma' ? Number(q.categoria) : 0

  return (
    <>
      <div className="admin-page-heading">
        <h1>Menu</h1>
        <p>
          Il menu è diviso in categorie (es. Hamburger, Birre). Ogni categoria ha le sue voci. Usa le frecce ↑ ↓ per
          cambiare l’ordine in cui compaiono sul sito.
        </p>
      </div>

      <nav className="admin-anchor-nav" aria-label="Categorie del menu">
        {categorie.map((c) => (
          <a key={c.id} href={`#categoria-${c.id}`}>
            {c.nome}
          </a>
        ))}
        <a href="#nuova-categoria">+ Nuova categoria</a>
      </nav>

      {categorie.length === 0 && <p>Nessuna categoria. Inizia creandone una qui sotto.</p>}

      {categorie.map((categoria, indice) => {
        const nascoste = categoria.voci.filter((v) => !v.disponibile).length
        const filtro = categoria.gruppo || categoria.nome
        return (
          <section key={categoria.id} id={`categoria-${categoria.id}`} aria-labelledby={`titolo-${categoria.id}`} className="admin-categoria">
            <header className="admin-categoria-testa">
              <Frecce
                id={categoria.id}
                azione={spostaCategoria}
                primo={indice === 0}
                ultimo={indice === categorie.length - 1}
                nome={categoria.nome}
              />
              <div className="admin-categoria-titolo">
                <h2 id={`titolo-${categoria.id}`}>{categoria.nome}</h2>
                <div className="admin-categoria-badge">
                  <span className="admin-badge">{categoria.voci.length === 1 ? '1 voce' : `${categoria.voci.length} voci`}</span>
                  {nascoste > 0 && <span className="admin-badge warning">{nascoste === 1 ? '1 nascosta' : `${nascoste} nascoste`}</span>}
                  <span className="admin-badge">{categoria.bevanda ? 'Bevande' : 'Cibo'}</span>
                  <span className="admin-badge">Filtro: {filtro}</span>
                </div>
                {categoria.nota && <p className="admin-help admin-categoria-nota">Nota sul sito: “{categoria.nota}”</p>}
              </div>
              <div className="admin-categoria-azioni">
                <Link
                  href={aperta === categoria.id ? `/admin/menu#categoria-${categoria.id}` : `/admin/menu?impostazioni=${categoria.id}#categoria-${categoria.id}`}
                  className="admin-button secondario"
                  aria-expanded={aperta === categoria.id}
                >
                  Impostazioni
                </Link>
                <Link href={`/admin/menu/voce/nuova?categoria=${categoria.id}`} className="admin-button">
                  + Voce
                </Link>
                <details className="pericolo admin-popover-elimina" open={erroreConferma === categoria.id}>
                  <summary>Elimina</summary>
                  <form action={eliminaCategoria}>
                    <input type="hidden" name="id" value={categoria.id} />
                    <p>
                      Elimini la categoria <strong>{categoria.nome}</strong>
                      {categoria.voci.length > 0 && (
                        <>
                          {' '}
                          e <strong>{categoria.voci.length === 1 ? 'la sua voce' : `tutte le sue ${categoria.voci.length} voci`}</strong>
                        </>
                      )}
                      . Non si può annullare.
                    </p>
                    <label>
                      Per confermare scrivi «{categoria.nome}»
                      <input name="conferma" required autoComplete="off" />
                    </label>
                    <Submit pending="Eliminazione…">Elimina definitivamente</Submit>
                  </form>
                </details>
              </div>
            </header>

            {erroreConferma === categoria.id && (
              <p role="alert">Il nome scritto non corrisponde: la categoria non è stata eliminata.</p>
            )}
            {salvata === categoria.id && <p role="status">Impostazioni della categoria salvate.</p>}

            {aperta === categoria.id && (
              <div className="admin-panel admin-categoria-impostazioni">
                <h3>Impostazioni categoria</h3>
                <form action={aggiornaCategoria}>
                  <input type="hidden" name="id" value={categoria.id} />
                  <CampiCategoria categoria={categoria} filtri={filtri} />
                  <div className="admin-actions">
                    <Submit>Salva</Submit>
                    <Link href={`/admin/menu#categoria-${categoria.id}`} className="admin-button secondario">
                      Annulla
                    </Link>
                  </div>
                </form>
              </div>
            )}

            {categoria.voci.length === 0 ? (
              <p className="admin-help">
                Nessuna voce. <Link href={`/admin/menu/voce/nuova?categoria=${categoria.id}`}>Aggiungi la prima</Link>.
              </p>
            ) : (
              <ul>
                {categoria.voci.map((voce, i) => (
                  <li key={voce.id} className="admin-voce">
                    <Frecce
                      id={voce.id}
                      azione={spostaVoce}
                      primo={i === 0}
                      ultimo={i === categoria.voci.length - 1}
                      nome={voce.nome}
                    />
                    <span className="admin-voce-testo">
                      <span className="admin-voce-nome">{voce.nome}</span>
                      <span className="admin-voce-prezzo">
                        {euro.format(voce.prezzoCentesimi / 100)}
                        {voce.prezzo2Centesimi !== null && ` / ${euro.format(voce.prezzo2Centesimi / 100)}`}
                      </span>
                      {!voce.disponibile && <span className="admin-badge">Nascosta dal sito</span>}
                    </span>
                    <div className="admin-voce-azioni">
                      <Link href={`/admin/menu/voce/${voce.id}`} className="admin-button secondario">
                        Modifica
                      </Link>
                      <form action={impostaDisponibile}>
                        <input type="hidden" name="id" value={voce.id} />
                        <input type="hidden" name="disponibile" value={voce.disponibile ? '0' : '1'} />
                        <Submit className="secondario" pending="Aggiornamento…">{voce.disponibile ? 'Nascondi' : 'Mostra'}</Submit>
                      </form>
                      <details className="pericolo admin-popover-elimina">
                        <summary>Elimina</summary>
                        <form action={eliminaVoce}>
                          <input type="hidden" name="id" value={voce.id} />
                          <Submit pending="Eliminazione…">Conferma eliminazione di “{voce.nome}”</Submit>
                        </form>
                      </details>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )
      })}

      <section id="nuova-categoria" className="admin-panel admin-nuova-categoria">
        <h2>Nuova categoria</h2>
        <p className="admin-help">Viene aggiunta in fondo al menu: poi puoi spostarla con le frecce.</p>
        <form action={creaCategoria}>
          <CampiCategoria filtri={filtri} />
          <Submit pending="Creazione…">Crea categoria</Submit>
        </form>
      </section>
    </>
  )
}
