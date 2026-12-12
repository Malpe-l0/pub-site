'use client'

import { useParams } from 'next/navigation'
import { PaginaErrore } from '@/components/sito/PaginaErrore'

const TESTI = {
  it: { titolo: 'Qualcosa si è rovesciato.', testo: 'La pagina non si è caricata come doveva. Riprova tra un attimo.', riprova: 'Riprova', home: 'Torna alla home', etichetta: 'Un boccale di birra rovesciato' },
  en: { titolo: 'Something got spilled.', testo: 'The page didn’t load as it should. Please try again in a moment.', riprova: 'Try again', home: 'Back to the home page', etichetta: 'An overturned beer mug' },
}

/** Errore imprevisto in una pagina del sito: stesso boccale della 404, con "Riprova". */
export default function ErroreSito({ retry }: { error: unknown; retry: () => void }) {
  const lang = useParams<{ lang: string }>().lang === 'en' ? 'en' : 'it'
  const t = TESTI[lang]
  return (
    <PaginaErrore titolo={t.titolo} testo={t.testo} etichetta={t.etichetta}>
      <button type="button" className="db-btn db-btn-green" onClick={() => retry()}>{t.riprova}</button>
      <a href={lang === 'en' ? '/en' : '/'} className="db-btn db-btn-outline">{t.home}</a>
    </PaginaErrore>
  )
}
