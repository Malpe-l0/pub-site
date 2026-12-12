import { Geist, Geist_Mono, Josefin_Sans, Libre_Caslon_Display, Libre_Caslon_Text, Silkscreen } from 'next/font/google'

// Pannello admin: Geist (sans) per testi e controlli, Geist Mono per numeri.
export const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-geist-sans',
})

export const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
})

// Sito pubblico da Baffo (design system "Devonshire"): insegna, testo e maiuscoletto.
// Incorporati da next/font: il browser non contatta Google.
export const caslonDisplay = Libre_Caslon_Display({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-caslon-display',
})

export const caslonText = Libre_Caslon_Text({
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-caslon-text',
})

export const josefinSans = Josefin_Sans({
  weight: ['300', '400', '600'],
  subsets: ['latin'],
  variable: '--font-josefin',
})

// Titolo delle pagine di errore, in pixel come l'illustrazione del boccale.
// Niente preload: serve solo lì.
export const silkscreen = Silkscreen({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-pixel',
  preload: false,
})
