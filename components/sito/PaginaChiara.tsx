import { getImpostazioni } from '@/lib/dati'
import { dizionario, percorso, type Lang } from '@/lib/dizionario'
import { righeIndirizzo, telefonoHref } from '@/lib/contatti'
import { Barra, BarraChiara, type VoceBarra } from './Barra'
import { LinkLegali } from './Piede'

/** Guscio delle pagine interne (Menu, Galleria, Privacy, Cookie): barra chiara e piede pagina semplice del design. */
export function PaginaChiara({ lang, attiva, children }: { lang: Lang; attiva?: 'galleria' | 'menu'; children: React.ReactNode }) {
  const t = dizionario(lang)
  const imp = getImpostazioni()
  const brand = imp.branding
  const nome = imp.nomePub || 'da Baffo'
  const home = percorso(lang, '/')
  const sezione = (id: string) => percorso(lang, `/#${id}`)
  const voci: VoceBarra[] = [
    ...(brand.sezioni.birre && brand.birre.length > 0 ? [{ testo: t.nav.voci[0], href: sezione('birre') }] : []),
    ...(brand.sezioni.menu ? [{ testo: t.nav.voci[1], href: percorso(lang, '/menu'), attiva: attiva === 'menu' }] : []),
    { testo: t.nav.voci[2], href: percorso(lang, '/galleria'), attiva: attiva === 'galleria' },
    { testo: t.nav.voci[3], href: sezione('dove') },
    ...(brand.sezioni.eventi ? [{ testo: t.nav.eventi, href: sezione('eventi') }] : []),
  ]
  return <>
    {/* La pagina del menu usa la stessa barra della home (fissa scorrendo, logo che sparisce, ≡ da telefono). */}
    {attiva === 'menu'
      ? <Barra voci={voci} t={t.nav} lang={lang} logo={brand.logo || '/dabaffo/baffi.svg'} nome={nome} telefono={imp.telefono} home={home} chiara />
      : <BarraChiara voci={voci} t={t.nav} lang={lang} logo={brand.logo || '/dabaffo/baffi.svg'} nome={nome} telefono={imp.telefono} home={home} indietro={t.galleria.tornaBreve} />}
    {children}
    <footer className="db-footer db-footer-semplice">
      <span className="db-footer-nome">{nome}</span>
      {imp.indirizzo && <span>{righeIndirizzo(imp.indirizzo).join(' · ')}</span>}
      {imp.telefono && <a href={telefonoHref(imp.telefono)}>{imp.telefono}</a>}
      <LinkLegali t={t} lang={lang} legale={imp.legale} nome={nome} />
    </footer>
  </>
}
