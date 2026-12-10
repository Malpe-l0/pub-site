// Riempie una cartella DATI NUOVA con i dati di da Baffo (menu, birre, evento, popup,
// account admin di prova), per vedere il sito in locale. Non tocca mai dati esistenti.
// Uso: npm run demo:dabaffo -- /percorso/cartella-nuova
import path from 'node:path'
import fs from 'node:fs'
import sharp from 'sharp'
import { apriDatabase } from '../lib/database.ts'
import { hashPassword } from '../lib/security.ts'
import { BIRRE_STORICHE } from '../lib/branding.ts'

const dir = process.argv[2]
if (!dir) throw new Error('Uso: npm run demo:dabaffo -- /percorso/cartella-nuova')
if (fs.existsSync(dir)) throw new Error(`${dir} esiste già: indica una cartella nuova, così i dati veri non vengono toccati`)
fs.mkdirSync(dir, { recursive: true, mode: 0o700 })
const db = apriDatabase(dir)
const cent = (p: string) => Math.round(Number(p.replace(/[€\s]/g, '').replace('.', '').replace(',', '.')) * 100)
const prezzi = (p: string) => { const [a, b] = p.split('—').map((x) => x.trim()); return [cent(a), b ? cent(b) : null] as const }
const B = 'Hamburger di bovino 200 g, '
type V = { n: string; d?: string; p: string }
type C = { nome: string; gruppo: string; bevanda: boolean; nota?: string; voci: V[] }
const MENU: C[] = [
  { nome: 'Hamburger', gruppo: 'Hamburger', bevanda: false, nota: 'Tutti i nostri hamburger sono serviti con patatine fritte.', voci: [
    { n: 'Chelsea Classic', d: B + 'lattuga gentile, filetti di pomodorini secchi, cheddar, ketchup, maionese.', p: '€ 12,50' },
    { n: 'Smokey Bacon', d: B + 'lattuga gentile, cheddar, bacon, burger sauce.', p: '€ 13,50' },
    { n: 'Cheese Bomb', d: B + 'scamorza affumicata, gorgonzola dolce, cipolla caramellata.', p: '€ 13,50' },
    { n: 'Full Brunch', d: B + 'scamorza affumicata, cipolla caramellata, uovo all’occhio di bue, bacon, rucola.', p: '€ 16,50' },
    { n: 'Golden Ring', d: B + 'anelli di cipolla, senape al miele, bacon, scamorza affumicata.', p: '€ 15,50' },
    { n: 'Bel Paese', d: B + 'salsa verde, stracciatella, filetti di pomodorini secchi, chips di grana croccante.', p: '€ 16,50' },
    { n: 'Brie & Fichi', d: B + 'brie, confettura di fichi, noci, rucola, bacon.', p: '€ 15,50' },
    { n: 'Porcino', d: B + 'funghi porcini, gorgonzola dolce, bacon, rucola.', p: '€ 16,50' },
    { n: 'Hot One', d: B + 'gorgonzola dolce, cipolla caramellata, salsa piccante.', p: '€ 13,50' }] },
  { nome: 'Ciabatte', gruppo: 'Ciabatte & Pinse', bevanda: false, voci: [
    { n: 'La Uno', d: 'Prosciutto crudo, stracciatella, rucola, filetti di pomodorini secchi.', p: '€ 7,50' },
    { n: 'La Due', d: 'Mortadella, stracciatella, granella di pistacchio.', p: '€ 8,00' },
    { n: 'La Tre', d: 'Salsiccia, scamorza affumicata, cipolla caramellata.', p: '€ 7,00' },
    { n: 'La Quattro', d: 'Salsiccia, brie, salsa tartufata.', p: '€ 8,00' },
    { n: 'La Cinque', d: 'Speck, brie, confettura di fichi, noci.', p: '€ 7,50' },
    { n: 'La Sei', d: 'Bresaola, grana, rucola, glassa di aceto balsamico.', p: '€ 8,50' },
    { n: 'La Sette', d: 'Spianata piccante, scamorza affumicata, filetti di pomodorini secchi.', p: '€ 7,00' }] },
  { nome: 'Pinse', gruppo: 'Ciabatte & Pinse', bevanda: false, voci: [
    { n: 'Margherita', d: 'Pomodoro, mozzarella, origano.', p: '€ 8,00' },
    { n: 'Mediterranea', d: 'Mozzarella, prosciutto crudo, filetti di pomodorini secchi, rucola, scaglie di grana, glassa di aceto balsamico.', p: '€ 10,00' },
    { n: 'Diavola', d: 'Pomodoro, mozzarella, spianata piccante.', p: '€ 9,00' },
    { n: 'Mortadella & Pistacchio', d: 'Mortadella, stracciatella, granella di pistacchio.', p: '€ 11,00' },
    { n: 'Montanara', d: 'Speck, mozzarella, funghi porcini.', p: '€ 12,00' }] },
  { nome: 'Fritti', gruppo: 'Fritti & Dolci', bevanda: false, voci: [
    { n: 'Patate fritte', p: '€ 4,50' }, { n: 'Onion rings', p: '€ 5,50' }, { n: 'Mozzarella sticks', p: '€ 7,00' },
    { n: 'Camembert bites', p: '€ 6,00' }, { n: 'Cheddar jalapeños', p: '€ 7,00' }, { n: 'Chicken popcorn', p: '€ 6,00' }, { n: 'Olive all’ascolana', p: '€ 6,00' }] },
  { nome: 'Dolci', gruppo: 'Fritti & Dolci', bevanda: false, voci: [{ n: 'Tortino cuore caldo', p: '€ 6,00' }, { n: 'Tiramisù', p: '€ 6,50' }] },
  { nome: 'Bionde & rosse', gruppo: 'Birre in bottiglia', bevanda: true, voci: [
    { n: 'San Miguel', d: '33 cl · 5,4%', p: '€ 4,50' }, { n: 'Tennent’s Super', d: '33 cl · 9,0%', p: '€ 6,00' },
    { n: 'Delirium Tremens', d: '33 cl · 8,0%', p: '€ 7,00' }, { n: 'Kwak', d: 'Rossa · 33 cl · 9,0%', p: '€ 7,50' },
    { n: 'HB Weizen', d: '50 cl · 4,9%', p: '€ 7,00' }] },
  { nome: 'Trappiste & speciali', gruppo: 'Birre in bottiglia', bevanda: true, voci: [
    { n: 'Chimay Tappo Rosso', d: '33 cl · 7,0%', p: '€ 7,00' }, { n: 'Chimay Tappo Blu', d: '33 cl · 9,0%', p: '€ 8,00' },
    { n: 'Lindemans Framboise', d: 'Birra al lampone · 33 cl · 2,5%', p: '€ 7,00' }, { n: 'Lindemans Pêcheresse', d: 'Birra alla pesca · 33 cl · 2,5%', p: '€ 7,00' },
    { n: 'Theresianer Gluten Free', d: 'Senza glutine · 33 cl · 4,8%', p: '€ 6,00' }, { n: 'Heineken 0.0', d: 'Analcolica · 33 cl', p: '€ 4,50' }] },
  { nome: 'Vini', gruppo: 'Vini & Aperitivi', bevanda: true, nota: 'Calice — bottiglia', voci: [
    { n: 'Moscato', d: 'Bianco', p: '€ 5,00 — 25,00' }, { n: 'Pecorino', d: 'Bianco', p: '€ 5,00 — 25,00' }, { n: 'Prosecco', d: 'Bianco', p: '€ 4,50 — 22,00' },
    { n: 'Sangiovese Superiore', d: 'Rosso', p: '€ 4,50 — 22,00' }, { n: 'Nero d’Avola', d: 'Rosso', p: '€ 4,50 — 22,00' }] },
  { nome: 'Aperitivi', gruppo: 'Vini & Aperitivi', bevanda: true, voci: [
    { n: 'Campari Soda', p: '€ 3,50' }, { n: 'Hugo', p: '€ 5,00' }, { n: 'Spritz', p: '€ 5,00' }, { n: 'Americano', p: '€ 6,00' }, { n: 'Negroni', p: '€ 6,00' }] },
  { nome: 'Drink', gruppo: 'Drink', bevanda: true, nota: 'Chiedete la carta dei gin al nostro staff.', voci: [
    { n: 'Cuba Libre', p: '€ 6,00' }, { n: 'Coca-Havana', p: '€ 6,00' }, { n: 'Whisky & Coca', p: '€ 6,00' }, { n: 'Coca Malibu', p: '€ 6,00' }, { n: 'Coca & Jack', p: '€ 7,00' },
    { n: 'Gin Tonic', p: '€ 6,00' }, { n: 'Gin Lemon', p: '€ 6,00' }, { n: 'Vodka Lemon', p: '€ 6,00' }, { n: 'Vodka Red Bull', p: '€ 6,00' },
    { n: 'Vodka Russian', d: 'Pesca, mela, melone, menta o fragola.', p: '€ 6,00' }] },
  { nome: 'Cocktail analcolici', gruppo: 'Drink', bevanda: true, voci: [{ n: 'Virgin Spritz', p: '€ 6,00' }, { n: 'Gin Tonic analcolico', p: '€ 6,00' }] },
  { nome: 'Rum & whisky', gruppo: 'Distillati', bevanda: true, voci: [
    { n: 'Havana 3', p: '€ 4,00' }, { n: 'Matusalem 7', p: '€ 4,00' }, { n: 'Don Papa', p: '€ 6,00' }, { n: 'Zacapa 23', p: '€ 9,00' },
    { n: 'Jack Daniel’s', p: '€ 5,00' }, { n: 'Jameson', p: '€ 4,00' }, { n: 'J&B', p: '€ 4,00' }] },
  { nome: 'Amari & liquori', gruppo: 'Distillati', bevanda: true, voci: [
    { n: 'Amaro del Capo', p: '€ 4,00' }, { n: 'Montenegro', p: '€ 4,00' }, { n: 'Disaronno', p: '€ 4,00' }, { n: 'Jägermeister', p: '€ 4,00' },
    { n: 'Baileys', p: '€ 4,00' }, { n: 'Kahlúa', p: '€ 4,00' }, { n: 'Black Russian', p: '€ 4,00' },
    { n: 'Grappa Chardonnay', p: '€ 4,00' }, { n: 'Grappa Barricata', p: '€ 6,00' }, { n: 'Limoncello', p: '€ 3,50' }] },
  { nome: 'Shot', gruppo: 'Distillati', bevanda: true, voci: [
    { n: 'Tequila sale & limone', p: '€ 4,00' }, { n: 'Tequila Boom Boom', p: '€ 4,00' }, { n: 'Waikiki', d: 'Rum e pera.', p: '€ 4,00' },
    { n: 'Sambuca', p: '€ 3,50' }, { n: 'Vodka aromatizzata', d: 'Pesca, mela, melone, menta o fragola.', p: '€ 3,50' }] },
  { nome: 'Bibite', gruppo: 'Bevande', bevanda: true, nota: 'Piccola 0,3 l — grande 0,4 l', voci: [
    { n: 'Coca-Cola', p: '€ 3,50 — 4,50' }, { n: 'Fanta', p: '€ 3,50 — 4,50' }, { n: 'Lemon', p: '€ 3,50 — 4,50' }, { n: 'Tonica', p: '€ 3,50 — 4,50' },
    { n: 'Coca-Cola Zero', p: '€ 3,50' }, { n: 'Red Bull', p: '€ 4,00' }, { n: 'Tassoni Soda', p: '€ 3,00' }, { n: 'Tè pesca', p: '€ 3,50' }, { n: 'Tè limone', p: '€ 3,50' }] },
  { nome: 'Acqua & succhi', gruppo: 'Bevande', bevanda: true, voci: [
    { n: 'Acqua naturale', d: '50 cl', p: '€ 1,50' }, { n: 'Acqua frizzante', d: '50 cl', p: '€ 1,50' }, { n: 'Acqua', d: '1 litro', p: '€ 3,00' },
    { n: 'Succhi di frutta', d: 'Pesca, ACE, mela, ananas, pera.', p: '€ 3,00' }] },
  { nome: 'Beer Board', gruppo: '', bevanda: false, voci: [
    { n: 'Beer Board', d: '(1–2 persone)', p: '€ 9,00' }, { n: 'Beer Board XL', d: '(3–4 persone)', p: '€ 16,00' }] },
]

const nuovaCat = db.prepare('INSERT INTO categorie (nome, ordine, bevanda, gruppo, nota) VALUES (?, ?, ?, ?, ?)')
const nuovaVoce = db.prepare('INSERT INTO voci_menu (nome, descrizione, prezzo_centesimi, prezzo2_centesimi, categoria_id, disponibile, ordine) VALUES (?, ?, ?, ?, ?, 1, ?)')
let board = 0
db.transaction(() => {
  MENU.forEach((c, i) => {
    const id = Number(nuovaCat.run(c.nome, i, c.bevanda ? 1 : 0, c.gruppo, c.nota ?? '').lastInsertRowid)
    if (c.nome === 'Beer Board') board = id
    c.voci.forEach((v, j) => { const [p1, p2] = prezzi(v.p); nuovaVoce.run(v.n, v.d ?? '', p1, p2, id, j) })
  })
})()

const uploads = path.join(dir, 'uploads')
fs.mkdirSync(uploads, { recursive: true })
await sharp(path.join(import.meta.dirname, 'demo-dabaffo', 'giovedi.jpg')).webp({ quality: 82 }).toFile(path.join(uploads, 'evento-giovedi.webp'))
db.prepare("INSERT INTO eventi (titolo, data_ora, descrizione, immagine, settimanale, ora_fine) VALUES (?, '2026-11-05T19:30', ?, 'evento-giovedi.webp', 1, '22:30')")
  .run('Giovedì Universitario', 'Birra bionda alla spina 0,4 l a €4 e spritz a €4. Tutta la sera hamburger con patatine e drink, due al prezzo di uno. Offerte valide mostrando il badge Unibo o la tessera Sa Fasegna.')

db.prepare('UPDATE popup SET attivo=1, titolo=?, messaggio=?, data_inizio=NULL, data_fine=NULL WHERE id=1')
  .run('Giovedì Universitario', 'Ogni giovedì, 19.30 — 22.30: birra bionda alla spina 0,4 l a €4 e spritz a €4. Tutta la sera hamburger con patatine e drink, due al prezzo di uno.')

// Immagini: logo, le tre foto di Aspetto e i loghi delle birre impostati in modo
// esplicito (così si vedono anche nel pannello), le sei foto della Galleria caricate.
const pubblica = path.join(import.meta.dirname, '..', 'public')
fs.copyFileSync(path.join(pubblica, 'dabaffo', 'baffi.svg'), path.join(uploads, 'logo-baffi.svg'))
const galleria: [string, string][] = [
  ['facciata', 'L’insegna di Viale Rivalta in una sera d’autunno'],
  ['spine', 'Le spine al bancone'],
  ['tagliere', 'Il tagliere con una Hobgoblin'],
  ['guinness', 'Una pinta di Guinness'],
  ['salumi', 'Salumi e formaggi del Beer Board'],
  ['stemma', 'Lo stemma storico della Birreria Chelsea House, 1993'],
]
const nuovaFoto = db.prepare('INSERT INTO foto_galleria (file, didascalia, ordine) VALUES (?, ?, ?)')
for (const [i, [nome, didascalia]] of galleria.entries()) {
  const file = `galleria-${nome}.webp`
  await sharp(path.join(pubblica, 'taproom', `dabaffo-${nome}.jpg`)).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(path.join(uploads, file))
  nuovaFoto.run(file, didascalia, i)
}
db.prepare("UPDATE galleria_config SET fonte='manuale' WHERE id=1").run()

const orari = [{ giorni: 'Lun — Gio', orario: '19.30 — 02.00' }, { giorni: 'Ven — Sab', orario: '19.30 — 02.30' }, { giorni: 'Dom', orario: '19.30 — 02.00' }]
const branding = {
  legacy: true,
  logo: '/uploads/logo-baffi.svg',
  hero: '/taproom/dabaffo-tagliere.jpg', heroAlt: 'Tagliere di salumi e formaggi con una birra',
  fotoEventi: '/taproom/dabaffo-spine.jpg',
  fotoStoria: '/taproom/dabaffo-guinness.jpg',
  riquadroCategoria: board,
  birre: BIRRE_STORICHE,
  sezioni: { birre: true, menu: true, galleria: true, eventi: true, servizi: false },
}
db.prepare('UPDATE impostazioni SET nome_pub=?, indirizzo=?, telefono=?, instagram=?, orari=?, branding_json=? WHERE id=1').run(
  'da Baffo', 'Viale Domenico Rivalta, 99/a — 40026 Imola (BO)', '353 424 4804', 'https://www.instagram.com/dabaffo_britishpub/',
  JSON.stringify(orari), JSON.stringify(branding))
db.prepare("INSERT INTO admin_users (username,password_hash,role,created_at) VALUES ('admin',?,'owner',?)").run(await hashPassword('demo-dabaffo-2026'), Date.now())
db.close()
console.log(`Dati di prova pronti in ${dir}. Pannello: utente admin, password demo-dabaffo-2026 (solo per questa cartella di prova).`)
