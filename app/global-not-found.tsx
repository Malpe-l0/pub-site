import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import { cookies, headers } from 'next/headers'
import { caslonDisplay, caslonText, josefinSans, silkscreen } from './fonts'
import { PaginaErrore } from '@/components/sito/PaginaErrore'
import './globals.css'
import { BloccoTemaScuro } from './tema-scuro'
import './[lang]/(sito)/sito.css'

export const metadata: Metadata = { title: 'da Baffo · 404', robots: { index: false } }
export const viewport: Viewport = { colorScheme: 'only light' }

/**
 * Pagina 404 per ogni indirizzo che non esiste. Next la serve senza passare dai
 * layout, quindi carica da sé caratteri e stili; la lingua arriva dal proxy
 * (/en/… o /…), altrimenti dal cookie "lingua" o dalla lingua del dispositivo.
 */
export default async function PaginaNonTrovata() {
  const h = await headers()
  const dalProxy = h.get('x-lingua')
  const scelta = (await cookies()).get('lingua')?.value
  const lingue = (h.get('accept-language') ?? '').toLowerCase()
  const en = dalProxy ? dalProxy === 'en' : scelta ? scelta === 'en' : lingue !== '' && !/(^|,)\s*it(-|;|,|$)/.test(lingue)
  return (
    <html lang={en ? 'en' : 'it'} className={`${caslonDisplay.variable} ${caslonText.variable} ${josefinSans.variable} ${silkscreen.variable}`}>
      <body>
        <BloccoTemaScuro />
        <div className="db-sito">
          <PaginaErrore titolo={en ? 'Page not found' : 'Pagina non trovata'} etichetta={en ? 'An overturned pint of beer' : 'Una pinta di birra rovesciata'}>
            <Link href={en ? '/en' : '/'} className="db-btn db-btn-green">{en ? 'Back to the home page' : 'Torna alla home'}</Link>
          </PaginaErrore>
        </div>
      </body>
    </html>
  )
}
