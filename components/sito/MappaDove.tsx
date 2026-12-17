import type { Dizionario } from '@/lib/dizionario'
import { ALTEZZA, AREE_PARCHEGGIO, LARGHEZZA, TRACCIATI } from './mappaTracciati'

// Mappa disegnata di Dove siamo: poche strade, i punti di riferimento e i parcheggi più vicini.
// Posizioni in percentuale del riquadro (557 × 578 m, nord in alto); i nomi sono in HTML,
// così restano leggibili anche quando il disegno si rimpicciolisce sul telefono.
const PUB = { x: 30.2, y: 47.1 }

const PARCHEGGI = [
  { nome: 'Mercato ortofrutticolo', nota: { it: 'multipiano', en: 'multi-storey' }, minuti: 2, x: 23.6, y: 65.3, lat: 44.35146, lon: 11.71063 },
  { nome: 'Piazza Bianconcini', nota: null, minuti: 2, x: 10.6, y: 53.3, lat: 44.35192, lon: 11.70968 },
  { nome: 'Palestra Cavina', nota: null, minuti: 3, x: 31.8, y: 81.7, lat: 44.35063, lon: 11.7114 },
  { nome: 'Piazza Ragazzi del ’99', nota: null, minuti: 5, x: 85.9, y: 82.3, lat: 44.35056, lon: 11.71495 },
] as const

// a sinistra: il nome parte da x invece di esserci centrato (per i nomi vicini al bordo).
type Etichetta = { testo: string; x: number; y: number; ruota?: number; strada?: boolean; aSinistra?: boolean }

export function MappaDove({ t, lang, logo, nome }: { t: Dizionario['dove']; lang: 'it' | 'en'; logo: string; nome: string }) {
  const etichette: Etichetta[] = [
    { testo: 'Via Emilia', x: 52, y: 13.4, ruota: 36, strada: true },
    { testo: 'Viale Rivalta', x: 48.5, y: 53.2, ruota: 24, strada: true },
    { testo: 'Viale Zappi', x: 58, y: 74.6, ruota: -2, strada: true },
    { testo: t.duomo, x: 29.4, y: 25.3 },
    { testo: 'Porta Montanara', x: 3, y: 36.5, aSinistra: true },
    { testo: 'Piazza Matteotti', x: 80.1, y: 37.2 },
    { testo: 'Parco dell’Osservanza', x: 3, y: 93, aSinistra: true },
  ]
  return (
    <figure className="db-mappa">
      <div className="db-mappa-carta" style={{ aspectRatio: `${LARGHEZZA} / ${ALTEZZA}` }}>
        <svg viewBox={`0 0 ${LARGHEZZA} ${ALTEZZA}`} aria-hidden="true">
          <path className="db-mappa-parco" d={TRACCIATI.parco} />
          <path className="db-mappa-piazza" d={TRACCIATI.piazze} />
          <path className="db-mappa-edificio" d={TRACCIATI.duomo + TRACCIATI.porta} />
          {AREE_PARCHEGGIO.map((d, i) => <path key={i} className="db-mappa-area-p" d={d} />)}
          <path className="db-mappa-via" d={TRACCIATI.vie} />
          <path className="db-mappa-viale" d={TRACCIATI.viali} />
          <path className="db-mappa-emilia" d={TRACCIATI.emilia} />
        </svg>
        {etichette.map((e) => (
          <span key={e.testo} className={e.strada ? 'db-mappa-nome db-mappa-strada' : 'db-mappa-nome'}
            style={{ left: `${e.x}%`, top: `${e.y}%`, transform: `translate(${e.aSinistra ? 0 : -50}%, -50%) rotate(${e.ruota ?? 0}deg)` }} aria-hidden="true">{e.testo}</span>
        ))}
        {PARCHEGGI.map((p, i) => (
          <span key={p.nome} className="db-mappa-p" style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-hidden="true">{i + 1}</span>
        ))}
        <span className="db-mappa-pub" style={{ left: `${PUB.x}%`, top: `${PUB.y}%` }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- logo colorato con un filtro */}
          <img src={logo} alt="" />
          <span className="db-vh">{nome}</span>
        </span>
      </div>
      <figcaption className="db-mappa-legenda">
        <h3>{t.parcheggi}</h3>
        <ol>
          {PARCHEGGI.map((p, i) => (
            <li key={p.nome}>
              <span className="db-mappa-p" aria-hidden="true">{i + 1}</span>
              <a href={`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}`} rel="noopener noreferrer" aria-label={`${p.nome}, ${t.apriParcheggio}`}>
                {p.nome}{p.nota && <span className="db-mappa-nota"> · {p.nota[lang]}</span>}
              </a>
              <span className="db-mappa-min">{p.minuti} min {t.piedi}</span>
            </li>
          ))}
        </ol>
        <p>{t.areaBlu} <span className="db-mappa-osm">© OpenStreetMap</span></p>
      </figcaption>
    </figure>
  )
}
