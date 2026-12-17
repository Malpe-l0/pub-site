import Link from 'next/link'
import { richiediAdmin } from '@/lib/auth'
import { getMenuCompleto } from '@/lib/dati'
import {
  creaCategoria,
  aggiornaCategoria,
  eliminaCategoria,
  impostaDisponibile,
  eliminaVoce,
} from './azioni'

export default async function PaginaMenuAdmin() {
  await richiediAdmin()
  const categorie = getMenuCompleto()
  const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })

  return (
    <>
      <h1>Menu</h1>

      <details className="mb-2">
        <summary>+ Nuova categoria</summary>
        <form action={creaCategoria}>
          <label>
            Nome
            <input name="nome" placeholder="Es. Birre alla spina" required />
          </label>
          <label>
            Posizione (numero basso = più in alto)
            <input type="number" name="ordine" defaultValue={categorie.length} />
          </label>
          <label>
            <input type="checkbox" name="bevanda" /> È una categoria di bevande (sul sito va a destra)
          </label>
          <label>
            Filtro sul sito (facoltativo: categorie con lo stesso filtro si vedono insieme)
            <input name="gruppo" maxLength={60} placeholder="Es. Ciabatte & Pinse" />
          </label>
          <label>
            Nota sotto il titolo (facoltativa)
            <input name="nota" maxLength={200} placeholder="Es. Calice — bottiglia" />
          </label>
          <button>Crea categoria</button>
        </form>
      </details>

      {categorie.map((categoria) => (
        <section key={categoria.id} aria-labelledby={`categoria-${categoria.id}`} className="mt-10">
          <h2 id={`categoria-${categoria.id}`}>{categoria.nome}{categoria.gruppo && categoria.gruppo !== categoria.nome && ` · filtro “${categoria.gruppo}”`}{categoria.bevanda && ' · bevande'}</h2>

          {categoria.voci.length === 0 ? (
            <p>Nessuna voce.</p>
          ) : (
            <ul>
              {categoria.voci.map((voce) => (
                <li key={voce.id} className="admin-voce">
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
                      <input
                        type="hidden"
                        name="disponibile"
                        value={voce.disponibile ? '0' : '1'}
                      />
                      <button className="secondario">
                        {voce.disponibile ? 'Nascondi' : 'Mostra'}
                      </button>
                    </form>
                    <details className="pericolo admin-voce-elimina">
                      <summary>Elimina</summary>
                      <form action={eliminaVoce}>
                        <input type="hidden" name="id" value={voce.id} />
                        <button>Conferma eliminazione di “{voce.nome}”</button>
                      </form>
                    </details>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <p>
            <Link href={`/admin/menu/voce/nuova?categoria=${categoria.id}`}>
              + Nuova voce in {categoria.nome}
            </Link>
          </p>

          <details>
            <summary>Rinomina o sposta la categoria</summary>
            <form action={aggiornaCategoria}>
              <input type="hidden" name="id" value={categoria.id} />
              <label>
                Nome categoria
                <input name="nome" defaultValue={categoria.nome} required />
              </label>
              <label>
                Posizione (numero basso = più in alto)
                <input type="number" name="ordine" defaultValue={categoria.ordine} />
              </label>
              <label>
                <input type="checkbox" name="bevanda" defaultChecked={categoria.bevanda} /> È una categoria di
                bevande (sul sito va a destra)
              </label>
              <label>
                Filtro sul sito (facoltativo: categorie con lo stesso filtro si vedono insieme)
                <input name="gruppo" maxLength={60} defaultValue={categoria.gruppo} placeholder="Es. Ciabatte & Pinse" />
              </label>
              <label>
                Nota sotto il titolo (facoltativa)
                <input name="nota" maxLength={200} defaultValue={categoria.nota} placeholder="Es. Calice — bottiglia" />
              </label>
              <button>Salva</button>
            </form>
          </details>
          <details className="pericolo">
            <summary>Elimina categoria (con tutte le sue voci)</summary>
            <form action={eliminaCategoria}>
              <input type="hidden" name="id" value={categoria.id} />
              <button>Conferma eliminazione di “{categoria.nome}”</button>
            </form>
          </details>
        </section>
      ))}
    </>
  )
}
