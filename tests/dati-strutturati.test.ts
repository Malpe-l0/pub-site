import { test } from 'node:test'
import assert from 'node:assert/strict'
import { giorniDaTesto, indirizzoStrutturato, orarioDaTesto } from '../lib/dati-strutturati.ts'

test('giorni scritti nel pannello → giorni schema.org', () => {
  assert.deepEqual(giorniDaTesto('Lun — Gio'), ['Monday', 'Tuesday', 'Wednesday', 'Thursday'])
  assert.deepEqual(giorniDaTesto('Ven-Sab'), ['Friday', 'Saturday'])
  assert.deepEqual(giorniDaTesto('Dom'), ['Sunday'])
  assert.deepEqual(giorniDaTesto('Lun, Mer e Ven'), ['Monday', 'Wednesday', 'Friday'])
  assert.deepEqual(giorniDaTesto('Sab — Lun'), ['Monday', 'Saturday', 'Sunday'])
  assert.equal(giorniDaTesto('Tutti i giorni')?.length, 7)
  assert.equal(giorniDaTesto('Festivi'), null)
})

test('orari scritti nel pannello → apertura e chiusura', () => {
  assert.deepEqual(orarioDaTesto('19.30 — 02.00'), ['19:30', '02:00'])
  assert.deepEqual(orarioDaTesto('9:00-13:00'), ['09:00', '13:00'])
  assert.equal(orarioDaTesto('Chiuso'), null)
})

test('indirizzo diviso in via, CAP, città e provincia', () => {
  assert.deepEqual(indirizzoStrutturato('Viale Domenico Rivalta, 99/a — 40026 Imola (BO)'), {
    '@type': 'PostalAddress', streetAddress: 'Viale Domenico Rivalta, 99/a', postalCode: '40026',
    addressLocality: 'Imola', addressRegion: 'BO', addressCountry: 'IT',
  })
  assert.equal(indirizzoStrutturato('Piazza Grande').streetAddress, 'Piazza Grande')
})
