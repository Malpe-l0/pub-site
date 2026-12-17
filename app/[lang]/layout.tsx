import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { getImpostazioni } from '@/lib/dati'
import { haLingua, type Lang } from '@/lib/dizionario'
import { descrizioneSito, immagineCondivisione, urlSito } from '@/lib/seo'
import { caslonDisplay, caslonText, geistMono, geistSans, josefinSans, silkscreen } from '../fonts'
import '../globals.css'
import { BloccoTemaScuro } from '../tema-scuro'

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
  const immagine = immagineCondivisione(impostazioni)
  return {
    // Rende assoluti canonico, hreflang e immagini delle anteprime.
    metadataBase: new URL(await urlSito()),
    title: { default: nome, template: `%s — ${nome}` },
    description: descrizioneSito(impostazioni, lang),
    // Anteprima quando il link si condivide (WhatsApp, Facebook, Telegram…).
    openGraph: {
      type: 'website',
      siteName: nome,
      locale: lang === 'it' ? 'it_IT' : 'en_GB',
      alternateLocale: lang === 'it' ? 'en_GB' : 'it_IT',
      ...(immagine && { images: [{ url: immagine, alt: impostazioni.branding.heroAlt || nome }] }),
    },
    twitter: { card: immagine ? 'summary_large_image' : 'summary' },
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
      <body>
        <BloccoTemaScuro />
        {children}
      </body>
    </html>
  )
}
