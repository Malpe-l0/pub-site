import {test,after} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
const root=await fs.mkdtemp(path.join(os.tmpdir(),'pub-ig-attivo-'))
process.env.DATA_DIR=root
for(const k of Object.keys(process.env)) if(k.startsWith('INSTAGRAM_')) delete process.env[k]
const {db}=await import('../lib/db.ts')
const {instagramAttivo}=await import('../lib/instagram-attivo.ts')
after(async()=>{db.close();await fs.rm(root,{recursive:true,force:true})})

test('Instagram resta nascosto senza variabili INSTAGRAM_* né account collegato',()=>{
  assert.equal(instagramAttivo(),false)
})
test('un account già collegato mantiene visibile la sezione',()=>{
  db.prepare("UPDATE instagram_stato SET user_id='123456',access_token='tok' WHERE id=1").run()
  assert.equal(instagramAttivo(),true)
  db.prepare("UPDATE instagram_stato SET user_id='',access_token='' WHERE id=1").run()
  assert.equal(instagramAttivo(),false)
})
test('le variabili INSTAGRAM_* rendono visibile la sezione',()=>{
  process.env.INSTAGRAM_API_VERSION='v99.0'
  try { assert.equal(instagramAttivo(),true) } finally { delete process.env.INSTAGRAM_API_VERSION }
})
