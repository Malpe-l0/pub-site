import { headers } from 'next/headers'
import { testoBrand } from './branding'
import { dizionario, type Lang } from './dizionario'
import type { Impostazioni } from './tipi'

/**
 * Indirizzo pubblico del sito, per sitemap e robots.txt (servono URL completi).
 * Si usa SITE_DOMAIN, lo stesso dominio che Caddy usa in compose.yaml; finché non
 * è impostato si ricava dall'indirizzo della richiesta, così funziona su qualsiasi
 * dominio provvisorio senza configurare nulla.
 */
export async function urlSito(): Promise<string> {
  const dominio = process.env.SITE_DOMAIN?.trim()
  if (dominio) return (/^https?:\/\//.test(dominio) ? dominio : `https://${dominio}`).replace(/\/+$/, '')
  const h = await headers()
  const host = h.get('x-forwarded-host')?.split(',')[0].trim() || h.get('host') || 'localhost:3000'
  const proto = h.get('x-forwarded-proto')?.split(',')[0].trim() || (/^(localhost|127\.|\[::1\])/.test(host) ? 'http' : 'https')
  return `${proto}://${host}`
}

/** Descrizione per Google e anteprime: dal pannello in italiano, testo fisso in inglese. */
export function descrizioneSito(imp: Impostazioni, lang: Lang): string {
  return testoBrand(imp.branding, lang, 'home.raccontoDefault', (lang === 'it' && imp.descrizione) || dizionario(lang).storia.testo)
}

/** Foto dell'anteprima quando si condivide il link: la prima foto della home. */
export function immagineCondivisione(imp: Impostazioni): string | undefined {
  const b = imp.branding
  return b.hero || b.fotoEventi || b.fotoStoria || undefined
}

/** Canonico e versioni nelle due lingue di una pagina ('' = home). */
export function alternatiPagina(lang: Lang, percorso: string) {
  const it = percorso || '/'
  const en = `/en${percorso}`
  return { canonical: lang === 'it' ? it : en, languages: { it, en, 'x-default': it } }
}
