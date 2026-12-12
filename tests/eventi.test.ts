import test from 'node:test'
import assert from 'node:assert/strict'
import { prossimaSerata, quandoEvento } from '../lib/dataora.ts'

test('un evento singolo resta visibile fino alla fine e poi sparisce', () => {
  assert.equal(prossimaSerata('2026-12-18T21:00', false, '', '2026-12-10T12:00'), '2026-12-18T21:00')
  assert.equal(prossimaSerata('2026-12-18T21:00', false, '23:00', '2026-12-18T22:00'), '2026-12-18T21:00')
  assert.equal(prossimaSerata('2026-12-18T21:00', false, '23:00', '2026-12-18T23:30'), null)
  assert.equal(prossimaSerata('2026-12-18T21:00', false, '', '2026-12-18T21:01'), null)
})

test('un evento settimanale passa alla settimana dopo, a mezzanotte compresa', () => {
  // Giovedì 5 novembre 2026, 19:30-22:30
  assert.equal(prossimaSerata('2026-11-05T19:30', true, '22:30', '2026-12-10T12:00'), '2026-12-10T19:30')
  assert.equal(prossimaSerata('2026-11-05T19:30', true, '22:30', '2026-12-10T22:00'), '2026-12-10T19:30')
  assert.equal(prossimaSerata('2026-11-05T19:30', true, '22:30', '2026-12-10T22:31'), '2026-12-17T19:30')
  assert.equal(prossimaSerata('2026-11-05T19:30', true, '02:00', '2026-12-11T01:00'), '2026-12-10T19:30')
  assert.equal(prossimaSerata('2026-12-24T19:30', true, '', '2026-12-10T12:00'), '2026-12-24T19:30')
})

test('la riga quando delle schede evento', () => {
  assert.equal(quandoEvento('2026-11-05T19:30', true, '22:30', 'it'), 'Ogni giovedì · 19.30 — 22.30')
  assert.equal(quandoEvento('2026-12-18T21:00', false, '', 'it'), 'Venerdì 18 dicembre · 21.00')
  assert.equal(quandoEvento('2026-11-05T19:30', true, '', 'en'), 'Every Thursday · 19.30')
})

test('i prezzi hanno il formato del design', async () => {
  const { euro } = await import('../lib/prezzi.ts')
  assert.equal(euro(1250), '€ 12,50')
  assert.equal(euro(400), '€ 4,00')
  assert.equal(euro(125000), '€ 1.250,00')
  const { prezzoVoce } = await import('../lib/prezzi.ts')
  assert.equal(prezzoVoce({ prezzoCentesimi: 500, prezzo2Centesimi: 2500 }), '€ 5,00 — 25,00')
  assert.equal(prezzoVoce({ prezzoCentesimi: 350, prezzo2Centesimi: null }), '€ 3,50')
})

test('telefono e indirizzo diventano link e righe', async () => {
  const { telefonoHref, righeIndirizzo, mappeHref } = await import('../lib/contatti.ts')
  assert.equal(telefonoHref('353 424 4804'), 'tel:+393534244804')
  assert.equal(telefonoHref('+39 0542 123456'), 'tel:+390542123456')
  assert.deepEqual(righeIndirizzo('Viale Domenico Rivalta, 99/a — 40026 Imola (BO)'), ['Viale Domenico Rivalta, 99/a', '40026 Imola (BO)'])
  assert.equal(mappeHref('Via Roma 1 — Imola'), 'https://maps.google.com/?q=Via%20Roma%201%20Imola')
})

test('consenso ai cookie: lettura, versione e scadenza a 6 mesi', async () => {
  const { leggiConsenso, valoreConsenso, COOKIE_CONSENSO } = await import('../lib/consenso.ts')
  const t = 1_765_400_000_000
  assert.equal(leggiConsenso(`lingua=it; ${COOKIE_CONSENSO}=${valoreConsenso('si', t)}`, t + 1000), 'si')
  assert.equal(leggiConsenso(`${COOKIE_CONSENSO}=${valoreConsenso('no', t)}`, t), 'no')
  assert.equal(leggiConsenso('lingua=it', t), null)
  assert.equal(leggiConsenso(`${COOKIE_CONSENSO}=0.si.${t}`, t), null)
  assert.equal(leggiConsenso(`${COOKIE_CONSENSO}=${valoreConsenso('si', t)}`, t + 184 * 24 * 3600 * 1000), null)
})

test('dati legali: partita IVA, ID di Analytics, valori rovinati', async () => {
  const { partitaIvaValida, gaIdValido, leggiDatiLegali, datiLegaliDaForm } = await import('../lib/legale.ts')
  assert.equal(partitaIvaValida('00743110157'), true)
  assert.equal(partitaIvaValida('IT00743110157'), true)
  assert.equal(partitaIvaValida('00743110158'), false)
  assert.equal(partitaIvaValida('1234'), false)
  assert.equal(gaIdValido('G-AB12CD34EF'), true)
  assert.equal(gaIdValido('UA-1234-1'), false)
  assert.equal(gaIdValido('G-<script>'), false)
  assert.equal(leggiDatiLegali('{"gaId":"G-<x>","partitaIva":"00743110157"}').gaId, '')
  assert.equal(leggiDatiLegali('non json').ragioneSociale, '')
  const vuoti = { ragioneSociale: '', partitaIva: '', sedeLegale: '', rea: '', capitaleSociale: '', emailPrivacy: '', hosting: '', gaId: '' }
  assert.equal(datiLegaliDaForm({ ...vuoti, gaId: 'g-ab12cd34' }).gaId, 'G-AB12CD34')
  assert.throws(() => datiLegaliDaForm({ ...vuoti, partitaIva: '12345678901' }))
})
