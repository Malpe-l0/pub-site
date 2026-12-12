'use client'

import { useEffect, useRef } from 'react'
import type { Dizionario } from '@/lib/dizionario'
import { COOKIE_CONSENSO, DURATA_CONSENSO_S, leggiConsenso, valoreConsenso, type Scelta } from '@/lib/consenso'

export const EVENTO_PREFERENZE = 'db:preferenze-cookie'

type FinestraGa = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void } & Record<string, unknown>

/** Carica Google Analytics: solo dopo il consenso, funzioni pubblicitarie spente. */
function caricaAnalytics(gaId: string) {
  const w = window as unknown as FinestraGa
  w[`ga-disable-${gaId}`] = false
  if (document.getElementById('db-ga')) return
  w.dataLayer = w.dataLayer || []
  w.gtag = function gtag() { w.dataLayer!.push(arguments) } // eslint-disable-line prefer-rest-params
  w.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
  w.gtag('js', new Date())
  w.gtag('config', gaId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_expires: DURATA_CONSENSO_S,
  })
  const script = document.createElement('script')
  script.id = 'db-ga'
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`
  document.head.appendChild(script)
}

/** Revoca: ferma GA e cancella i suoi cookie (_ga, _ga_<ID>) su ogni dominio possibile. */
function fermaAnalytics(gaId: string) {
  const w = window as unknown as FinestraGa
  w[`ga-disable-${gaId}`] = true
  const parti = location.hostname.split('.')
  const domini = ['', ...parti.map((_, i) => '.' + parti.slice(i).join('.'))]
  for (const nome of document.cookie.split(/;\s*/).map((c) => c.split('=')[0]).filter((n) => n === '_ga' || n.startsWith('_ga_'))) {
    for (const d of domini) document.cookie = `${nome}=; Max-Age=0; Path=/${d ? `; Domain=${d}` : ''}`
  }
}

/**
 * Banner dei cookie (Linee guida del Garante, 10 giugno 2021): X che chiude
 * rifiutando, Rifiuta e Accetta di pari evidenza, link alla cookie policy.
 * Compare solo se nel pannello c'è un ID di Google Analytics. Il link
 * "Preferenze cookie" del piede pagina lo riapre in ogni momento.
 */
export function Consenso({ gaId, t, hrefCookie }: { gaId: string; t: Dizionario['consenso']; hrefCookie: string }) {
  // Il banner esce dal server nascosto: si mostra solo nel browser, dopo aver letto la scelta salvata.
  const banner = useRef<HTMLElement>(null)
  const mostra = (si: boolean) => { if (banner.current) banner.current.hidden = !si }

  useEffect(() => {
    const scelta = leggiConsenso(document.cookie)
    if (scelta === 'si') caricaAnalytics(gaId)
    else if (scelta === null) mostra(true)
    const riapri = () => { mostra(true); banner.current?.querySelector('button')?.focus() }
    window.addEventListener(EVENTO_PREFERENZE, riapri)
    return () => window.removeEventListener(EVENTO_PREFERENZE, riapri)
  }, [gaId])

  const scegli = (scelta: Scelta) => {
    const sicuro = location.protocol === 'https:' ? '; Secure' : ''
    document.cookie = `${COOKIE_CONSENSO}=${valoreConsenso(scelta)}; Max-Age=${DURATA_CONSENSO_S}; Path=/; SameSite=Lax${sicuro}`
    if (scelta === 'si') caricaAnalytics(gaId)
    else fermaAnalytics(gaId)
    mostra(false)
  }

  return (
    <section ref={banner} hidden className="db-consenso" role="dialog" aria-modal="false" aria-labelledby="db-consenso-titolo"
      onKeyDown={(e) => { if (e.key === 'Escape') scegli('no') }}>
      <button type="button" className="db-consenso-chiudi" onClick={() => scegli('no')} aria-label={t.chiudi}>×</button>
      <h2 id="db-consenso-titolo">{t.titolo}</h2>
      <p>{t.testo} <a href={hrefCookie}>{t.policy}</a></p>
      <div className="db-consenso-azioni">
        <button type="button" className="db-btn db-btn-sm" onClick={() => scegli('no')}>{t.rifiuta}</button>
        <button type="button" className="db-btn db-btn-sm" onClick={() => scegli('si')}>{t.accetta}</button>
      </div>
    </section>
  )
}

/** Link del piede pagina che riapre il banner. */
export function LinkPreferenze({ testo }: { testo: string }) {
  return (
    <button type="button" className="db-link-preferenze" onClick={() => window.dispatchEvent(new Event(EVENTO_PREFERENZE))}>
      {testo}
    </button>
  )
}
