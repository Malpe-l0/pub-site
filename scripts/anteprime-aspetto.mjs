// Rigenera gli screenshot mostrati in «Aspetto e testi» accanto a ogni foto e testo:
// ognuno è una porzione vera della pagina iniziale con l'elemento in evidenza.
// Serve il sito già avviato con i dati di prova e Playwright installato:
//   npm run demo:dabaffo -- /tmp/demo && npm run build
//   DATA_DIR=/tmp/demo npx next start -p 3100
//   node scripts/anteprime-aspetto.mjs http://localhost:3100
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const base = process.argv[2] || 'http://localhost:3100'
const out = path.join(process.cwd(), 'public', 'anteprime')
fs.mkdirSync(out, { recursive: true })

// nome file → elemento da evidenziare, porzione da ritagliare (sezione) e altezza massima.
const SCATTI = {
  logo: { el: '.db-logo', zona: '#top', alt: 420, stretto: true },
  hero: { el: '#top .db-meta:nth-of-type(1)', zona: '#top' },
  fotoEventi: { el: '#top .db-meta:nth-of-type(2)', zona: '#top' },
  fotoStoria: { el: '.db-storia-foto', zona: '#storia' },
  birra: { el: '.db-spina:nth-of-type(2) .db-spina-logo', zona: '#birre', alt: 480, stretto: true },
  'home.kicker': { el: '#storia-titolo', zona: '#storia', alt: 420, stretto: true },
  'home.raccontoDefault': { el: '#storia > p', zona: '#storia', alt: 420, stretto: true },
  'home.nostreBirre': { el: '#birre .db-heading h2', zona: '#birre', alt: 420, stretto: true },
  'home.birreBlurb': { el: '#birre .db-heading p', zona: '#birre', alt: 420, stretto: true },
  'home.birreNota': { el: '.db-spine-nota', zona: '.db-spine-nota', sopra: 420, alt: 420, stretto: true },
  'home.riquadroTesto': { el: '.db-riquadro > div:first-child p', zona: '.db-riquadro', sopra: 120, alt: 420, stretto: true },
  'home.ilMenu': { el: '#menu .db-heading h2', zona: '#menu', alt: 420, stretto: true },
  'home.menuBlurb': { el: '#menu .db-heading p', zona: '#menu', alt: 420, stretto: true },
  'home.laSala': { el: '#galleria-titolo', zona: '#galleria', alt: 420, stretto: true },
  'dove.presentazione': { el: '#dove .db-heading p', zona: '#dove', alt: 420, stretto: true },
}

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
await page.addInitScript(() => {
  // Niente popup di benvenuto né banner dei cookie negli screenshot.
  const css = '.db-popup,.db-consenso{display:none!important}'
  document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.append(s) })
})
await page.goto(`${base}/it`, { waitUntil: 'networkidle' })
// Scorre tutta la pagina perché le immagini pigre si carichino, poi torna in cima.
for (let y = 0; y < 12000; y += 500) { await page.mouse.wheel(0, 500); await page.waitForTimeout(80) }
await page.evaluate(() => scrollTo(0, 0))
await page.waitForTimeout(800)

for (const [nome, s] of Object.entries(SCATTI)) {
  const box = await page.evaluate(({ el, zona }) => {
    const e = document.querySelector(el); const z = document.querySelector(zona)
    if (!e || !z) return null
    // Per i testi conta la riga scritta, non tutto il blocco largo quanto la pagina.
    const testo = !e.querySelector('img, svg') && !e.matches('img, .db-meta')
    const range = document.createRange(); range.selectNodeContents(e)
    const r = testo ? range.getBoundingClientRect() : e.getBoundingClientRect(); const rz = z.getBoundingClientRect()
    const spot = document.createElement('div')
    spot.id = 'anteprima-spot'
    const pad = 8
    Object.assign(spot.style, {
      position: 'absolute', zIndex: 9999, pointerEvents: 'none', borderRadius: '6px',
      left: `${r.left + scrollX - pad}px`, top: `${r.top + scrollY - pad}px`,
      width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px`,
      outline: '4px solid #f2b632', boxShadow: '0 0 0 9999px rgba(12, 18, 14, .45)',
    })
    document.body.append(spot)
    return { e: { x: r.left + scrollX, w: r.width, y: r.top + scrollY, h: r.height }, z: { y: rz.top + scrollY, h: rz.height } }
  }, s)
  if (!box) { console.warn(`${nome}: elemento non trovato, salto`); continue }
  const alt = s.alt || 1400
  let y = box.z.y - (s.sopra || 0)
  let h = Math.min(box.z.h + (s.sopra || 0), alt)
  // Se l'elemento resta fuori dal ritaglio, centra il ritaglio su di lui.
  if (box.e.y + box.e.h + 24 > y + h || box.e.y - 24 < y) y = Math.max(0, box.e.y + box.e.h / 2 - h / 2)
  // I testi e il logo sono piccoli: ritaglio più stretto attorno all'elemento, così si leggono.
  const largo = s.stretto ? 760 : 1280
  const x = Math.min(Math.max(0, box.e.x + box.e.w / 2 - largo / 2), 1280 - largo)
  const png = await page.screenshot({ fullPage: true, clip: { x, y: Math.max(0, y), width: largo, height: h } })
  await sharp(png).resize({ width: 720 }).webp({ quality: 78 }).toFile(path.join(out, `${nome}.webp`))
  await page.evaluate(() => document.getElementById('anteprima-spot')?.remove())
  console.log(`${nome}.webp`)
}
await browser.close()
