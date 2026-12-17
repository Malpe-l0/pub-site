import type { Metadata } from 'next'
import { getImpostazioni } from '@/lib/dati'
import { dizionario, type Lang } from '@/lib/dizionario'
import { alternatiPagina } from '@/lib/seo'
import { PaginaChiara } from '@/components/sito/PaginaChiara'
import { AGGIORNAMENTO_INFORMATIVE, Cookie } from '@/components/sito/Informative'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = (await params).lang as Lang
  return { title: dizionario(lang).informative.cookie, alternates: alternatiPagina(lang, '/cookie') }
}

export default async function PaginaCookie({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang
  const t = dizionario(lang)
  return (
    <PaginaChiara lang={lang}>
      <main id="contenuto" className="db-informativa" tabIndex={-1}>
        <h1>{t.informative.cookie}</h1>
        <p className="db-informativa-data">{t.informative.aggiornata} {AGGIORNAMENTO_INFORMATIVE[lang]}</p>
        <Cookie imp={getImpostazioni()} lang={lang} />
      </main>
    </PaginaChiara>
  )
}
