// Copia database e foto di una cartella dati locale (pub.db + uploads/) su Turso e R2.
// Uso: node scripts/demo-su-turso.ts ~/dabaffo-prova-2
// Chiede nel terminale (senza mostrarli) token Turso e chiavi R2: non vengono salvati.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import readline from 'node:readline'
import Database from 'better-sqlite3'
import { createClient } from '@libsql/client'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'

const cartella = process.argv[2]?.replace(/^~/, os.homedir())
if (!cartella || !fs.existsSync(path.join(cartella, 'pub.db'))) throw new Error('Indica la cartella con pub.db')
const chiedi = (domanda: string, nascosto = true) => new Promise<string>((resolve) => {
  process.stdout.write(domanda)
  if (!nascosto) {
    const rl = readline.createInterface({ input: process.stdin })
    rl.once('line', (r) => { rl.close(); resolve(r.trim()) })
    return
  }
  // Lettura carattere per carattere: quello che scrivi o incolli non appare mai a schermo.
  let testo = ''
  const stdin = process.stdin
  stdin.setRawMode?.(true); stdin.resume(); stdin.setEncoding('utf8')
  const su = (c: string) => {
    for (const ch of c) {
      if (ch === '\r' || ch === '\n') { stdin.setRawMode?.(false); stdin.pause(); stdin.off('data', su); process.stdout.write('\n'); return resolve(testo.trim()) }
      if (ch === '\u0003') process.exit(1)
      if (ch === '\u007f') testo = testo.slice(0, -1); else testo += ch
    }
  }
  stdin.on('data', su)
})
const soloFoto = process.argv.includes('--solo-foto')
const controlla = (nome: string, valore: string, regex: RegExp, attesa: string) => {
  if (!regex.test(valore)) throw new Error(`${nome} non valido (${valore.length} caratteri, ne servono ${attesa}). Controlla di averlo incollato una volta sola.`)
}
const url = soloFoto ? '' : process.env.TURSO_DATABASE_URL || await chiedi('URL Turso (libsql://...): ', false)
const token = soloFoto ? '' : process.env.TURSO_AUTH_TOKEN || await chiedi('Token Turso: ')
const accountId = process.env.R2_ACCOUNT_ID || await chiedi('R2 Account ID: ', false)
const bucket = process.env.R2_BUCKET || await chiedi('R2 bucket: ', false)
const accessKey = process.env.R2_ACCESS_KEY_ID || await chiedi('R2 Access Key ID: ')
const secretKey = process.env.R2_SECRET_ACCESS_KEY || await chiedi('R2 Secret Access Key: ')
controlla('Account ID', accountId, /^[a-f0-9]{32}$/, '32')
controlla('Access Key ID', accessKey, /^[A-Za-z0-9]{32}$/, '32')
controlla('Secret Access Key', secretKey, /^[A-Za-z0-9]{64}$/, '64')
if (!soloFoto) controlla('URL Turso', url, /^libsql:\/\/[a-z0-9.-]+$/i, 'un indirizzo libsql://')

if (!soloFoto) {
// Copia di lavoro: il WAL viene incorporato e vengono tolti account, sessioni e token (l'admin nasce da ADMIN_PASSWORD).
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-'))
const locale = path.join(tmp, 'pub.db')
const sorgente = new Database(path.join(cartella, 'pub.db'), { readonly: false })
sorgente.pragma('wal_checkpoint(TRUNCATE)')
sorgente.exec(`VACUUM INTO '${locale.replace(/'/g, "''")}'`)
sorgente.close()
const db = new Database(locale)
for (const t of ['instagram_oauth', 'admin_sessions', 'login_limits', 'audit_log', 'integration_locks', 'admin_users']) db.exec(`DELETE FROM ${t}`)
db.exec("UPDATE instagram_stato SET access_token='', user_id='', token_scade_il=NULL")

const remoto = createClient({ url, authToken: token })
const esistenti = await remoto.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_litestream%'")
if (esistenti.rows.length) {
  // Il sito crea da solo le tabelle al primo avvio: si può sostituire solo se non c'è ancora nessun contenuto.
  const contenuti = ['categorie', 'voci_menu', 'eventi', 'servizi', 'foto_galleria', 'foto_instagram']
  const pieno: string[] = []
  for (const t of contenuti) {
    const r = await remoto.execute(`SELECT COUNT(*) AS n FROM "${t}"`).catch(() => null)
    if (r && Number(r.rows[0].n) > 0) pieno.push(`${t} (${r.rows[0].n})`)
  }
  if (pieno.length) throw new Error(`Turso contiene già contenuti: ${pieno.join(', ')}. Non li sovrascrivo.`)
  if (!process.argv.includes('--sostituisci')) throw new Error('Turso ha già le tabelle ma nessun contenuto (create dal sito al primo avvio). Rilancia con --sostituisci per ricrearle con i dati della demo.')
  const ok = await chiedi('Cancello le tabelle vuote su Turso e le ricreo con la demo. Scrivi si per continuare: ', false)
  if (ok.toLowerCase() !== 'si') throw new Error('Annullato.')
  await remoto.executeMultiple('PRAGMA foreign_keys=OFF')
  for (const r of esistenti.rows) await remoto.execute(`DROP TABLE IF EXISTS "${r.name}"`)
}

const oggetti = db.prepare("SELECT type,name,sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY CASE type WHEN 'table' THEN 0 ELSE 1 END, rowid").all() as { type: string; name: string; sql: string }[]
await remoto.executeMultiple('PRAGMA foreign_keys=OFF')
for (const o of oggetti) await remoto.execute(o.sql)
for (const o of oggetti.filter((x) => x.type === 'table')) {
  const righe = db.prepare(`SELECT * FROM "${o.name}"`).raw().all() as unknown[][]
  const colonne = (db.prepare(`SELECT * FROM "${o.name}"`).columns()).map((c) => `"${c.name}"`)
  for (let i = 0; i < righe.length; i += 100) {
    await remoto.batch(righe.slice(i, i + 100).map((args) => ({ sql: `INSERT INTO "${o.name}" (${colonne.join(',')}) VALUES (${colonne.map(() => '?').join(',')})`, args: args as never })), 'write')
  }
  console.log(`tabella ${o.name}: ${righe.length} righe`)
}
db.close()

}

const s3 = new S3Client({ region: 'auto', endpoint: `https://${accountId}.r2.cloudflarestorage.com`, credentials: { accessKeyId: accessKey, secretAccessKey: secretKey } })
let n = 0
for (const nome of fs.readdirSync(path.join(cartella, 'uploads'))) {
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*\.(webp|svg)$/.test(nome)) continue
  await s3.send(new PutObjectCommand({ Bucket: bucket, Key: nome, Body: fs.readFileSync(path.join(cartella, 'uploads', nome)), ContentType: nome.endsWith('.svg') ? 'image/svg+xml' : 'image/webp', CacheControl: 'public, max-age=31536000, immutable' }))
  n++
}
console.log(`foto caricate su R2: ${n}`)
console.log('Fatto.')
