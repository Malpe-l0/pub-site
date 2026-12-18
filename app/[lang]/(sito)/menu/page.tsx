import type { Metadata } from 'next'
import { getImpostazioni, getMenuPubblico } from '@/lib/dati'
import { dizionario, percorso, type Lang } from '@/lib/dizionario'
import { alternatiPagina } from '@/lib/seo'
import { PaginaChiara } from '@/components/sito/PaginaChiara'
import { CartaMenu } from '@/components/sito/CartaMenu'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = (await params).lang as Lang
  return { title: dizionario(lang).menu.titolo, alternates: alternatiPagina(lang, '/menu') }
}

/** Pagina del menu completo: da PC con i filtri, da telefono una lista lunga con l'indice. La home ne mostra solo un'anteprima. */
export default async function PaginaMenu({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang
  const t = dizionario(lang)
  const brand = getImpostazioni().branding
  const carta = getMenuPubblico().filter((c) => c.voci.length > 0)
  return (
    <PaginaChiara lang={lang} attiva="menu">
      <main id="contenuto" className="db-menu db-pagina-menu" tabIndex={-1}>
        <div className="db-menu-box">
          <header className="db-heading">
            <h1>{t.menu.titolo}</h1>
            <p>{t.menu.lede}</p>
          </header>
          {brand.sezioni.menu && carta.length > 0
            ? <CartaMenu categorie={carta} etichette={{ cibo: t.menu.cibo, bevande: t.menu.bevande, indice: t.menu.indice, suInCima: t.menu.suInCima }} />
            : <p className="db-voce-desc">{t.menu.inAggiornamento}</p>}
          <p className="db-allergeni">{t.menu.allergeni}</p>
          <a href={percorso(lang, '/')} className="db-sottolinea db-pagina-menu-torna">← {t.menu.torna}</a>
        </div>
      </main>
    </PaginaChiara>
  )
}
