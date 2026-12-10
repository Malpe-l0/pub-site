const cifre = (centesimi: number) => {
  const [interi, decimali] = (centesimi / 100).toFixed(2).split('.')
  return `${interi.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${decimali}`
}

/** Prezzo come nel design: "€ 12,50" (simbolo davanti, virgola decimale). */
export const euro = (centesimi: number) => `€ ${cifre(centesimi)}`

/** Prezzo di una voce, con il secondo prezzo se c'è: "€ 5,00 — 25,00". */
export const prezzoVoce = (v: { prezzoCentesimi: number; prezzo2Centesimi: number | null }) =>
  v.prezzo2Centesimi === null ? euro(v.prezzoCentesimi) : `${euro(v.prezzoCentesimi)} — ${cifre(v.prezzo2Centesimi)}`
