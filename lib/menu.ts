import type { Categoria } from './tipi'

/** Divide le categorie in due gruppi, cibo prima e bevande dopo, mantenendo l'ordine. */
export function perTipo<T extends Categoria>(categorie: T[]): { cibo: T[]; bevande: T[] } {
  return {
    cibo: categorie.filter((c) => c.tipo !== 'bevande'),
    bevande: categorie.filter((c) => c.tipo === 'bevande'),
  }
}
