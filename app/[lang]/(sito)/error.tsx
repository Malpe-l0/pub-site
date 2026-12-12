'use client'

import { useParams } from 'next/navigation'
import { PaginaErrore } from '@/components/sito/PaginaErrore'

const TESTI = {
  it: { titolo: 'Qualcosa è andato storto', riprova: 'Riprova', etichetta: 'Una pinta di birra rovesciata' },
  en: { titolo: 'Something went wrong', riprova: 'Try again', etichetta: 'An overturned pint of beer' },
}

/** Errore imprevisto in una pagina del sito: stessa pagina minimale della 404, con "Riprova". */
export default function ErroreSito({ retry }: { error: unknown; retry: () => void }) {
  const t = TESTI[useParams<{ lang: string }>().lang === 'en' ? 'en' : 'it']
  return (
    <PaginaErrore titolo={t.titolo} etichetta={t.etichetta}>
      <button type="button" className="db-btn db-btn-green" onClick={() => retry()}>{t.riprova}</button>
    </PaginaErrore>
  )
}
