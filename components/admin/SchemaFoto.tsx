/**
 * Mini-layout della pagina iniziale che evidenzia dove compare una foto del pannello
 * «Aspetto e testi». È un wireframe fedele all'ordine delle sezioni del sito:
 * barra con logo, apertura divisa a metà (Menu | Eventi), orari, racconto con foto
 * verticale, elenco delle birre con il logo a sinistra.
 */
export type PostoFoto = 'logo' | 'hero' | 'fotoEventi' | 'fotoStoria' | 'birra'

export const DIDASCALIE: Record<PostoFoto, string> = {
  logo: 'In alto al centro, sopra la foto di apertura. Compare in tutte le pagine del sito.',
  hero: 'Prima schermata, metà sinistra (Menu). Da telefono è la prima foto in alto.',
  fotoEventi: 'Prima schermata, metà destra (Eventi). Da telefono sta sotto la foto del Menu.',
  fotoStoria: 'Sezione del racconto, sotto gli orari: foto verticale al centro.',
  birra: 'Elenco delle birre: piccolo logo a sinistra del nome della birra.',
}

const ACCENTO = '#e07a12'
const ACCENTO_BORDO = '#9a4f05'

export function SchemaFoto({ posto, riga = 0 }: { posto: PostoFoto; riga?: number }) {
  const on = (p: PostoFoto) => posto === p
  const meta = (p: PostoFoto) => on(p)
    ? { fill: ACCENTO, stroke: ACCENTO_BORDO, strokeWidth: 1.5 }
    : { fill: '#4b5a52', stroke: 'none' }
  const rigaAccesa = Math.min(Math.max(riga, 0), 3)
  return (
    <figure className="admin-schema" data-posto={posto}>
      <svg viewBox="0 0 120 220" aria-hidden="true" focusable="false">
        <rect x="0.5" y="0.5" width="119" height="219" rx="4" fill="#fbfaf6" stroke="#c9cfd4" />
        {/* Apertura: due metà */}
        <rect x="1" y="1" width="59" height="69" rx="3" {...meta('hero')} />
        <rect x="60" y="1" width="59" height="69" rx="3" {...meta('fotoEventi')} />
        <rect x="16" y="52" width="28" height="6" rx="3" fill="#fff" opacity=".8" />
        <rect x="76" y="52" width="28" height="6" rx="3" fill="#fff" opacity=".8" />
        {/* Barra: voci e logo */}
        {[18, 34, 50, 66, 82].map((x) => <rect key={x} x={x} y="6" width="12" height="2.5" rx="1.2" fill="#fff" opacity=".7" />)}
        <circle cx="60" cy="20" r="6.5" fill={on('logo') ? ACCENTO : '#e7e2d3'} stroke={on('logo') ? ACCENTO_BORDO : '#fff'} strokeWidth={on('logo') ? 1.5 : 1} />
        {/* Orari */}
        <rect x="30" y="76" width="60" height="14" rx="2" fill="#dfe5df" />
        <rect x="38" y="80" width="44" height="2" rx="1" fill="#9aa69f" />
        <rect x="38" y="84.5" width="34" height="2" rx="1" fill="#b6c0ba" />
        {/* Racconto */}
        <rect x="46" y="96" width="28" height="2.5" rx="1.2" fill="#8a958f" />
        <rect x="24" y="102" width="72" height="2" rx="1" fill="#c2c9c4" />
        <rect x="30" y="106" width="60" height="2" rx="1" fill="#c2c9c4" />
        <rect x="46" y="113" width="28" height="46" rx="2" {...(on('fotoStoria') ? meta('fotoStoria') : { fill: '#cfd6d1', stroke: 'none' })} />
        {/* Birre */}
        <rect x="40" y="166" width="40" height="3" rx="1.5" fill="#8a958f" />
        {[0, 1, 2, 3].map((i) => {
          const y = 175 + i * 10
          const acceso = on('birra') && i === rigaAccesa
          return <g key={i}>
            <rect x="12" y={y} width="7" height="7" rx="1.5" fill={acceso ? ACCENTO : '#d6dcd8'} stroke={acceso ? ACCENTO_BORDO : 'none'} strokeWidth="1.2" />
            <rect x="23" y={y + 1.5} width="38" height="2" rx="1" fill="#b6c0ba" />
            <rect x="23" y={y + 4.5} width="26" height="1.6" rx=".8" fill="#d0d6d2" />
            <rect x="74" y={y + 2.5} width="8" height="2" rx="1" fill="#b6c0ba" />
            <rect x="88" y={y + 2.5} width="9" height="2" rx="1" fill="#b6c0ba" />
            <rect x="101" y={y + 2.5} width="9" height="2" rx="1" fill="#b6c0ba" />
          </g>
        })}
      </svg>
      <figcaption>{DIDASCALIE[posto]}</figcaption>
    </figure>
  )
}
