'use server'

import { redirect } from 'next/navigation'
import { richiediAdmin, registraAudit } from '@/lib/auth'
import { db } from '@/lib/db'
import { getVoceMenu } from '@/lib/dati'
import { eliminaFoto, fileDaForm } from '@/lib/upload'
import { testo, numero, prezzo } from '@/lib/form'

// --- Categorie ---

function tipoCategoria(formData: FormData) {
  return formData.get('tipo') === 'bevande' ? 'bevande' : 'cibo'
}

export async function creaCategoria(formData: FormData) {
  const amministratore = await richiediAdmin()
  const nome = testo(formData, 'nome')
  if (nome) {
    db.prepare('INSERT INTO categorie (nome, ordine, tipo) VALUES (?, ?, ?)').run(
      nome,
      numero(formData, 'ordine'),
      tipoCategoria(formData)
    )
  }
  registraAudit('menu.creaCategoria', amministratore.id)
  redirect('/admin/menu')
}

export async function aggiornaCategoria(formData: FormData) {
  const amministratore = await richiediAdmin()
  const nome = testo(formData, 'nome')
  if (nome) {
    db.prepare('UPDATE categorie SET nome = ?, ordine = ?, tipo = ? WHERE id = ?').run(
      nome,
      numero(formData, 'ordine'),
      tipoCategoria(formData),
      numero(formData, 'id')
    )
  }
  registraAudit('menu.aggiornaCategoria', amministratore.id)
  redirect('/admin/menu')
}

export async function eliminaCategoria(formData: FormData) {
  const amministratore = await richiediAdmin()
  const id = numero(formData, 'id')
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
  const foto = await fileDaForm(formData, 'foto', 800, null)

  db.prepare(
    `INSERT INTO voci_menu (nome, descrizione, prezzo_centesimi, categoria_id, disponibile, ordine, foto)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    nome,
    testo(formData, 'descrizione'),
    prezzoCentesimi,
    numero(formData, 'categoriaId'),
    formData.get('disponibile') === 'on' ? 1 : 0,
    numero(formData, 'ordine'),
    foto
  )
  registraAudit('menu.creaVoce', amministratore.id)
  redirect('/admin/menu')
}

export async function aggiornaVoce(formData: FormData) {
  const amministratore = await richiediAdmin()
  const id = numero(formData, 'id')
  const esistente = getVoceMenu(id)
  const nome = testo(formData, 'nome')
  if (!esistente || !nome) redirect('/admin/menu')

  const prezzoCentesimi = prezzo(formData)
  const foto = await fileDaForm(formData, 'foto', 800, esistente.foto)

  db.prepare(
    `UPDATE voci_menu
     SET nome = ?, descrizione = ?, prezzo_centesimi = ?, categoria_id = ?,
         disponibile = ?, ordine = ?, foto = ?
     WHERE id = ?`
  ).run(
    nome,
    testo(formData, 'descrizione'),
    prezzoCentesimi,
    numero(formData, 'categoriaId'),
    formData.get('disponibile') === 'on' ? 1 : 0,
    numero(formData, 'ordine'),
    foto,
    id
  )
  registraAudit('menu.aggiornaVoce', amministratore.id)
  redirect('/admin/menu')
}

export async function impostaDisponibile(formData: FormData) {
  const amministratore = await richiediAdmin()
  db.prepare('UPDATE voci_menu SET disponibile = ? WHERE id = ?').run(
    formData.get('disponibile') === '1' ? 1 : 0,
    numero(formData, 'id')
  )
  registraAudit('menu.impostaDisponibile', amministratore.id)
  redirect('/admin/menu')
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
  redirect('/admin/menu')
}
