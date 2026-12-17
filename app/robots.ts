import type { MetadataRoute } from 'next'
import { urlSito } from '@/lib/seo'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = await urlSito()
  return {
    // Il pannello resta fuori dai motori di ricerca (ha già anche X-Robots-Tag: noindex).
    rules: { userAgent: '*', allow: '/', disallow: '/admin' },
    sitemap: `${base}/sitemap.xml`,
  }
}
