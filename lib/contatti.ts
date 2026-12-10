/** Link "tel:" in formato internazionale: "353 424 4804" → "tel:+393534244804". */
export const telefonoHref = (n: string) => `tel:${n.replace(/[^\d+]/g, '').replace(/^00/, '+').replace(/^(?!\+)/, '+39')}`

/** Indirizzo su più righe, come nel design ("Viale…, 99" / "40026 Imola (BO)"). */
export function righeIndirizzo(indirizzo: string): string[] {
  return indirizzo.split(/\s+[—–-]\s+|\n/).map((r) => r.trim()).filter(Boolean)
}

export const mappeHref = (indirizzo: string) =>
  `https://maps.google.com/?q=${encodeURIComponent(righeIndirizzo(indirizzo).join(' '))}`
