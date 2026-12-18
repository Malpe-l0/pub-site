// Testi dell'interfaccia del sito da Baffo nelle due lingue. I contenuti dal
// pannello admin (menu, eventi, popup, birre, descrizione) restano in italiano.

export type Lang = 'it' | 'en'

export const haLingua = (l: string): l is Lang => l === 'it' || l === 'en'

/** URL equivalente nella lingua data: l'italiano resta sugli URL puliti. */
export function percorso(lang: Lang, p: string): string {
  if (lang === 'it') return p
  if (p === '/') return '/en'
  if (p.startsWith('/#')) return `/en${p.slice(1)}`
  return `/en${p}`
}

const it = {
  locale: 'it-IT',
  nav: {
    principale: 'Principale',
    voci: ['Birre', 'Menu', 'Galleria', 'Dove siamo'],
    eventi: 'Eventi',
    apriMenu: 'Apri menu',
    chiudiMenu: 'Chiudi menu',
    linguaBreve: 'EN',
    cambiaLingua: 'Switch to English',
    chiama: 'Chiama',
    home: 'da Baffo, Birreria Chelsea House',
  },
  dal: 'dal 1993',
  vaiAlContenuto: 'Vai al contenuto',
  apertura: {
    titolo: 'da Baffo, Birreria Chelsea House, Imola',
    menu: 'Menu',
    menuFrase: 'Hamburger, pinse e taglieri',
    vediMenu: 'Vedi il menu',
    altMenu: 'Tagliere di salumi e formaggi con una birra',
    eventi: 'Eventi',
    scopriEvento: 'Scopri l’evento',
    nessunEvento: 'I prossimi eventi sul nostro Instagram',
    altEventi: 'Le spine al bancone',
  },
  orari: { titolo: 'Orari', pub: 'Pub' },
  storia: {
    kicker: 'British Pub · Imola',
    testo:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit.',
    altFoto: 'Una pinta di Guinness sul bancone',
  },
  birre: {
    titolo: 'Le nostre birre',
    lede: 'Sette spine al bancone, dalla lager bavarese alla stout irlandese.',
    vol: 'Vol.',
    piccola: 'Piccola',
    media: 'Media',
    nota: 'Anche nel boccale da un litro: chiedete allo staff.',
    riquadro: 'Selezione di salumi, formaggi e sfizi da condividere, perfetta con una delle nostre birre alla spina.',
  },
  menu: {
    titolo: 'Il menu',
    lede: 'Cucina da pub, birre in bottiglia, vini, drink e distillati. Prezzi aggiornati.',
    cibo: 'Da mangiare',
    bevande: 'Da bere',
    indice: 'Indice del menu',
    completo: 'Vedi il menu completo',
    torna: 'Torna al sito',
    suInCima: 'Torna all\'indice',
    allergeni:
      'Allergeni: se siete allergici o intolleranti a uno o più ingredienti, informate il nostro staff prima di ordinare.',
    inAggiornamento: 'Il menu è in aggiornamento.',
  },
  galleria: {
    titolo: 'Il locale',
    lede: 'Le ultime serate, dal nostro Instagram.',
    tutta: 'Tutta la galleria',
    pagina: 'Galleria',
    paginaLede: 'Le serate, il bancone e la cucina di da Baffo, dal 1993 a oggi.',
    altreFoto: 'Altre foto su Instagram',
    torna: 'Torna al sito',
    tornaBreve: 'Sito',
    ingrandisci: 'Ingrandisci: ',
    chiudi: 'Chiudi',
    precedente: 'Foto precedente',
    successiva: 'Foto successiva',
    fotoPresto: 'Le foto arrivano presto.',
    altFoto: 'Una serata da Baffo',
  },
  dove: {
    titolo: 'Dove siamo',
    lede: 'Cercate l’insegna con i baffi in Viale Rivalta: dentro, legno scuro e birre alla spina.',
    indirizzo: 'Indirizzo',
    telefono: 'Telefono',
    apriMaps: 'Indicazioni su Maps',
    indicazioni: 'Indicazioni',
    mappa: 'Mappa: da Baffo, Imola',
    parcheggi: 'Parcheggi vicini',
    piedi: 'a piedi',
    areaBlu: 'Parcheggi Area Blu.',
    apriParcheggio: 'apri su Maps',
    duomo: 'Duomo',
  },
  eventi: {
    titolo: 'Eventi',
    nessuno: 'I prossimi eventi sul nostro Instagram',
    tutti: 'Tutti gli eventi su Instagram',
    locandina: 'Locandina: ',
  },
  servizi: {
    titolo: 'Da noi',
    lede: 'Partite e sport in diretta, da guardare insieme.',
  },
  footer: { chiamateci: 'Chiamateci', sempre: 'Tutte le sere dalle 19.30', privacy: 'Privacy', cookie: 'Cookie', preferenze: 'Preferenze cookie', piva: 'P.IVA' },
  consenso: {
    titolo: 'Cookie',
    testo: 'Usiamo cookie tecnici per far funzionare il sito. Con il tuo consenso usiamo anche Google Analytics, solo per contare le visite. Chiudendo con la X rifiuti.',
    accetta: 'Accetta',
    rifiuta: 'Rifiuta',
    chiudi: 'Chiudi e rifiuta',
    policy: 'Leggi la cookie policy',
  },
  informative: { privacy: 'Privacy policy', cookie: 'Cookie policy', aggiornata: 'Ultimo aggiornamento:' },
  popup: { chiudi: 'Chiudi' },
}

const en: typeof it = {
  locale: 'en-GB',
  nav: {
    principale: 'Main',
    voci: ['Beers', 'Menu', 'Gallery', 'Find us'],
    eventi: 'Events',
    apriMenu: 'Open menu',
    chiudiMenu: 'Close menu',
    linguaBreve: 'IT',
    cambiaLingua: 'Passa all’italiano',
    chiama: 'Call',
    home: 'da Baffo, Birreria Chelsea House',
  },
  dal: 'since 1993',
  vaiAlContenuto: 'Skip to content',
  apertura: {
    titolo: 'da Baffo, Birreria Chelsea House, Imola',
    menu: 'Menu',
    menuFrase: 'Burgers, pinsas and boards',
    vediMenu: 'See the menu',
    altMenu: 'Board of cured meats and cheeses with a beer',
    eventi: 'Events',
    scopriEvento: 'See the event',
    nessunEvento: 'Upcoming events on our Instagram',
    altEventi: 'Beer taps at the bar',
  },
  orari: { titolo: 'Opening hours', pub: 'Pub' },
  storia: {
    kicker: 'British Pub · Imola',
    testo:
      'At da Baffo you’ll find Guinness poured properly, English, Belgian and Bavarian beers, and unfussy pub food: burgers, ciabattas, pinsas and fried bites. Come for a pint, stay for the company.',
    altFoto: 'A pint of Guinness on the bar',
  },
  birre: {
    titolo: 'Our beers',
    lede: 'Seven taps at the bar, from Bavarian lager to Irish stout.',
    vol: 'Vol.',
    piccola: 'Small',
    media: 'Medium',
    nota: 'Also by the litre stein: just ask the staff.',
    riquadro: 'Cured meats, cheeses and nibbles to share, perfect with one of our draught beers.',
  },
  menu: {
    titolo: 'Our menu',
    lede: 'Pub food, bottled beers, wines, drinks and spirits. Current prices.',
    cibo: 'Food',
    bevande: 'Drinks',
    indice: 'Menu index',
    completo: 'See the full menu',
    torna: 'Back to the site',
    suInCima: 'Back to the index',
    allergeni: 'Allergens: if you have an allergy or intolerance, please tell our staff before ordering.',
    inAggiornamento: 'The menu is being updated.',
  },
  galleria: {
    titolo: 'The pub',
    lede: 'Recent evenings, from our Instagram.',
    tutta: 'Full gallery',
    pagina: 'Gallery',
    paginaLede: 'The evenings, the bar and the kitchen at da Baffo, from 1993 to today.',
    altreFoto: 'More photos on Instagram',
    torna: 'Back to the site',
    tornaBreve: 'Home',
    ingrandisci: 'Enlarge: ',
    chiudi: 'Close',
    precedente: 'Previous photo',
    successiva: 'Next photo',
    fotoPresto: 'Photos coming soon.',
    altFoto: 'An evening at da Baffo',
  },
  dove: {
    titolo: 'Find us',
    lede: 'Look for the moustache sign on Viale Rivalta: inside, dark wood and beer on tap.',
    indirizzo: 'Address',
    telefono: 'Phone',
    apriMaps: 'Directions on Maps',
    indicazioni: 'Directions',
    mappa: 'Map: da Baffo, Imola',
    parcheggi: 'Parking nearby',
    piedi: 'walk',
    areaBlu: 'Area Blu car parks.',
    apriParcheggio: 'open in Maps',
    duomo: 'Cathedral',
  },
  eventi: {
    titolo: 'Events',
    nessuno: 'Upcoming events on our Instagram',
    tutti: 'All events on Instagram',
    locandina: 'Poster: ',
  },
  servizi: {
    titolo: 'At the pub',
    lede: 'Live matches and sport, to watch together.',
  },
  footer: { chiamateci: 'Call us', sempre: 'Every evening from 7.30pm', privacy: 'Privacy', cookie: 'Cookies', preferenze: 'Cookie preferences', piva: 'VAT no.' },
  consenso: {
    titolo: 'Cookies',
    testo: 'We use technical cookies to make the site work. With your consent we also use Google Analytics, only to count visits. Closing with the X means no.',
    accetta: 'Accept',
    rifiuta: 'Reject',
    chiudi: 'Close and reject',
    policy: 'Read the cookie policy',
  },
  informative: { privacy: 'Privacy policy', cookie: 'Cookie policy', aggiornata: 'Last updated:' },
  popup: { chiudi: 'Close' },
}

const dizionari = { it, en }

export type Dizionario = typeof it

export const dizionario = (lang: Lang): Dizionario => dizionari[lang]
