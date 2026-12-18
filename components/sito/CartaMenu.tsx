'use client'

import { useId, useState } from 'react'
import type { CategoriaConVoci, VoceMenu } from '@/lib/tipi'
import { perTipo } from '@/lib/menu'

function Riga({ v, euro }: { v: VoceMenu; euro: Intl.NumberFormat }) {
  return (
    <li className="pub-menu-item">
      <div className="pub-menu-item-top"><h4>{v.nome}</h4><span aria-hidden className="pub-menu-dots" /><span className="pub-price">{euro.format(v.prezzoCentesimi / 100)}</span></div>
      {v.descrizione && <p>{v.descrizione}</p>}
    </li>
  )
}

export function CartaMenu({ categorie, locale, vediTutto, hrefMenu }: {
  categorie: CategoriaConVoci[]
  locale: string
  vediTutto: string
  hrefMenu: string
}) {
  const gruppi = perTipo(categorie)
  const ordinate = [...gruppi.cibo, ...gruppi.bevande]
  const [attiva, setAttiva] = useState(ordinate[0]?.id)
  const id = useId()
  const corrente = ordinate.find((c) => c.id === attiva) ?? ordinate[0]
  if (!corrente) return null
  const euro = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' })
  const it = locale.startsWith('it')
  const righe = [
    { chiave: 'cibo', etichetta: it ? 'Cibo' : 'Food', voci: gruppi.cibo },
    { chiave: 'bevande', etichetta: it ? 'Bevande' : 'Drinks', voci: gruppi.bevande },
  ].filter((r) => r.voci.length > 0)

  return (
    <div className="pub-menu-preview">
      <div className="pub-categories-rows">
        {righe.map((r) => (
          <div key={r.chiave} className="pub-categories" role="group" aria-label={r.etichetta}>
            {r.voci.map((c) => <button key={c.id} type="button" aria-pressed={c.id === corrente.id} aria-controls={`${id}-content`} onClick={() => setAttiva(c.id)}>{c.nome}</button>)}
          </div>
        ))}
      </div>
      <section id={`${id}-content`} aria-labelledby={`${id}-title`}>
        <h3 id={`${id}-title`} className="pub-menu-category-title">{corrente.nome}</h3>
        <ul className="pub-menu-rows">{corrente.voci.map((v) => <Riga key={v.id} v={v} euro={euro} />)}</ul>
      </section>
      <div className="pub-menu-more"><a href={hrefMenu} className="pub-button pub-button-outline">{vediTutto}<span aria-hidden>→</span></a></div>
    </div>
  )
}
