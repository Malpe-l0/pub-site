import { richiediAdmin } from '@/lib/auth'
import { getCategorie, getImpostazioni } from '@/lib/dati'
import { CAMPI_TESTO } from '@/lib/branding'
import { salvaAspetto } from './azioni'
import { AnteprimaSito } from '@/components/admin/AnteprimaSito'
import { FileConRitaglio, type Formato } from '@/components/admin/FileConRitaglio'
import { Submit } from '@/components/admin/Submit'

// Le foto dell'apertura cambiano proporzione con lo schermo: si offrono più formati.
const APERTURA: Formato[] = [{ etichetta: 'verticale 4:5', rapporto: 4 / 5 }, { etichetta: 'quadrata 1:1', rapporto: 1 }, { etichetta: 'orizzontale 3:2', rapporto: 3 / 2 }]
const formati: Record<'hero' | 'fotoEventi' | 'fotoStoria', Formato[]> = { hero: APERTURA, fotoEventi: APERTURA, fotoStoria: [{ etichetta: 'racconto 9:16', rapporto: 9 / 16 }] }

export default async function Aspetto({ searchParams }: { searchParams: Promise<{ salvato?: string }> }) {
  await richiediAdmin('owner')
  const { branding: b } = getImpostazioni()
  const categorie = getCategorie()
  const foto = { logo: 'Logo del locale', hero: 'Foto principale (apertura, metà Menu)', fotoEventi: 'Foto dell’apertura, metà Eventi', fotoStoria: 'Foto del racconto' } as const
  const { salvato } = await searchParams
  return <><h1>Aspetto e testi</h1><p>Personalizza l’identità del locale. Le modifiche saranno visibili sul sito dopo il salvataggio.</p>
    {salvato && <p role="status">Personalizzazione salvata.</p>}
    <nav className="admin-anchor-nav" aria-label="Sezioni della personalizzazione"><a href="#identita">Identità</a><a href="#sezioni">Sezioni</a><a href="#testi">Testi</a><a href="#birre">Birre</a></nav>
    <form action={salvaAspetto}>
      <h2 id="identita">Identità del locale</h2><label>Colore principale<input name="colore" type="color" defaultValue={b.colore} required /></label>
      <p>Il colore viene adattato quando serve a mantenere leggibile il testo.</p><label>Carattere<select name="font" defaultValue={b.font}><option value="sans">Contemporaneo</option><option value="serif">Classico</option></select></label>
      <p>Immagini statiche fino a 8 MB; puoi sostituirne fino a 5 con un salvataggio.</p>
      {(['logo','hero','fotoEventi','fotoStoria'] as const).map(key => <div key={key} className="admin-foto-campo py-4"><div>
        <label>{foto[key]}{key==='logo'?<input type="file" name={key} accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml" />:<FileConRitaglio name={key} accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml" formati={formati[key]} />}</label>
        {b[key] && <><img src={b[key]} alt={`${foto[key]}: immagine attuale`} className="my-2 max-h-32 max-w-full" /><label><input type="checkbox" name={`rimuovi${key[0].toUpperCase()}${key.slice(1)}`} /> Rimuovi immagine</label></>}
      </div><AnteprimaSito chiave={key} /></div>)}
      <label>Descrizione della foto principale<input name="heroAlt" defaultValue={b.heroAlt} maxLength={250} /></label>
      <h2 id="sezioni">Sezioni della pagina iniziale</h2>{Object.entries(b.sezioni).map(([key,value]) => <label key={key}><input type="checkbox" name={`sezione_${key}`} defaultChecked={value} /> {{birre:'Birre',menu:'Menu',galleria:'Galleria',eventi:'Eventi',servizi:'Servizi'}[key]}</label>)}
      <h2 id="testi">Testi del sito</h2><p>Lascia un campo vuoto per usare il testo predefinito. La presentazione italiana usa la descrizione nelle Impostazioni quando non la personalizzi qui.</p>
      {(['it','en'] as const).map(lang => <details key={lang} className="my-4"><summary>{lang === 'it' ? 'Italiano' : 'English'}</summary>{Object.entries(CAMPI_TESTO).map(([key,label]) => <div key={key} className="admin-foto-campo py-2"><label>{label}<textarea name={`${lang}_${key}`} defaultValue={b.testi[lang][key] || ''} rows={2} maxLength={5000} /></label><AnteprimaSito chiave={key} /></div>)}</details>)}
      <h2 id="birre">Selezione delle birre</h2><p>Lascia vuoto il nome per togliere una birra. I campi vuoti in fondo consentono di aggiungerne altre.</p>
      <label>Riquadro sotto le birre (es. Beer Board)<select name="riquadroCategoria" defaultValue={String(b.riquadroCategoria)}><option value="0">Nessuno</option>{categorie.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>
      <p>Le voci della categoria scelta compaiono nel riquadro verde sotto le birre e non tra i filtri del menu.</p>
      {Array.from({length:Math.min(24,b.birre.length+3)},(_,i) => <details key={i} className="admin-beer-editor"><summary>{b.birre[i]?.nome || `Aggiungi birra ${i+1}`}</summary><fieldset><legend>Birra {i+1}</legend>
        <label>Nome<input name={`birra_${i}_nome`} defaultValue={b.birre[i]?.nome || ''} maxLength={100} /></label>
        <label>Stile<input name={`birra_${i}_stile`} defaultValue={b.birre[i]?.stile || ''} maxLength={100} /></label>
        <label>Descrizione<textarea name={`birra_${i}_descrizione`} defaultValue={b.birre[i]?.descrizione || ''} rows={2} maxLength={300} /></label>
        <label>Gradazione<input name={`birra_${i}_gradazione`} defaultValue={b.birre[i]?.gradazione || ''} maxLength={12} placeholder="4,9%" /></label>
        <label>Prezzo piccola<input name={`birra_${i}_piccola`} defaultValue={b.birre[i]?.piccola || ''} maxLength={20} placeholder="€ 3,50" /></label>
        <label>Prezzo media<input name={`birra_${i}_media`} defaultValue={b.birre[i]?.media || ''} maxLength={20} placeholder="€ 5,50" /></label>
        <div className="admin-foto-campo"><div><label>Logo<input type="file" name={`birra_${i}`} accept="image/*" /></label>
        {b.birre[i]?.logo && <><img src={b.birre[i].logo} alt="Logo attuale" className="my-2 h-16 w-auto" /><label><input type="checkbox" name={`rimuoviBirra_${i}`} /> Rimuovi logo</label></>}</div>
        <AnteprimaSito chiave="birra" /></div>
      </fieldset></details>)}<Submit>Salva personalizzazione</Submit>
    </form></>
}
