import { getPopup } from '@/lib/dati'
import { popupDaMostrare } from '@/lib/popup'
import { dizionario, type Lang } from '@/lib/dizionario'
import { Popup } from '@/components/Popup'
import './sito.css'

export const dynamic = 'force-dynamic'

/** Guscio del sito da Baffo: ogni pagina mette la sua barra e il suo piede pagina, come nel design. */
export default async function LayoutSito({ children, params }: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const lang = (await params).lang as Lang
  const t = dizionario(lang)
  const avviso = popupDaMostrare(getPopup())

  return (
    <div className="db-sito">
      <a href="#contenuto" className="db-skip">{t.vaiAlContenuto}</a>
      {children}
      {avviso && <Popup titolo={avviso.titolo} messaggio={avviso.messaggio} testoChiudi={t.popup.chiudi} />}
    </div>
  )
}
