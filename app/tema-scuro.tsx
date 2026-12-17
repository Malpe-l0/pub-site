/**
 * Blocca le "modalità notte" dei browser che ridipingono la pagina via script.
 *
 * Su iPhone Firefox, Brave e altri browser WebKit hanno un tema scuro per i siti
 * che non usa l'Auto Dark del motore ma Dark Reader iniettato nella pagina: ignora
 * `color-scheme: only light` e ricolora a modo suo, lasciando scritte scure su
 * fondi scuriti. Dark Reader si ferma se trova questo meta nel <head> (React lo
 * sposta lì da solo); si mette nei layout radice, accanto a colorScheme 'only light'.
 */
export function BloccoTemaScuro() {
  return <meta name="darkreader-lock" />
}
