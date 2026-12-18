'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { usePathname } from 'next/navigation'
import type { Dizionario, Lang } from '@/lib/dizionario'
import { telefonoHref } from '@/lib/contatti'

/**
 * dopoApertura: la voce compare nella barra solo dopo aver superato l'apertura,
 * dove c'è già il suo riquadro (Menu ed Eventi). Nel menu da telefono le voci ci
 * sono sempre: lì la barra non segue lo scorrimento, quindi il pulsante ≡ si apre
 * solo in cima alla pagina, dove una voce "dopo l'apertura" non comparirebbe mai.
 * eventi: la voce Eventi, che il piè di pagina non ripete.
 */
export type VoceBarra = { testo: string; href: string; dopoApertura?: boolean; eventi?: boolean; attiva?: boolean }

/**
 * Barra trasparente del design: voci su una riga, logo centrato sotto.
 * Il logo sparisce scorrendo; le voci Menu ed Eventi compaiono dopo l'apertura
 * (lì ci sono già i loro due riquadri); ogni voce
 * diventa verde quando passa sopra una zona chiara ([data-nav-zone='light']).
 */
export function Barra({ voci, t, lang, logo, nome, telefono, home, chiara = false }: {
  voci: VoceBarra[]
  t: Dizionario['nav']
  lang: Lang
  logo: string
  nome: string
  telefono: string
  home: string
  /** Pagina senza apertura (es. /menu): fondo crema, voci e logo verdi, stesso comportamento della home. */
  chiara?: boolean
}) {
  const percorsoAttuale = usePathname()
  const [scorso, setScorso] = useState(false)
  const [oltre, setOltre] = useState(false)
  const [chiare, setChiare] = useState<string[]>([])
  const [aperta, setAperta] = useState(false)
  const barra = useRef<HTMLElement>(null)
  const burger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let frame = 0
    const misura = () => {
      frame = 0
      const apertura = document.getElementById('top')
      if (apertura) {
        const r = apertura.getBoundingClientRect()
        setScorso(r.top < -24)
        setOltre(r.bottom < 66)
      } else {
        // Nessuna apertura: il logo sparisce appena si scorre, le voci ci sono tutte.
        setScorso(window.scrollY > 24)
        setOltre(true)
      }
      const zone = [...document.querySelectorAll<HTMLElement>('[data-nav-zone]')].map((z) => ({ r: z.getBoundingClientRect(), chiara: z.dataset.navZone === 'light' }))
      const voci = [...(barra.current?.querySelectorAll<HTMLElement>('[data-nav-item]') ?? [])]
      const nuove = voci.filter((el) => {
        const b = el.getBoundingClientRect()
        const x = b.left + b.width / 2, y = b.top + b.height / 2
        return zone.filter(({ r }) => x >= r.left && x < r.right && y >= r.top && y < r.bottom).pop()?.chiara ?? chiara
      }).map((el) => el.dataset.navItem ?? '')
      setChiare((prima) => (prima.join() === nuove.join() ? prima : nuove))
    }
    const pianifica = () => { if (!frame) frame = requestAnimationFrame(misura) }
    misura()
    window.addEventListener('scroll', pianifica, { passive: true })
    window.addEventListener('resize', pianifica)
    return () => {
      window.removeEventListener('scroll', pianifica)
      window.removeEventListener('resize', pianifica)
      cancelAnimationFrame(frame)
    }
  }, [chiara])

  const nascosta = (v: VoceBarra) => !!v.dopoApertura && !oltre
  // Una colonna per voce: le voci nascoste valgono 0 e si allargano quando compaiono.
  // La prima visibile è più stretta, come nel design.
  const visibili = voci.filter((v) => !nascosta(v))
  const colonne = voci.map((v) => {
    const peso = nascosta(v) ? 0 : v === visibili[0] ? 1 : oltre ? 1.5 : 2
    return `minmax(0, ${peso}fr)`
  }).join(' ')
  const tono = (chiave: string) => (!aperta && chiare.includes(chiave) ? 'chiaro' : undefined)
  const altra = lang === 'it' ? 'en' : 'it'
  // Il toggle punta sempre all'URL senza prefisso: il proxy salva la scelta e reindirizza.
  const cambio = `${percorsoAttuale.replace(/^\/en(?=\/|$)/, '') || '/'}?lingua=${altra}`

  return (
    <header ref={barra} className={chiara ? 'db-header db-header-pagina' : 'db-header'} data-scorso={scorso ? 'si' : undefined} data-oltre={oltre ? 'si' : undefined} data-aperta={aperta ? 'si' : undefined}
      style={{ '--nav-colonne': colonne } as CSSProperties}
      onKeyDown={(e) => { if (e.key === 'Escape' && aperta) { setAperta(false); burger.current?.focus() } }}>
      <div className="db-nav-row">
        <nav aria-label={t.principale} className="db-nav-links">
          {voci.map((v, i) => (
            <a key={v.href} href={v.href} className="db-nav-link" data-nav-item={`l${i}`} data-tono={tono(`l${i}`)}
              data-nascosta={nascosta(v) ? '' : undefined} aria-current={v.attiva ? 'page' : undefined} aria-hidden={nascosta(v) || undefined} tabIndex={nascosta(v) ? -1 : undefined}>{v.testo}</a>
          ))}
        </nav>
        <button ref={burger} type="button" className="db-burger" data-nav-item="menu" data-tono={tono('menu')} onClick={() => setAperta(!aperta)}
          aria-expanded={aperta} aria-controls="db-menu-mobile" aria-label={aperta ? t.chiudiMenu : t.apriMenu}>{aperta ? '×' : '≡'}</button>
        <div className="db-nav-actions">
          <a href={cambio} className="db-btn db-btn-sm db-btn-brass" aria-label={t.cambiaLingua} hrefLang={altra}>{t.linguaBreve}</a>
          {telefono && <a href={telefonoHref(telefono)} className={chiara ? 'db-btn db-btn-sm db-btn-green' : 'db-btn db-btn-sm'}>{t.chiama}</a>}
        </div>
      </div>
      <div className="db-logo-row">
        <a href={home} className="db-logo" aria-label={t.home}>
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG o immagine del pannello, colorata con un filtro */}
          <img src={logo} alt="" />
          <span className="db-logo-nome">{nome}</span>
          <span className="db-logo-dal">{lang === 'it' ? 'dal 1993' : 'since 1993'}</span>
        </a>
      </div>
      {aperta && (
        <nav id="db-menu-mobile" className="db-mobile-nav" aria-label={t.principale}>
          {voci.map((v) => <a key={v.href} href={v.href} onClick={() => setAperta(false)}>{v.testo}</a>)}
        </nav>
      )}
    </header>
  )
}

/** Barra della pagina galleria: fondo crema, voci verdi, nessun effetto di scorrimento. */
export function BarraChiara({ voci, t, lang, logo, nome, telefono, home, indietro }: {
  voci: VoceBarra[]
  t: Dizionario['nav']
  lang: Lang
  logo: string
  nome: string
  telefono: string
  home: string
  indietro: string
}) {
  const percorsoAttuale = usePathname()
  const altra = lang === 'it' ? 'en' : 'it'
  const cambio = `${percorsoAttuale.replace(/^\/en(?=\/|$)/, '') || '/'}?lingua=${altra}`
  return (
    <header className="db-header-chiaro">
      <div className="db-nav-row">
        <nav aria-label={t.principale} className="db-nav-links">
          {voci.map((v) => <a key={v.href} href={v.href} className="db-nav-link" aria-current={v.attiva ? 'page' : undefined}>{v.testo}</a>)}
        </nav>
        <a href={home} className="db-indietro">← {indietro}</a>
        <div className="db-nav-actions">
          <a href={cambio} className="db-btn db-btn-sm db-btn-brass" aria-label={t.cambiaLingua} hrefLang={altra}>{t.linguaBreve}</a>
          {telefono && <a href={telefonoHref(telefono)} className="db-btn db-btn-sm db-btn-green">{t.chiama}</a>}
        </div>
      </div>
      <div className="db-logo-row">
        <a href={home} className="db-logo" aria-label={t.home}>
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG o immagine del pannello, colorata con un filtro */}
          <img src={logo} alt="" />
          <span className="db-logo-nome">{nome}</span>
          <span className="db-logo-dal">{lang === 'it' ? 'dal 1993' : 'since 1993'}</span>
        </a>
      </div>
    </header>
  )
}
