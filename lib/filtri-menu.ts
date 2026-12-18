import type { CategoriaConVoci } from './tipi'

export type Filtro = { nome: string; bevanda: boolean; categorie: CategoriaConVoci[] }

/** Ancora per l'indirizzo di un filtro: /menu#birre-in-bottiglia apre quel filtro. */
export function ancoraFiltro(nome: string) {
  return nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

/** Categorie con lo stesso "filtro" del pannello stanno sotto un solo pulsante, nell'ordine del menu. */
export function filtriMenu(categorie: CategoriaConVoci[]): Filtro[] {
  const filtri: Filtro[] = []
  for (const c of categorie) {
    const nome = c.gruppo || c.nome
    const esistente = filtri.find((f) => f.nome === nome && f.bevanda === c.bevanda)
    if (esistente) esistente.categorie.push(c)
    else filtri.push({ nome, bevanda: c.bevanda, categorie: [c] })
  }
  return filtri
}
