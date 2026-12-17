import type { Metadata } from 'next'
import { getGalleriaPubblica, getImpostazioni } from '@/lib/dati'
import { dizionario, percorso, type Lang } from '@/lib/dizionario'
import { alternatiPagina } from '@/lib/seo'
import { PaginaChiara } from '@/components/sito/PaginaChiara'
import { GalleriaFoto } from '@/components/sito/GalleriaFoto'
import { fotoDelLocale } from '@/components/sito/foto'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = (await params).lang as Lang
  return { title: dizionario(lang).galleria.pagina, alternates: alternatiPagina(lang, '/galleria') }
}

export default async function PaginaGalleria({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang
  const t = dizionario(lang)
  const imp = getImpostazioni()
  const brand = imp.branding
  const foto = fotoDelLocale(getGalleriaPubblica().foto, brand.legacy, lang)
  const instagram = imp.instagram || 'https://www.instagram.com/dabaffo_britishpub/'
  const home = percorso(lang, '/')
  return (
    <PaginaChiara lang={lang} attiva="galleria">
    <main id="contenuto" className="db-pagina-galleria" tabIndex={-1}>
      <h1>{t.galleria.pagina}</h1>
      <p>{t.galleria.paginaLede}</p>
      {foto.length > 0 ? <GalleriaFoto foto={foto} t={t.galleria} /> : <p>{t.galleria.fotoPresto}</p>}
      <div className="db-galleria-fondo">
        <a href={instagram} rel="noopener noreferrer">{t.galleria.altreFoto} {'↗\uFE0E'}</a>
        <a href={home}>← {t.galleria.torna}</a>
      </div>
    </main>
    </PaginaChiara>
  )
}
