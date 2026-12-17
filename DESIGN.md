---
name: da Baffo · Birreria Chelsea House
description: British pub a Imola dal 1993 — design system "The Devonshire": verde bottiglia, crema, ottone, Libre Caslon e Josefin Sans.
colors:
  green-900: "#1f3324"
  green-800: "#2a4430"
  green-700: "#34533b"
  cream-50: "#fbf7ee"
  cream-100: "#f4ecdb"
  cream-200: "#e8dcc2"
  ink: "#1b1a17"
  stout: "#14110d"
  brass: "#b08d4a"
  claret: "#6e2230"
typography:
  display:
    fontFamily: "Libre Caslon Display, Georgia, serif"
    fontSize: "clamp(40px, 5vw, 64px)"
    fontWeight: 400
    lineHeight: 1.05
  body:
    fontFamily: "Libre Caslon Text, Georgia, serif"
    fontSize: "17px"
    lineHeight: 1.6
  caps:
    fontFamily: "Josefin Sans, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    letterSpacing: "0.18em"
rounded:
  none: "0"
---

# da Baffo — sito pubblico

Il sito riproduce il design approvato nel canvas "da Baffo - Sito" e "da Baffo -
Galleria" (Claude Design, design system The Devonshire). Stili in
`app/[lang]/(sito)/sito.css`, tutti sotto `.db-sito`; il pannello admin non li usa.

## Pagine

- **Home**, in quest'ordine: apertura divisa Menu / Eventi, orari, racconto con
  foto, birre alla spina con il riquadro (Beer Board), menu con filtri, anteprima
  della galleria, dove siamo (con la mappa disegnata dei parcheggi vicini), eventi, piede.
- **Galleria**: barra chiara, foto in colonne (3/2/1) con vista ingrandita.
- `/menu` e `/dove` portano alle sezioni della home.

## Mappa di Dove siamo

`components/sito/MappaDove.tsx`: strade, piazze e parcheggi ricavati da OpenStreetMap
(tracciati in `mappaTracciati.ts`, in metri, nord in alto). Il pub è il logo nel cerchio
verde; i 4 parcheggi Area Blu più vicini sono numerati e in legenda (link a Maps). I
nomi sono in HTML sopra il disegno, così restano leggibili sul telefono. Nessun dato
esterno a runtime: è un disegno fisso, da rifare solo se cambiano i parcheggi.

## Dal pannello

- Aspetto › Foto: logo, foto principale (metà Menu), foto Eventi, foto del racconto.
- Aspetto › Birre: nome, descrizione, gradazione, prezzo piccola e media, logo.
- Aspetto › "Riquadro sotto le birre": la categoria del menu mostrata nel riquadro verde.
- Menu › categoria: "È una categoria di bevande" (filtri a destra), "Filtro sul
  sito" (categorie con lo stesso filtro si vedono insieme), nota sotto il titolo.
- Menu › voce: secondo prezzo facoltativo ("€ 5,00 — 25,00").
- Eventi: ora di fine e "Si ripete ogni settimana".

## Barra

Trasparente sopra le foto; voci su una riga, logo centrato sotto che sparisce
scorrendo. Ogni voce diventa verde sopra le zone chiare (`data-nav-zone="light"`).
La voce Eventi compare dopo l'apertura. Sotto 860px: menu a tendina, chiudibile
con Esc. Pulsante lingua in ottone accanto a "Chiama".
