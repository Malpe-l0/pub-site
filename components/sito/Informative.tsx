import Link from 'next/link'
import type { Impostazioni } from '@/lib/tipi'
import type { Lang } from '@/lib/dizionario'
import { righeIndirizzo } from '@/lib/contatti'

/** Data dell'ultima modifica dei testi qui sotto: aggiornala quando li cambi. */
export const AGGIORNAMENTO_INFORMATIVE = { it: '10 dicembre 2026', en: '10 December 2026' }

type Riga = [nome: string, scopo: string, durata: string, tipo: string]

function titolare(imp: Impostazioni) {
  const l = imp.legale
  return {
    nome: l.ragioneSociale || imp.nomePub || 'da Baffo',
    sede: l.sedeLegale || righeIndirizzo(imp.indirizzo).join(', '),
    piva: l.partitaIva,
    email: l.emailPrivacy || imp.email,
    telefono: imp.telefono,
  }
}

function Contatti({ imp, lang }: { imp: Impostazioni; lang: Lang }) {
  const t = titolare(imp)
  const it = lang === 'it'
  return (
    <p>
      {t.nome}{t.sede && <>, {t.sede}</>}
      {t.piva && <>, {it ? 'P.IVA' : 'VAT no.'} {t.piva}</>}.{' '}
      {t.email && <>{it ? 'Email' : 'Email'}: <a href={`mailto:${t.email}`}>{t.email}</a>. </>}
      {t.telefono && <>{it ? 'Telefono' : 'Phone'}: {t.telefono}.</>}
    </p>
  )
}

export function Privacy({ imp, lang }: { imp: Impostazioni; lang: Lang }) {
  const ga = Boolean(imp.legale.gaId)
  const hosting = imp.legale.hosting
  if (lang === 'en') return <>
    <h2>Data controller</h2>
    <Contatti imp={imp} lang={lang} />
    <h2>What data we process and why</h2>
    <h3>Browsing data</h3>
    <p>When you visit the site, the server automatically records technical data such as your IP address, the date and time, the page requested and your browser. We use it only to run the site and keep it secure (legitimate interest, Art. 6(1)(f) GDPR). It is kept for as long as needed for these purposes{hosting ? <> and is processed by our hosting provider, {hosting}</> : null}.</p>
    <h3>Cookies</h3>
    <p>The site uses technical cookies that need no consent{ga ? ', and Google Analytics statistics cookies only if you accept them' : ''}. Details are in the <Link href="/en/cookie">cookie policy</Link>.</p>
    {ga && <>
      <h3>Statistics (Google Analytics)</h3>
      <p>With your consent (Art. 6(1)(a) GDPR) we use Google Analytics 4 to count visits and see which pages are read, in aggregate form. Google Ireland Limited processes the data on our behalf; advertising features and Google Signals are switched off and data is kept for 2 months. Data may be transferred to Google LLC in the United States, which is certified under the EU-US Data Privacy Framework (Commission adequacy decision of 10 July 2023). You can withdraw consent at any time from “Cookie preferences” at the bottom of every page.</p>
    </>}
    <h3>When you contact us</h3>
    <p>If you call us, write to us or message us on Instagram, we use your details only to reply and, for bookings, to keep your table (pre-contractual measures, Art. 6(1)(b) GDPR). We keep them for as long as the conversation or booking requires.</p>
    <h2>Who receives the data</h2>
    <p>{hosting ? <>Our hosting provider ({hosting}){ga ? ' and Google Ireland Limited' : ''}, as data processors.</> : ga ? 'Our hosting provider and Google Ireland Limited, as data processors.' : 'Our hosting provider, as data processor.'} We do not sell your data or use it for profiling.</p>
    <h2>Your rights</h2>
    <p>You may ask for access to your data, its correction or erasure, restriction of processing, data portability, and object to processing (Arts. 15–22 GDPR), by writing to the contact above. You can also lodge a complaint with the Italian Data Protection Authority, <a href="https://www.garanteprivacy.it" rel="noopener noreferrer">garanteprivacy.it</a>.</p>
  </>
  return <>
    <h2>Titolare del trattamento</h2>
    <Contatti imp={imp} lang={lang} />
    <h2>Quali dati trattiamo e perché</h2>
    <h3>Dati di navigazione</h3>
    <p>Quando visiti il sito, il server registra in automatico dati tecnici come indirizzo IP, data e ora, pagina richiesta e browser. Li usiamo solo per far funzionare il sito e proteggerlo (legittimo interesse, art. 6, par. 1, lett. f del GDPR). Sono conservati per il tempo necessario a questi scopi{hosting ? <> e trattati dal nostro fornitore di hosting, {hosting}</> : null}.</p>
    <h3>Cookie</h3>
    <p>Il sito usa cookie tecnici, che non richiedono consenso{ga ? ', e cookie statistici di Google Analytics solo se li accetti' : ''}. I dettagli sono nella <Link href="/cookie">cookie policy</Link>.</p>
    {ga && <>
      <h3>Statistiche (Google Analytics)</h3>
      <p>Con il tuo consenso (art. 6, par. 1, lett. a del GDPR) usiamo Google Analytics 4 per contare le visite e capire quali pagine vengono lette, in forma aggregata. Google Ireland Limited tratta i dati per nostro conto; funzioni pubblicitarie e Google Signals sono disattivati e i dati sono conservati per 2 mesi. I dati possono essere trasferiti a Google LLC negli Stati Uniti, certificata secondo il Data Privacy Framework UE-USA (decisione di adeguatezza della Commissione del 10 luglio 2023). Puoi revocare il consenso in qualsiasi momento da «Preferenze cookie» in fondo a ogni pagina.</p>
    </>}
    <h3>Quando ci contatti</h3>
    <p>Se ci chiami, ci scrivi o ci mandi un messaggio su Instagram, usiamo i tuoi dati solo per risponderti e, per le prenotazioni, per tenerti il tavolo (misure precontrattuali, art. 6, par. 1, lett. b del GDPR). Li conserviamo per il tempo necessario alla conversazione o alla prenotazione.</p>
    <h2>A chi vanno i dati</h2>
    <p>{hosting ? <>Al nostro fornitore di hosting ({hosting}){ga ? ' e a Google Ireland Limited' : ''}, come responsabili del trattamento.</> : ga ? 'Al nostro fornitore di hosting e a Google Ireland Limited, come responsabili del trattamento.' : 'Al nostro fornitore di hosting, come responsabile del trattamento.'} Non vendiamo i tuoi dati e non li usiamo per profilarti.</p>
    <h2>I tuoi diritti</h2>
    <p>Puoi chiedere l’accesso ai tuoi dati, la rettifica o la cancellazione, la limitazione del trattamento, la portabilità, e opporti al trattamento (artt. 15–22 del GDPR), scrivendo ai contatti qui sopra. Puoi anche proporre reclamo al Garante per la protezione dei dati personali, <a href="https://www.garanteprivacy.it" rel="noopener noreferrer">garanteprivacy.it</a>.</p>
  </>
}

function TabellaCookie({ righe, lang }: { righe: Riga[]; lang: Lang }) {
  const it = lang === 'it'
  return (
    <div className="db-tabella-scorre">
      <table className="db-tabella">
        <thead><tr><th scope="col">{it ? 'Nome' : 'Name'}</th><th scope="col">{it ? 'A cosa serve' : 'Purpose'}</th><th scope="col">{it ? 'Durata' : 'Duration'}</th><th scope="col">{it ? 'Tipo' : 'Type'}</th></tr></thead>
        <tbody>{righe.map(([n, s, d, tipo]) => <tr key={n}><th scope="row"><code>{n}</code></th><td>{s}</td><td>{d}</td><td>{tipo}</td></tr>)}</tbody>
      </table>
    </div>
  )
}

export function Cookie({ imp, lang }: { imp: Impostazioni; lang: Lang }) {
  const ga = Boolean(imp.legale.gaId)
  if (lang === 'en') {
    const tecnici: Riga[] = [
      ['lingua', 'Remembers the language you chose', '1 year', 'Technical, first party'],
      ...(ga ? [['consenso-cookie', 'Remembers your cookie choice', '6 months', 'Technical, first party'] as Riga] : []),
      ['sessione-admin-v2', 'Keeps staff signed in to the admin panel (staff only)', '7 days', 'Technical, first party'],
      ['instagram-oauth', 'Protects the Instagram connection (staff only)', '10 minutes', 'Technical, first party'],
    ]
    return <>
      <p>Cookies are small files a site stores in your browser. This site uses only the ones listed here.</p>
      <h2>Technical cookies</h2>
      <p>They are needed for the site to work and require no consent (Art. 122 of the Italian Privacy Code). The site also keeps a note in your browser’s session storage so a notice you closed does not reappear; it is deleted when you close the tab.</p>
      <TabellaCookie righe={tecnici} lang={lang} />
      {ga ? <>
        <h2>Statistics cookies (Google Analytics)</h2>
        <p>Set only if you click “Accept” in the banner. They count visits in aggregate form; advertising features are switched off. Provider: Google Ireland Limited, <a href="https://policies.google.com/privacy" rel="noopener noreferrer">privacy policy</a>.</p>
        <TabellaCookie righe={[['_ga', 'Tells visits apart for statistics', '6 months', 'Statistics, third party (Google)'], [`_ga_${imp.legale.gaId.slice(2)}`, 'Keeps the state of the visit for statistics', '6 months', 'Statistics, third party (Google)']]} lang={lang} />
        <h2>Your choices</h2>
        <p>Closing the banner with the X or clicking “Reject” means no statistics cookies. Your choice is remembered for 6 months. You can change it at any time from “Cookie preferences” at the bottom of every page; if you withdraw consent, the Google Analytics cookies are deleted.</p>
      </> : <p>The site does not use statistics, profiling or third-party cookies.</p>}
      <p>You can also delete or block cookies from your browser settings. More in the <Link href="/en/privacy">privacy policy</Link>.</p>
    </>
  }
  const tecnici: Riga[] = [
    ['lingua', 'Ricorda la lingua che hai scelto', '1 anno', 'Tecnico, di prima parte'],
    ...(ga ? [['consenso-cookie', 'Ricorda la tua scelta sui cookie', '6 mesi', 'Tecnico, di prima parte'] as Riga] : []),
    ['sessione-admin-v2', 'Tiene aperto l’accesso al pannello (solo per chi gestisce il sito)', '7 giorni', 'Tecnico, di prima parte'],
    ['instagram-oauth', 'Protegge il collegamento a Instagram (solo per chi gestisce il sito)', '10 minuti', 'Tecnico, di prima parte'],
  ]
  return <>
    <p>I cookie sono piccoli file che un sito salva nel browser. Questo sito usa solo quelli elencati qui.</p>
    <h2>Cookie tecnici</h2>
    <p>Servono al funzionamento del sito e non richiedono consenso (art. 122 del Codice privacy). Il sito salva anche una nota nella memoria di sessione del browser, per non mostrarti di nuovo un avviso che hai chiuso; si cancella quando chiudi la scheda.</p>
    <TabellaCookie righe={tecnici} lang={lang} />
    {ga ? <>
      <h2>Cookie statistici (Google Analytics)</h2>
      <p>Vengono installati solo se scegli «Accetta» nel banner. Contano le visite in forma aggregata; le funzioni pubblicitarie sono disattivate. Fornitore: Google Ireland Limited, <a href="https://policies.google.com/privacy?hl=it" rel="noopener noreferrer">informativa privacy</a>.</p>
      <TabellaCookie righe={[['_ga', 'Distingue le visite per le statistiche', '6 mesi', 'Statistico, di terza parte (Google)'], [`_ga_${imp.legale.gaId.slice(2)}`, 'Mantiene lo stato della visita per le statistiche', '6 mesi', 'Statistico, di terza parte (Google)']]} lang={lang} />
      <h2>Le tue scelte</h2>
      <p>Chiudere il banner con la X o scegliere «Rifiuta» significa nessun cookie statistico. La scelta viene ricordata per 6 mesi. Puoi cambiarla quando vuoi da «Preferenze cookie» in fondo a ogni pagina; se revochi il consenso, i cookie di Google Analytics vengono cancellati.</p>
    </> : <p>Il sito non usa cookie statistici, di profilazione o di terze parti.</p>}
    <p>Puoi anche cancellare o bloccare i cookie dalle impostazioni del browser. Altre informazioni nella <Link href="/privacy">privacy policy</Link>.</p>
  </>
}
