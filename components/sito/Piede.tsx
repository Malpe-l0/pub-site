import { percorso, type Dizionario, type Lang } from '@/lib/dizionario'
import type { DatiLegali } from '@/lib/legale'
import type { VoceBarra } from './Barra'
import { LinkPreferenze } from './Consenso'
import { mappeHref, righeIndirizzo, telefonoHref } from '@/lib/contatti'

/** Ragione sociale e P.IVA (obbligatoria in home page, art. 35 DPR 633/1972), poi Privacy, Cookie e Preferenze. */
export function LinkLegali({ t, lang, legale, nome }: { t: Dizionario; lang: Lang; legale: DatiLegali; nome: string }) {
  const societa = [
    legale.ragioneSociale || nome,
    legale.sedeLegale,
    legale.partitaIva && `${t.footer.piva} ${legale.partitaIva}`,
    legale.rea && `REA ${legale.rea}`,
    legale.capitaleSociale,
  ].filter(Boolean).join(' · ')
  return (
    <div className="db-legali">
      <p>{societa}</p>
      <p>
        <a href={percorso(lang, '/privacy')}>{t.footer.privacy}</a>
        <a href={percorso(lang, '/cookie')}>{t.footer.cookie}</a>
        {legale.gaId && <LinkPreferenze testo={t.footer.preferenze} />}
      </p>
    </div>
  )
}

export function Piede({ t, lang, legale, nome, indirizzo, telefono, instagram, voci, logo }: {
  t: Dizionario
  lang: Lang
  legale: DatiLegali
  nome: string
  indirizzo: string
  telefono: string
  instagram: string
  voci: VoceBarra[]
  logo: string
}) {
  return (
    <footer className="db-footer">
      <div className="db-footer-box">
        <div className="db-footer-insegna">
          {/* eslint-disable-next-line @next/next/no-img-element -- logo colorato con un filtro */}
          <img src={logo} alt="" />
          <span className="db-footer-nome">{nome}</span>
          <span className="db-footer-sotto">Birreria Chelsea House · {t.dal}</span>
          {telefono && (
            <a href={telefonoHref(telefono)} className="db-chiamateci">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" style={{ flex: 'none' }}><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" /></svg>
              <span>{t.footer.chiamateci}</span>
              <span>{telefono}</span>
            </a>
          )}
        </div>
        <div className="db-footer-colonne">
          {indirizzo
            ? <a href={mappeHref(indirizzo)} className="db-footer-indirizzo" style={{ display: 'flex', flexDirection: 'column' }}>{righeIndirizzo(indirizzo).map((r) => <span key={r}>{r}</span>)}</a>
            : <div />}
          <div>{voci.map((v) => <a key={v.href} href={v.href}>{v.testo}</a>)}</div>
          <div>
            {instagram && <a href={instagram} rel="noopener noreferrer">Instagram {'↗\uFE0E'}</a>}
            <span className="db-quieto">{t.footer.sempre}</span>
          </div>
        </div>
        <p className="db-colophon">© {nome} · Birreria Chelsea House · British Pub · Imola · {t.dal}</p>
        <LinkLegali t={t} lang={lang} legale={legale} nome={nome} />
      </div>
    </footer>
  )
}
