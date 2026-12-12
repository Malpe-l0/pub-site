import type { Metadata } from 'next'
import Link from 'next/link'
import { caslonDisplay, caslonText, josefinSans } from './fonts'
import { PaginaErrore } from '@/components/sito/PaginaErrore'
import './globals.css'
import './[lang]/(sito)/sito.css'

export const metadata: Metadata = { title: 'Pagina non trovata · da Baffo', robots: { index: false } }

/**
 * Pagina 404 per ogni indirizzo che non esiste (anche /en/…). Next la serve senza
 * passare dai layout, quindi carica da sé caratteri e stili del sito.
 */
export default function PaginaNonTrovata() {
  return (
    <html lang="it" className={`${caslonDisplay.variable} ${caslonText.variable} ${josefinSans.variable}`}>
      <body>
        <div className="db-sito">
          <PaginaErrore codice="404" titolo="Questa pinta è finita per terra." etichetta="Un boccale di birra rovesciato"
            testo="La pagina che cerchi non c’è più, o forse non c’è mai stata. Il bancone però è sempre aperto.">
            <Link href="/" className="db-btn db-btn-green">Torna alla home</Link>
            <Link href="/en" className="db-errore-altra" hrefLang="en" lang="en">Page not found · Back to the home page</Link>
          </PaginaErrore>
        </div>
      </body>
    </html>
  )
}
