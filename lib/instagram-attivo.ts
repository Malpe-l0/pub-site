import { db } from './db.ts'

/**
 * La sezione Instagram del pannello resta nascosta finché non serve:
 * compare quando il server ha le variabili INSTAGRAM_* oppure quando un
 * account risulta già collegato. Il codice dell'integrazione resta intatto.
 */
export function instagramAttivo(): boolean {
  if (Object.keys(process.env).some((k) => k.startsWith('INSTAGRAM_') && process.env[k])) return true
  const row = db.prepare("SELECT user_id <> '' AND access_token <> '' AS collegato FROM instagram_stato WHERE id=1").get() as
    | { collegato: number }
    | undefined
  return Boolean(row?.collegato)
}
