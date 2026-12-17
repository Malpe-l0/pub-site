'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { richiediAdmin, registraAudit } from '@/lib/auth'
import { db } from '@/lib/db'
import { getVoceMenu } from '@/lib/dati'
import { eliminaFoto, fileDaForm } from '@/lib/upload'
import { testo, numero, prezzo, prezzoFacoltativo } from '@/lib/form'
import { spostaInLista, filtroScelto, confermaNome, type Direzione } from '@/lib/menu-ordine'

const ancora = (categoriaId: number) => `/admin/menu#categoria-${categoriaId}`

/** Torna alla pagina Menu. Con l'ancora (#categoria-…) l'URL può restare lo stesso: serve rileggere i dati. */
function torna(url: string): never {
  revalidatePath('/admin/menu')
  redirect(url)
}

function prossimaPosizione(sql: string, ...parametri: number[]): number {
  const riga = db.prepare(sql).get(...parametri) as { massimo: number | null }
  return (riga.massimo ?? -1) + 1
}

function direzione(formData: FormData): Direzione {
  return formData.get('direzione') === 'su' ? 'su' : 'giu'
}

/** Riscrive le posizioni 0, 1, 2… nell'ordine dato: le frecce non dipendono dai numeri vecchi. */
function salvaOrdine(tabella: 'categorie' | 'voci_menu', ids: number[]) {
  const aggiorna = db.prepare(`UPDATE ${tabella} SET ordine = ? WHERE id = ?`)
  db.transaction(() => ids.forEach((id, i) => aggiorna.run(i, id)))()
}

// --- Categorie ---

export async function creaCategoria(formData: FormData) {
  const amministratore = await richiediAdmin()
  const nome = testo(formData, 'nome')
  if (nome) {
    const { lastInsertRowid } = db
      .prepare('INSERT INTO categorie (nome, ordine, bevanda, gruppo, nota) VALUES (?, ?, ?, ?, ?)')
      .run(
        nome,
        prossimaPosizione('SELECT MAX(ordine) AS massimo FROM categorie'),
        formData.get('bevanda') === 'on' ? 1 : 0,
        filtroScelto(testo(formData, 'gruppo', 60), testo(formData, 'gruppoNuovo', 60)),
        testo(formData, 'nota', 200)
      )
    registraAudit('menu.creaCategoria', amministratore.id)
    torna(ancora(Number(lastInsertRowid)))
  }
  redirect('/admin/menu')
}

export async function aggiornaCategoria(formData: FormData) {
  const amministratore = await richiediAdmin()
  const id = numero(formData, 'id')
  const nome = testo(formData, 'nome')
  if (nome) {
    db.prepare('UPDATE categorie SET nome = ?, bevanda = ?, gruppo = ?, nota = ? WHERE id = ?').run(
      nome,
      formData.get('bevanda') === 'on' ? 1 : 0,
      filtroScelto(testo(formData, 'gruppo', 60), testo(formData, 'gruppoNuovo', 60)),
      testo(formData, 'nota', 200),
      id
    )
  }
  registraAudit('menu.aggiornaCategoria', amministratore.id)
  torna(`/admin/menu?salvata=${id}#categoria-${id}`)
}

export async function spostaCategoria(formData: FormData) {
  const amministratore = await richiediAdmin()
  const id = numero(formData, 'id')
  const ids = (db.prepare('SELECT id FROM categorie ORDER BY ordine, nome').all() as { id: number }[]).map((r) => r.id)
  salvaOrdine('categorie', spostaInLista(ids, id, direzione(formData)))
  registraAudit('menu.spostaCategoria', amministratore.id)
  torna(ancora(id))
}

export async function eliminaCategoria(formData: FormData) {
  const amministratore = await richiediAdmin()
  const id = numero(formData, 'id')
  const categoria = db.prepare('SELECT nome FROM categorie WHERE id = ?').get(id) as { nome: string } | undefined
  if (!categoria) redirect('/admin/menu')
  if (!confermaNome(testo(formData, 'conferma', 200), categoria.nome)) {
    torna(`/admin/menu?errore=conferma&categoria=${id}#categoria-${id}`)
  }
  // Elimina anche i file delle foto delle voci (la riga sparisce col CASCADE).
  const foto = db
    .prepare('SELECT foto FROM voci_menu WHERE categoria_id = ? AND foto IS NOT NULL')
    .all(id) as { foto: string }[]
  for (const f of foto) await eliminaFoto(f.foto)
  db.prepare('DELETE FROM categorie WHERE id = ?').run(id)
  registraAudit('menu.eliminaCategoria', amministratore.id)
  redirect('/admin/menu')
}

// --- Voci ---

export async function creaVoce(formData: FormData) {
  const amministratore = await richiediAdmin()
  const nome = testo(formData, 'nome')
  if (!nome) redirect('/admin/menu')

  const prezzoCentesimi = prezzo(formData)
  const prezzo2Centesimi = prezzoFacoltativo(formData, 'prezzo2')
  const categoriaId = numero(formData, 'categoriaId')
  const foto = await fileDaForm(formData, 'foto', 800, null)

  db.prepare(
    `INSERT INTO voci_menu (nome, descrizione, prezzo_centesimi, prezzo2_centesimi, categoria_id, disponibile, ordine, foto)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    nome,
    testo(formData, 'descrizione'),
    prezzoCentesimi,
    prezzo2Centesimi,
    categoriaId,
    formData.get('disponibile') === 'on' ? 1 : 0,
    // Le voci nuove vanno in fondo alla categoria; l'ordine si cambia con le frecce.
    prossimaPosizione('SELECT MAX(ordine) AS massimo FROM voci_menu WHERE categoria_id = ?', categoriaId),
    foto
  )
  registraAudit('menu.creaVoce', amministratore.id)
  torna(ancora(categoriaId))
}

export async function aggiornaVoce(formData: FormData) {
  const amministratore = await richiediAdmin()
  const id = numero(formData, 'id')
  const esistente = getVoceMenu(id)
  const nome = testo(formData, 'nome')
  if (!esistente || !nome) redirect('/admin/menu')

  const prezzoCentesimi = prezzo(formData)
  const prezzo2Centesimi = prezzoFacoltativo(formData, 'prezzo2')
  const foto = await fileDaForm(formData, 'foto', 800, esistente.foto)
  const categoriaId = numero(formData, 'categoriaId')
  // Stessa posizione se resta nella sua categoria, altrimenti in fondo alla nuova.
  const ordine =
    categoriaId === esistente.categoriaId
      ? esistente.ordine
      : prossimaPosizione('SELECT MAX(ordine) AS massimo FROM voci_menu WHERE categoria_id = ?', categoriaId)

  db.prepare(
    `UPDATE voci_menu
     SET nome = ?, descrizione = ?, prezzo_centesimi = ?, prezzo2_centesimi = ?, categoria_id = ?,
         disponibile = ?, ordine = ?, foto = ?
     WHERE id = ?`
  ).run(
    nome,
    testo(formData, 'descrizione'),
    prezzoCentesimi,
    prezzo2Centesimi,
    categoriaId,
    formData.get('disponibile') === 'on' ? 1 : 0,
    ordine,
    foto,
    id
  )
  registraAudit('menu.aggiornaVoce', amministratore.id)
  torna(ancora(categoriaId))
}

export async function spostaVoce(formData: FormData) {
  const amministratore = await richiediAdmin()
  const voce = getVoceMenu(numero(formData, 'id'))
  if (!voce) redirect('/admin/menu')
  const ids = (
    db.prepare('SELECT id FROM voci_menu WHERE categoria_id = ? ORDER BY ordine, nome').all(voce.categoriaId) as { id: number }[]
  ).map((r) => r.id)
  salvaOrdine('voci_menu', spostaInLista(ids, voce.id, direzione(formData)))
  registraAudit('menu.spostaVoce', amministratore.id)
  torna(ancora(voce.categoriaId))
}

export async function impostaDisponibile(formData: FormData) {
  const amministratore = await richiediAdmin()
  const voce = getVoceMenu(numero(formData, 'id'))
  if (!voce) redirect('/admin/menu')
  db.prepare('UPDATE voci_menu SET disponibile = ? WHERE id = ?').run(formData.get('disponibile') === '1' ? 1 : 0, voce.id)
  registraAudit('menu.impostaDisponibile', amministratore.id)
  torna(ancora(voce.categoriaId))
}

export async function eliminaVoce(formData: FormData) {
  const amministratore = await richiediAdmin()
  const id = numero(formData, 'id')
  const voce = getVoceMenu(id)
  if (voce) {
    await eliminaFoto(voce.foto)
    db.prepare('DELETE FROM voci_menu WHERE id = ?').run(id)
  }
  registraAudit('menu.eliminaVoce', amministratore.id)
  torna(voce ? ancora(voce.categoriaId) : '/admin/menu')
}
