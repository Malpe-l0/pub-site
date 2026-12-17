// Regole pure per l'ordine e i filtri del menu, usate dal pannello admin.

export type Direzione = 'su' | 'giu'

/** Sposta `id` di un posto nella lista già ordinata. Agli estremi la lista resta com'è. */
export function spostaInLista(ids: readonly number[], id: number, direzione: Direzione): number[] {
  const lista = [...ids]
  const i = lista.indexOf(id)
  const j = direzione === 'su' ? i - 1 : i + 1
  if (i < 0 || j < 0 || j >= lista.length) return lista
  ;[lista[i], lista[j]] = [lista[j], lista[i]]
  return lista
}

/** Un nuovo filtro scritto a mano vince sulla scelta dall'elenco; vuoto = nessun filtro. */
export function filtroScelto(dallElenco: string, nuovo: string): string {
  return (nuovo.trim() || dallElenco.trim()).replace(/\s+/g, ' ')
}

/** I filtri già in uso, senza doppioni (anche di maiuscole), in ordine alfabetico. */
export function filtriEsistenti(gruppi: readonly string[]): string[] {
  const visti = new Map<string, string>()
  for (const g of gruppi) {
    const pulito = g.trim()
    if (pulito && !visti.has(pulito.toLocaleLowerCase('it'))) visti.set(pulito.toLocaleLowerCase('it'), pulito)
  }
  return [...visti.values()].sort((a, b) => a.localeCompare(b, 'it'))
}

/** Elimina categoria: la conferma deve ripetere il nome, senza badare a maiuscole e spazi. */
export function confermaNome(scritto: string, nome: string): boolean {
  const norm = (s: string) => s.trim().replace(/\s+/g, ' ').toLocaleLowerCase('it')
  return norm(scritto) !== '' && norm(scritto) === norm(nome)
}
