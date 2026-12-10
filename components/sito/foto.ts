import type { FotoVetrina } from '@/lib/tipi'
import type { Lang } from '@/lib/dizionario'

/**
 * Foto della galleria: quelle del pannello (caricate o da Instagram). Finché il
 * pannello non ne ha, si usano le foto del locale incluse nel sito; i segnaposto
 * demo-foto-* del vecchio seed non sono fotografie del locale.
 */
export function fotoDelLocale(foto: FotoVetrina[], legacy?: boolean, lang: Lang = 'it'): FotoVetrina[] {
  const reali = foto.filter((f) => !f.src.startsWith('/uploads/demo-foto-'))
  if (reali.length > 0 || !legacy) return reali
  const it = lang === 'it'
  return [
    { src: '/taproom/dabaffo-facciata.jpg', didascalia: it ? 'L’insegna di Viale Rivalta in una sera d’autunno' : 'The sign on Viale Rivalta on an autumn evening', href: null },
    { src: '/taproom/dabaffo-spine.jpg', didascalia: it ? 'Le spine al bancone' : 'The taps at the bar', href: null },
    { src: '/taproom/dabaffo-tagliere.jpg', didascalia: it ? 'Il tagliere con una Hobgoblin' : 'A sharing board with a Hobgoblin', href: null },
    { src: '/taproom/dabaffo-guinness.jpg', didascalia: it ? 'Una pinta di Guinness' : 'A pint of Guinness', href: null },
    { src: '/taproom/dabaffo-salumi.jpg', didascalia: it ? 'Salumi e formaggi del Beer Board' : 'Cured meats and cheeses from the Beer Board', href: null },
    { src: '/taproom/dabaffo-stemma.jpg', didascalia: it ? 'Lo stemma storico della Birreria Chelsea House, 1993' : 'The original Birreria Chelsea House crest, 1993', href: null },
  ]
}
