import type { Dizionario } from '@/lib/dizionario'

// Parcheggi Area Blu più vicini al pub, con i minuti a piedi e il link a Maps.
const PARCHEGGI = [
  { nome: 'Mercato ortofrutticolo', nota: { it: 'multipiano', en: 'multi-storey' }, minuti: 2, lat: 44.35146, lon: 11.71063 },
  { nome: 'Piazza Bianconcini', nota: null, minuti: 2, lat: 44.35192, lon: 11.70968 },
  { nome: 'Palestra Cavina', nota: null, minuti: 3, lat: 44.35063, lon: 11.7114 },
  { nome: 'Piazza Ragazzi del ’99', nota: null, minuti: 5, lat: 44.35056, lon: 11.71495 },
] as const

export function ParcheggiDove({ t, lang }: { t: Dizionario['dove']; lang: 'it' | 'en' }) {
  return (
    <div className="db-parcheggi">
      <h3>{t.parcheggi}</h3>
      <ul>
        {PARCHEGGI.map((p) => (
          <li key={p.nome}>
            <span className="db-parcheggi-p" aria-hidden="true">P</span>
            <a href={`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}`} rel="noopener noreferrer" aria-label={`${p.nome}, ${t.apriParcheggio}`}>
              {p.nome}{p.nota && <span className="db-parcheggi-nota"> · {p.nota[lang]}</span>}
            </a>
            <span className="db-parcheggi-min">{p.minuti} min {t.piedi}</span>
          </li>
        ))}
      </ul>
      <p>{t.areaBlu}</p>
    </div>
  )
}
