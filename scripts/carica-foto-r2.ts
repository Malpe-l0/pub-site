// Carica su R2 tutte le foto di una cartella uploads (es. quella della demo).
// Uso: node --env-file=.env.r2 scripts/carica-foto-r2.ts /percorso/uploads
import fs from 'node:fs/promises'
import path from 'node:path'
import { caricaSuR2 } from '../lib/r2.ts'
const cartella = process.argv[2]
if (!cartella) throw new Error('Indica la cartella uploads')
for (const nome of await fs.readdir(cartella)) {
  if (!/\.webp$/.test(nome) || nome.startsWith('.')) continue
  await caricaSuR2(nome, await fs.readFile(path.join(cartella, nome)))
  console.log('caricata', nome)
}
