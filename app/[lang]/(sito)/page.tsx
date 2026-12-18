import type { Metadata } from 'next'
import { Fragment } from 'react'
import Image from 'next/image'
import { getEventiFuturi, getGalleriaPubblica, getImpostazioni, getMenuPubblico, getServiziAttivi } from '@/lib/dati'
import { dizionario, percorso, type Lang } from '@/lib/dizionario'
import { testoBrand } from '@/lib/branding'
import { eventiPerGiorno, giornoEvento, orarioEvento } from '@/lib/dataora'
import { prezzoVoce } from '@/lib/prezzi'
import { mappeHref, righeIndirizzo, telefonoHref } from '@/lib/contatti'
import { Barra, type VoceBarra } from '@/components/sito/Barra'
import { filtriMenu } from '@/lib/filtri-menu'
import { Piede } from '@/components/sito/Piede'
import { fotoDelLocale } from '@/components/sito/foto'
import { MappaDove } from '@/components/sito/MappaDove'
import { alternatiPagina, descrizioneSito, immagineCondivisione, urlSito } from '@/lib/seo'
import { datiStrutturatiHome, jsonLd } from '@/lib/dati-strutturati'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = (await params).lang as Lang
  // Titolo intero (senza il « — nome» del modello): si cambia da Aspetto e testi.
  const predefinito = dizionario(lang).apertura.titolo.split(', ').join(' · ')
  return {
    title: { absolute: testoBrand(getImpostazioni().branding, lang, 'home.titoloPagina', predefinito) },
    alternates: alternatiPagina(lang, ''),
  }
}

const LOGO_PREDEFINITO = '/dabaffo/baffi.svg'
const INSTAGRAM_PREDEFINITO = 'https://www.instagram.com/dabaffo_britishpub/'

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang
  const t = dizionario(lang)
  const imp = getImpostazioni()
  const brand = imp.branding
  const copia = (key: string, fallback: string) => testoBrand(brand, lang, key, fallback)
  const nome = imp.nomePub || 'da Baffo'
  const logo = brand.logo || LOGO_PREDEFINITO
  const instagram = imp.instagram || INSTAGRAM_PREDEFINITO

  const menu = getMenuPubblico().filter((c) => c.voci.length > 0)
  const riquadro = brand.riquadroCategoria ? menu.find((c) => c.id === brand.riquadroCategoria) : undefined
  const carta = menu.filter((c) => c !== riquadro)
  const filtriCibo = filtriMenu(carta).filter((f) => !f.bevanda)
  const vetrina = filtriCibo.find((f) => /hamburger|burger/i.test(f.nome)) ?? filtriCibo[0]
  const eventi = brand.sezioni.eventi ? getEventiFuturi() : []
  // Senza servizi attivi la sezione non compare, anche se è abilitata in Aspetto e testi.
  const servizi = brand.sezioni.servizi ? getServiziAttivi() : []
  const foto = fotoDelLocale(getGalleriaPubblica().foto, brand.legacy, lang).slice(0, 6)
  const mostra = {
    birre: brand.sezioni.birre && brand.birre.length > 0,
    menu: brand.sezioni.menu,
    galleria: brand.sezioni.galleria && foto.length > 0,
    eventi: brand.sezioni.eventi,
  }

  const voci: VoceBarra[] = [
    ...(mostra.birre ? [{ testo: t.nav.voci[0], href: '#birre' }] : []),
    ...(mostra.menu ? [{ testo: t.nav.voci[1], href: percorso(lang, '/menu'), dopoApertura: true }] : []),
    ...(mostra.galleria ? [{ testo: t.nav.voci[2], href: '#galleria' }] : []),
    { testo: t.nav.voci[3], href: '#dove' },
    ...(mostra.eventi ? [{ testo: t.nav.eventi, href: '#eventi', dopoApertura: true, eventi: true }] : []),
  ]
  const primo = eventi[0]
  const base = await urlSito()
  const schema = datiStrutturatiHome({
    imp, base, url: `${base}${alternatiPagina(lang, '').canonical}`,
    descrizione: descrizioneSito(imp, lang), immagine: immagineCondivisione(imp), eventi,
  })

  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
    <Barra voci={voci} t={t.nav} lang={lang} logo={logo} nome={nome} telefono={imp.telefono} home="#top" />
    <main id="contenuto" className="db-main" tabIndex={-1}>
      <section id="top" className="db-apertura">
        <h1 className="db-vh">{t.apertura.titolo}</h1>
        <div className="db-meta">
          {brand.hero && <Image className="db-meta-foto" src={brand.hero} alt={brand.heroAlt || t.apertura.altMenu} fill sizes="(max-width: 859px) 100vw, 50vw" preload />}
          <div className="db-meta-velo" />
          <div className="db-meta-testo">
            <h2>{t.apertura.menu}</h2>
            <p>{t.apertura.menuFrase}</p>
            <a href={percorso(lang, '/menu')} className="db-btn">{t.apertura.vediMenu}</a>
          </div>
        </div>
        <div className="db-meta">
          {brand.fotoEventi && <Image className="db-meta-foto" src={brand.fotoEventi} alt={t.apertura.altEventi} fill sizes="(max-width: 859px) 100vw, 50vw" preload />}
          <div className="db-meta-velo" />
          <div className="db-meta-testo">
            <h2>{t.apertura.eventi}</h2>
            {primo && mostra.eventi
              ? <><p>{primo.titolo}</p><a href="#eventi" className="db-btn">{t.apertura.scopriEvento}</a></>
              : <><p>{t.apertura.nessunEvento}</p><a href={instagram} className="db-btn" rel="noopener noreferrer">Instagram {'↗\uFE0E'}</a></>}
          </div>
        </div>
      </section>

      {imp.orari.length > 0 && (
        <section id="orari" className="db-orari" aria-labelledby="orari-titolo">
          <div className="db-orari-box">
            <h2 id="orari-titolo" className="db-kicker">{t.orari.titolo}</h2>
            <p className="db-orari-sotto">{t.orari.pub}</p>
            <div className="db-orari-righe">
              {imp.orari.map((o, i) => <Fragment key={i}><span>{o.giorni}</span><span>{o.orario}</span></Fragment>)}
            </div>
          </div>
        </section>
      )}

      <section id="storia" className="db-storia" data-nav-zone="light" aria-labelledby="storia-titolo">
        <h2 id="storia-titolo" className="db-kicker">{copia('home.kicker', t.storia.kicker)}</h2>
        <p>{copia('home.raccontoDefault', t.storia.testo)}</p>
        {brand.fotoStoria && (
          <div className="db-storia-foto">
            <Image src={brand.fotoStoria} alt={t.storia.altFoto} width={920} height={1636} sizes="(max-width: 520px) 100vw, 460px"
              style={brand.fotoStoria === '/taproom/dabaffo-guinness.jpg' ? { objectPosition: '75% center' } : undefined} />
          </div>
        )}
      </section>

      {mostra.birre && (
        <section id="birre" className="db-birre" data-nav-zone="light">
          <div className="db-birre-box">
            <header className="db-heading">
              <h2>{copia('home.nostreBirre', t.birre.titolo)}</h2>
              <p>{copia('home.birreBlurb', t.birre.lede)}</p>
            </header>
            <div className="db-spine">
              <div className="db-spine-testa" aria-hidden="true">
                <span /><span>{t.birre.vol}</span><span>{t.birre.piccola}</span><span>{t.birre.media}</span>
              </div>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                {brand.birre.map((b, i) => (
                  <li key={`${b.nome}-${i}`} className="db-spina">
                    <div className="db-spina-info">
                      <div className="db-spina-logo">
                        {b.logo
                          // eslint-disable-next-line @next/next/no-img-element -- loghi piccoli, PNG o SVG del pannello
                          ? <img src={b.logo} alt="" loading="lazy" />
                          : <svg viewBox="0 0 40 56" aria-hidden="true"><path d="M6 4h28l-4 48H10z" fill="#c9a44a" /><path d="M6 4h28l-.9 10H6.9z" fill="#fbf7ee" /><path d="M6 4h28l-4 48H10z" fill="none" stroke="#34533b" strokeWidth="1.5" strokeLinejoin="round" /></svg>}
                      </div>
                      <div className="db-spina-testi">
                        <h3 className="db-spina-nome">{b.nome}</h3>
                        {(b.descrizione || b.stile) && <p className="db-spina-desc">{b.descrizione || b.stile}</p>}
                      </div>
                    </div>
                    <span className="db-spina-num db-spina-vol"><span className="db-vh">{t.birre.vol} </span>{b.gradazione}</span>
                    <span className="db-spina-num db-spina-prezzo"><span className="db-vh">{t.birre.piccola} </span>{b.piccola}</span>
                    <span className="db-spina-num db-spina-prezzo"><span className="db-vh">{t.birre.media} </span>{b.media}</span>
                  </li>
                ))}
              </ul>
              <p className="db-spine-nota">{copia('home.birreNota', t.birre.nota)}</p>
            </div>
            {riquadro && (
              <div className="db-riquadro" data-nav-zone="dark">
                <div>
                  <h3>{riquadro.nome}</h3>
                  <p>{copia('home.riquadroTesto', t.birre.riquadro)}</p>
                </div>
                <div className="db-riquadro-righe">
                  {riquadro.voci.map((v) => (
                    <div key={v.id} className="db-riquadro-riga">
                      <span>{v.nome}{v.descrizione && <> <small>{v.descrizione}</small></>}</span>
                      <span>{prezzoVoce(v)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {mostra.menu && (
        <section id="menu" className="db-menu" data-nav-zone="light">
          <div className="db-menu-box">
            <header className="db-heading">
              <h2>{copia('home.ilMenu', t.menu.titolo)}</h2>
              <p>{copia('home.menuBlurb', t.menu.lede)}</p>
            </header>
            {/* Nella home solo un assaggio: gli hamburger (o, se non ci sono, il primo filtro dei
                cibi), poi il pulsante per la pagina del menu completo. */}
            {vetrina
              ? <div className="db-menu-gruppi">
                  {vetrina.categorie.map((c) => (
                    <section key={c.id} className="db-menu-gruppo" aria-labelledby={`db-home-cat-${c.id}`}>
                      <h3 id={`db-home-cat-${c.id}`}>{c.nome}</h3>
                      {c.nota && <p className="db-menu-nota">{c.nota}</p>}
                      <ul className="db-menu-voci">
                        {c.voci.map((v) => (
                          <li key={v.id} className="db-voce">
                            <div className="db-voce-riga">
                              <h4 className="db-voce-nome">{v.nome}</h4>
                              <span className="db-voce-prezzo">{prezzoVoce(v)}</span>
                            </div>
                            {v.descrizione && <p className="db-voce-desc">{v.descrizione}</p>}
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              : <p className="db-voce-desc">{t.menu.inAggiornamento}</p>}
            <div><a href={percorso(lang, '/menu')} className="db-btn db-btn-green">{t.menu.completo} <span aria-hidden="true">→</span></a></div>
          </div>
        </section>
      )}

      {mostra.galleria && (
        <section id="galleria" className="db-galleria" aria-labelledby="galleria-titolo">
          <h2 id="galleria-titolo" className="db-kicker">{copia('home.laSala', t.galleria.titolo)}</h2>
          <p>{t.galleria.lede}</p>
          <ul className="db-galleria-griglia">
            {foto.map((f, i) => (
              <li key={`${f.src}-${i}`}>
                <Image src={f.src} alt={f.didascalia || t.galleria.altFoto} fill sizes="(max-width: 859px) 50vw, 330px" />
              </li>
            ))}
          </ul>
          <div className="db-galleria-link">
            <a href={percorso(lang, '/galleria')} className="db-sottolinea">{t.galleria.tutta} <span className="db-freccia-giu" aria-hidden="true">→</span></a>
            <a href={instagram} className="db-sottolinea db-instagram" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r=".6" fill="currentColor" /></svg>
              <span>Instagram</span>
            </a>
          </div>
        </section>
      )}

      <section id="dove" className="db-dove" data-nav-zone="light">
        <div className="db-dove-testo">
          <header className="db-heading">
            <h2>{t.dove.titolo}</h2>
            <p>{copia('dove.presentazione', t.dove.lede)}</p>
          </header>
          <dl className="db-dove-dati">
            {imp.indirizzo && <div><dt>{t.dove.indirizzo}</dt><dd>{righeIndirizzo(imp.indirizzo).join('\n')}</dd></div>}
            {imp.telefono && <div><dt>{t.dove.telefono}</dt><dd><a href={telefonoHref(imp.telefono)}>{imp.telefono}</a></dd></div>}
          </dl>
          <div className="db-dove-azioni">
            {imp.indirizzo && <a href={mappeHref(imp.indirizzo)} className="db-btn db-btn-green" rel="noopener noreferrer">{t.dove.apriMaps} {'↗\uFE0E'}</a>}
          </div>
        </div>
        <MappaDove t={t.dove} lang={lang} logo={logo} nome={nome} />
      </section>

      {mostra.eventi && (
        <section id="eventi" className="db-eventi" data-nav-zone="light" aria-labelledby="eventi-titolo">
          <h2 id="eventi-titolo" className="db-kicker">{t.eventi.titolo}</h2>
          {eventi.length > 0
            ? (
              <div className="db-eventi-giorni">
                {eventiPerGiorno(eventi).map((g) => (
                  <section key={g.chiave} className="db-eventi-giorno" aria-labelledby={`giorno-${g.chiave}`}>
                    <h3 id={`giorno-${g.chiave}`} className="db-eventi-data">{giornoEvento(g.prossima, lang)}</h3>
                    <ul className="db-eventi-griglia">
                      {g.eventi.map((e) => (
                        <li key={e.id}>
                          <article className="db-evento">
                            <div className="db-evento-foto">
                              {e.immagine
                                ? <Image className="db-evento-locandina" src={`/uploads/${e.immagine}`} alt={t.eventi.locandina + e.titolo} fill sizes="(max-width: 420px) 100vw, 360px" />
                                // eslint-disable-next-line @next/next/no-img-element -- logo colorato con un filtro
                                : <img className="db-evento-baffi" src={logo} alt="" />}
                            </div>
                            <p className="db-evento-quando">{orarioEvento(e.prossima, e.settimanale, e.oraFine, lang)}</p>
                            <h4>{e.titolo}</h4>
                            {e.descrizione && <p>{e.descrizione}</p>}
                          </article>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )
            : <p className="db-eventi-vuoto">{t.eventi.nessuno}</p>}
          <a href={instagram} className="db-eventi-link" rel="noopener noreferrer">{t.eventi.tutti} {'↗\uFE0E'}</a>
        </section>
      )}

      {servizi.length > 0 && (
        <section id="servizi" className="db-servizi" data-nav-zone="light" aria-labelledby="servizi-titolo">
          <h2 id="servizi-titolo" className="db-kicker">{t.servizi.titolo}</h2>
          <p>{t.servizi.lede}</p>
          <ul className="db-servizi-elenco">
            {servizi.map((s) => (
              <li key={s.id} className="db-servizio">
                {s.logo
                  ? <>
                    {/* eslint-disable-next-line @next/next/no-img-element -- loghi piccoli caricati dal pannello */}
                    <img src={`/uploads/${s.logo}`} alt={s.nome} loading="lazy" />
                  </>
                  : <span className="db-servizio-nome">{s.nome}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
    <Piede t={t} lang={lang} legale={imp.legale} nome={nome} indirizzo={imp.indirizzo} telefono={imp.telefono} instagram={instagram} voci={voci.filter((v) => !v.eventi)} logo={logo} />
  </>
}
