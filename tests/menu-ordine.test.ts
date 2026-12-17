import test from 'node:test'
import assert from 'node:assert/strict'
import { spostaInLista, filtroScelto, filtriEsistenti, confermaNome } from '../lib/menu-ordine.ts'

test('le frecce spostano di un posto e si fermano agli estremi', () => {
  assert.deepEqual(spostaInLista([1, 2, 3], 2, 'su'), [2, 1, 3])
  assert.deepEqual(spostaInLista([1, 2, 3], 2, 'giu'), [1, 3, 2])
  assert.deepEqual(spostaInLista([1, 2, 3], 1, 'su'), [1, 2, 3])
  assert.deepEqual(spostaInLista([1, 2, 3], 3, 'giu'), [1, 2, 3])
  assert.deepEqual(spostaInLista([1, 2, 3], 9, 'su'), [1, 2, 3])
})

test('il nuovo filtro vince sulla scelta dall’elenco', () => {
  assert.equal(filtroScelto('Ciabatte & Pinse', ''), 'Ciabatte & Pinse')
  assert.equal(filtroScelto('Ciabatte & Pinse', '  Birre   artigianali '), 'Birre artigianali')
  assert.equal(filtroScelto('', ''), '')
})

test('i filtri esistenti sono unici e in ordine', () => {
  assert.deepEqual(filtriEsistenti(['Pinse', '', 'birre', 'Birre', ' Pinse ']), ['birre', 'Pinse'])
})

test('la conferma di eliminazione richiede il nome della categoria', () => {
  assert.equal(confermaNome(' hamburger ', 'Hamburger'), true)
  assert.equal(confermaNome('Hambur', 'Hamburger'), false)
  assert.equal(confermaNome('', ''), false)
})
