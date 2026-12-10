'use server'

import { redirect } from 'next/navigation'
import { richiediAdmin, registraAudit } from '@/lib/auth'
import { db } from '@/lib/db'
import { getEvento } from '@/lib/dati'
import { eliminaFoto, fileDaForm } from '@/lib/upload'
import { testo, numero, dataValida } from '@/lib/form'

function ripetizione(formData: FormData) {
  const oraFine = testo(formData, 'oraFine', 5)
  if (oraFine && !/^([01]\d|2[0-3]):[0-5]\d$/.test(oraFine)) throw new Error('Ora di fine non valida')
  return { settimanale: formData.get('settimanale') === 'on' ? 1 : 0, oraFine }
}

export async function creaEvento(formData: FormData) {
  const amministratore = await richiediAdmin()
  const titolo = testo(formData, 'titolo')
  const dataOra = dataValida(testo(formData, 'dataOra'), true)
  if (!titolo || !dataOra) redirect('/admin/eventi')

  const immagine = await fileDaForm(formData, 'immagine', 1200, null)
  const { settimanale, oraFine } = ripetizione(formData)
  db.prepare(
    'INSERT INTO eventi (titolo, data_ora, descrizione, immagine, settimanale, ora_fine) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(titolo, dataOra, testo(formData, 'descrizione'), immagine, settimanale, oraFine)
  registraAudit('eventi.creaEvento', amministratore.id)
  redirect('/admin/eventi')
}

export async function aggiornaEvento(formData: FormData) {
  const amministratore = await richiediAdmin()
  const id = numero(formData, 'id')
  const esistente = getEvento(id)
  const titolo = testo(formData, 'titolo')
  const dataOra = dataValida(testo(formData, 'dataOra'), true)
  if (!esistente || !titolo || !dataOra) redirect('/admin/eventi')

  const immagine = await fileDaForm(formData, 'immagine', 1200, esistente.immagine)
  const { settimanale, oraFine } = ripetizione(formData)
  db.prepare(
    'UPDATE eventi SET titolo = ?, data_ora = ?, descrizione = ?, immagine = ?, settimanale = ?, ora_fine = ? WHERE id = ?'
  ).run(titolo, dataOra, testo(formData, 'descrizione'), immagine, settimanale, oraFine, id)
  registraAudit('eventi.aggiornaEvento', amministratore.id)
  redirect('/admin/eventi')
}

export async function eliminaEvento(formData: FormData) {
  const amministratore = await richiediAdmin()
  const id = numero(formData, 'id')
  const evento = getEvento(id)
  if (evento) {
    await eliminaFoto(evento.immagine)
    db.prepare('DELETE FROM eventi WHERE id = ?').run(id)
  }
  registraAudit('eventi.eliminaEvento', amministratore.id)
  redirect('/admin/eventi')
}
