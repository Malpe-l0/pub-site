import Link from 'next/link'
import {redirect} from 'next/navigation'
import {instagramAttivo} from '@/lib/instagram-attivo'
import {richiediAdmin} from '@/lib/auth'
import {getStatoInstagram,getStatoWorker,configurazioneOAuth} from '@/lib/instagram'
import {StatoInstagram,dataAdmin} from '@/components/admin/StatoInstagram'
import {Submit} from '@/components/admin/Submit'
import {collegaInstagram,scollega,verifica,sincronizza,collegaManuale} from './azioni'
const errori:Record<string,string>={configurazione:'Il collegamento guidato non è ancora configurato. Contatta chi gestisce il sito.',annullato:'Hai annullato il collegamento. L’account precedente resta invariato.',oauth:'Il collegamento è scaduto o non è riuscito. Avvialo di nuovo da questo pannello.',token:'Il token è scaduto o non è valido. Ricollega Instagram.',permessi:'Manca il permesso di leggere le foto. Ricollega l’account e autorizza la lettura.',account:'Account Instagram e autorizzazione non corrispondono.',rete:'Instagram non risponde. Riprova più tardi.',conflitto:'Il collegamento è cambiato durante l’operazione. Riprova.'}
const esiti:Record<string,string>={collegato:'Account collegato e verificato. Ora puoi importare le foto.',scollegato:'Account scollegato. Le foto Instagram sono state rimosse dal sito; le foto manuali sono conservate.',verificato:'Account e lettura delle foto verificati.',sincronizzato:'Sincronizzazione completata.'}
export default async function Instagram({searchParams}:{searchParams:Promise<{errore?:string;esito?:string}>}){
  await richiediAdmin('owner')
  if(!instagramAttivo()) redirect('/admin')
  const ig=getStatoInstagram(),worker=getStatoWorker(),oauth=configurazioneOAuth(),q=await searchParams
  return <><div className="admin-page-heading"><h1>Instagram</h1><p>Collega l’account professionale del locale per importare le foto nella galleria.</p></div>
    {q.errore&&<p role="alert" className="admin-notice danger">{errori[q.errore]||'Collegamento non riuscito. Riprova o contatta chi gestisce il sito.'}</p>}
    {q.esito&&q.esito!=='errore'&&<p role="status" className="admin-notice success">{esiti[q.esito]||'Operazione completata.'}</p>}
    <section className="admin-panel"><div className="admin-section-heading"><h2>{ig.username?`@${ig.username}`:'Account Instagram'}</h2><StatoInstagram stato={ig.stato}/></div>
      <p>Usa un account Business o Creator. Viene richiesta soltanto la lettura del profilo e delle foto.</p>
      {ig.stato==='ricollega'&&<p className="admin-notice warning">L’autorizzazione richiede un nuovo collegamento. Le immagini già importate rimangono disponibili fino allo scollegamento.</p>}
      {ig.ultimoEsito&&<p className={`admin-notice ${ig.erroreCodice?'warning':''}`} role={q.esito==='errore'?'alert':undefined}>{ig.ultimoEsito}</p>}
      <dl className="admin-facts"><div><dt>Ultima verifica riuscita</dt><dd>{dataAdmin(ig.verificatoIl)}</dd></div><div><dt>Scadenza autorizzazione</dt><dd>{ig.tokenScadeIl?dataAdmin(ig.tokenScadeIl):'Non comunicata da Instagram'}</dd></div><div><dt>Ultima sincronizzazione riuscita</dt><dd>{dataAdmin(ig.ultimaSync)}</dd></div><div><dt>Ultimo tentativo</dt><dd>{dataAdmin(ig.ultimoTentativo)}</dd></div></dl>
      {!oauth.pronta&&<div className="admin-notice"><strong>Collegamento guidato da configurare</strong><p>{oauth.messaggio}</p></div>}
      <div className="admin-actions"><form action={collegaInstagram}><Submit disabled={!oauth.pronta} pending="Apertura Instagram…">{ig.configurato?'Ricollega o cambia account':'Collega Instagram'}</Submit></form>{ig.configurato&&<><form action={verifica}><Submit className="secondario" pending="Verifica in corso…">Verifica collegamento</Submit></form><form action={sincronizza}><Submit className="secondario" pending="Importazione foto…">Sincronizza ora</Submit></form></>}</div>
      {ig.configurato&&<details className="pericolo admin-disconnect"><summary>Scollega Instagram</summary><p>Rimuove da questo sito l’autorizzazione e tutte le foto importate da Instagram. Le foto caricate a mano restano. Puoi revocare anche l’accesso dell’app dalle impostazioni del tuo account Instagram.</p><form action={scollega}><Submit pending="Scollegamento…">Conferma scollegamento</Submit></form></details>}
    </section>
    <section className="admin-panel"><div className="admin-section-heading"><h2>Aggiornamenti automatici</h2><span className={`admin-badge ${worker.attivo&&!worker.errore?'success':'warning'}`}>{worker.attivo?'Servizio rilevato':'Servizio da avviare'}</span></div><p>Il servizio si attiva ogni ora, importa le foto ogni 6 ore e rinnova l’autorizzazione prima della scadenza.</p><dl className="admin-facts"><div><dt>Ultimo controllo del servizio</dt><dd>{dataAdmin(worker.ultimoControllo)}</dd></div><div><dt>Ultimo ciclo completato</dt><dd>{dataAdmin(worker.ultimoSuccesso)}</dd></div></dl>{worker.errore&&<p role="alert" className="admin-notice warning">{worker.errore}</p>}{!worker.attivo&&<p className="admin-notice warning">Chiedi a chi gestisce il sito di avviare il servizio automatico. Nel frattempo puoi usare “Sincronizza ora”.</p>}</section>
    <p className="admin-help">Le foto vengono salvate sul sito. Puoi scegliere quali mostrare e combinarle con le tue in <Link href="/admin/galleria">Galleria</Link>.</p>
    <details className="admin-panel"><summary>Configurazione avanzata per il gestore del sito</summary><p>Alternativa al collegamento guidato. Il token viene verificato prima del salvataggio e non viene mostrato nel pannello. Per i token incollati la scadenza può essere sconosciuta.</p><form action={collegaManuale}><label>ID account (facoltativo)<input name="userId" inputMode="numeric" maxLength={40}/></label><label>Nuovo token di accesso<input name="accessToken" type="password" autoComplete="off" required maxLength={4096}/></label><Submit pending="Verifica del token…">Verifica e collega</Submit></form><p>Il cambio account rimuove le foto Instagram dell’attività precedente. La versione API si configura nell’ambiente del server.</p></details>
  </>
}
