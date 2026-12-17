/**
 * Screenshot vero della pagina iniziale con evidenziato il punto in cui compare una foto
 * o un testo di «Aspetto e testi». Le immagini stanno in public/anteprime e si
 * rigenerano con scripts/anteprime-aspetto.mjs quando cambia il design del sito.
 */
export const ANTEPRIME = new Set([
  'logo', 'hero', 'fotoEventi', 'fotoStoria', 'birra',
  'home.kicker', 'home.raccontoDefault', 'home.nostreBirre', 'home.birreBlurb', 'home.birreNota',
  'home.riquadroTesto', 'home.ilMenu', 'home.menuBlurb', 'home.laSala', 'dove.presentazione',
])

const DIDASCALIE: Record<string, string> = {
  logo: 'In alto al centro, in tutte le pagine del sito.',
  hero: 'Prima schermata, metà sinistra. Da telefono è la prima foto in alto.',
  fotoEventi: 'Prima schermata, metà destra. Da telefono sta sotto la foto del Menu.',
  fotoStoria: 'Sezione del racconto, sotto gli orari.',
  birra: 'Accanto al nome della birra, nell’elenco delle birre.',
}

export function AnteprimaSito({ chiave }: { chiave: string }) {
  if (!ANTEPRIME.has(chiave)) return <p className="admin-anteprima-nessuna">Al momento questo testo non compare sul sito.</p>
  const src = `/anteprime/${chiave}.webp`
  return (
    <figure className="admin-anteprima">
      <a href={src} target="_blank" rel="noopener" title="Apri lo screenshot a grandezza piena">
        {/* eslint-disable-next-line @next/next/no-img-element -- screenshot statici, già ridimensionati */}
        <img src={src} alt="Pagina del sito con evidenziato il punto in cui compare" loading="lazy" />
      </a>
      <figcaption>{DIDASCALIE[chiave] || 'Dove compare sul sito'}</figcaption>
    </figure>
  )
}
