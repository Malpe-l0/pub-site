import type { Metadata } from 'next'
import { getGalleriaPubblica, getImpostazioni } from '@/lib/dati'
import { dizionario, percorso, type Lang } from '@/lib/dizionario'
import { righeIndirizzo, telefonoHref } from '@/lib/contatti'
import { BarraChiara, type VoceBarra } from '@/components/sito/Barra'
import { GalleriaFoto } from '@/components/sito/GalleriaFoto'
import { fotoDelLocale } from '@/components/sito/foto'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = (await params).lang as Lang
  return { title: dizionario(lang).galleria.pagina, alternates: { languages: { it: '/galleria', en: '/en/galleria' } } }
}

export default async function PaginaGalleria({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang
  const t = dizionario(lang)
  const imp = getImpostazioni()
  const brand = imp.branding
  const foto = fotoDelLocale(getGalleriaPubblica().foto, brand.legacy, lang)
  const nome = imp.nomePub || 'da Baffo'
  const instagram = imp.instagram || 'https://www.instagram.com/dabaffo_britishpub/'
  const home = percorso(lang, '/')
  const sezione = (id: string) => percorso(lang, `/#${id}`)
  const voci: VoceBarra[] = [
    ...(brand.sezioni.birre && brand.birre.length > 0 ? [{ testo: t.nav.voci[0], href: sezione('birre') }] : []),
    ...(brand.sezioni.menu ? [{ testo: t.nav.voci[1], href: sezione('menu') }] : []),
    { testo: t.nav.voci[2], href: percorso(lang, '/galleria'), attiva: true },
    { testo: t.nav.voci[3], href: sezione('dove') },
    ...(brand.sezioni.eventi ? [{ testo: t.nav.eventi, href: sezione('eventi') }] : []),
  ]

  return <>
    <BarraChiara voci={voci} t={t.nav} lang={lang} logo={brand.logo || '/dabaffo/baffi.svg'} nome={nome} telefono={imp.telefono} home={home} indietro={t.galleria.tornaBreve} />
    <main id="contenuto" className="db-pagina-galleria" tabIndex={-1}>
      <h1>{t.galleria.pagina}</h1>
      <p>{t.galleria.paginaLede}</p>
      {foto.length > 0 ? <GalleriaFoto foto={foto} t={t.galleria} /> : <p>{t.galleria.fotoPresto}</p>}
      <div className="db-galleria-fondo">
        <a href={instagram} rel="noopener noreferrer">{t.galleria.altreFoto} ↗</a>
        <a href={home}>← {t.galleria.torna}</a>
      </div>
    </main>
    <footer className="db-footer db-footer-semplice">
      <span className="db-footer-nome">{nome}</span>
      {imp.indirizzo && <span>{righeIndirizzo(imp.indirizzo).join(' · ')}</span>}
      {imp.telefono && <a href={telefonoHref(imp.telefono)}>{imp.telefono}</a>}
    </footer>
  </>
}
