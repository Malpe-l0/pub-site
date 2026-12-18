import type { MetadataRoute } from 'next'
import { urlSito } from '@/lib/seo'

// Pagine pubbliche indicizzabili. /dove non c'è: rimanda alla sezione della home. L'italiano vive sugli URL puliti, l'inglese sotto /en.
const PAGINE: { percorso: string; priorita: number; frequenza: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
  { percorso: '', priorita: 1, frequenza: 'weekly' },
  { percorso: '/menu', priorita: 0.8, frequenza: 'weekly' },
  { percorso: '/galleria', priorita: 0.6, frequenza: 'monthly' },
  { percorso: '/privacy', priorita: 0.1, frequenza: 'yearly' },
  { percorso: '/cookie', priorita: 0.1, frequenza: 'yearly' },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = await urlSito()
  return PAGINE.flatMap(({ percorso, priorita, frequenza }) => {
    const it = `${base}${percorso || '/'}`
    const en = `${base}/en${percorso}`
    const alternates = { languages: { it, en, 'x-default': it } }
    return [
      { url: it, changeFrequency: frequenza, priority: priorita, alternates },
      { url: en, changeFrequency: frequenza, priority: priorita, alternates },
    ]
  })
}
