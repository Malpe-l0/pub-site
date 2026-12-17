import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { testoBrand } from '@/lib/branding'
import { getImpostazioni } from '@/lib/dati'
import { dizionario, haLingua, type Lang } from '@/lib/dizionario'
import { caslonDisplay, caslonText, geistMono, geistSans, josefinSans, silkscreen } from '../fonts'
import '../globals.css'

// Un solo tema: dice ai browser di non generare una versione scura (Auto Dark ecc.).
// viewportFit 'cover': su iPhone la pagina parte dal bordo dello schermo, sotto la
// Dynamic Island, così il vetro della barra può coprire anche quella zona. I margini
// di sicurezza (env(safe-area-inset-*)) sono gestiti in sito.css.
export const viewport: Viewport = { colorScheme: 'only light', viewportFit: 'cover' }

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  if (!haLingua(lang)) return {}
  const impostazioni = getImpostazioni()
  const nome = impostazioni.nomePub || 'Il nostro pub'
  // La descrizione dal pannello è in italiano; in inglese si usa il testo fisso.
  const descrizione =
    testoBrand(impostazioni.branding, lang, 'home.raccontoDefault', (lang === 'it' && impostazioni.descrizione) || dizionario(lang).storia.testo)
  return {
    title: { default: nome, template: `%s — ${nome}` },
    description: descrizione,
  }
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!haLingua(lang)) notFound()
  return (
    <html
      lang={lang satisfies Lang}
      className={`${geistSans.variable} ${geistMono.variable} ${caslonDisplay.variable} ${caslonText.variable} ${josefinSans.variable} ${silkscreen.variable}`}
    >
      <body>{children}</body>
    </html>
  )
}
