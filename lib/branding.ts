import type { Lang } from './dizionario'
/** Birra alla spina: gradazione e prezzi sono testo libero, come appaiono sul sito ("4,9%", "€ 3,50"). */
export type Birra = { nome: string; stile: string; logo: string; descrizione?: string; gradazione?: string; piccola?: string; media?: string }
export type Branding = {
  legacy?: boolean;
  colore: string; font: 'sans' | 'serif'; logo: string; hero: string; heroAlt: string;
  /** Foto della metà Eventi dell'apertura e della sezione racconto. */
  fotoEventi: string; fotoStoria: string;
  /** Categoria del Menu mostrata nel riquadro verde sotto le birre (es. Beer Board), 0 = nessuna. */
  riquadroCategoria: number;
  birre: Birra[]; sezioni: { birre: boolean; menu: boolean; galleria: boolean; eventi: boolean; servizi: boolean };
  testi: Record<Lang, Record<string, string>>;
}
export const CAMPI_TESTO = {
  'home.titoloPagina': 'Titolo della pagina iniziale (scheda del browser e risultati di Google)',
  'home.kicker': 'Frase sopra il nome', 'home.raccontoDefault': 'Presentazione',
  'home.nostreBirre': 'Titolo birre', 'home.birreBlurb': 'Introduzione alle birre',
  'home.ilMenu': 'Titolo menu', 'home.menuBlurb': 'Introduzione al menu',
  'home.laSala': 'Titolo foto del locale', 'footer.slogan': 'Slogan nel fondo pagina',
  'footer.nota': 'Nota nel fondo pagina', 'dove.presentazione': 'Presentazione nella pagina contatti',
  'home.riquadroTesto': 'Testo del riquadro sotto le birre', 'home.birreNota': 'Nota sotto le birre alla spina',
} as const
export const BIRRE_STORICHE: Birra[] = [
  { nome:'Arco Schloss Hell', stile:'Lager bavarese', logo:'/taproom/logo-arco.png', gradazione:'4,9%', piccola:'€ 3,50', media:'€ 5,50', descrizione:'Classica lager bavarese chiara, fresca e piacevole, dal gusto delicato di malto e cereali.' },
  { nome:'Tennent’s Super', stile:'Strong lager', logo:'/taproom/logo-tennents.png', gradazione:'9,0%', piccola:'€ 4,00', media:'€ 6,00', descrizione:'Storica strong lager scozzese, intensa e corposa, dal gusto maltato e dalla decisa nota alcolica.' },
  { nome:'Arco Weissbier Hell', stile:'Weissbier', logo:'/taproom/logo-arco.png', gradazione:'5,3%', piccola:'€ 4,00', media:'€ 6,00', descrizione:'Weissbier bavarese chiara, morbida e dissetante, dal profumo fruttato con le tipiche note di banana.' },
  { nome:'Theresianer Vienna', stile:'Vienna lager', logo:'/taproom/logo-theresianer.png', gradazione:'5,3%', piccola:'€ 4,00', media:'€ 6,00', descrizione:'Ambrata in stile Vienna, morbida e avvolgente, con piacevoli sfumature di caramello e frutta secca.' },
  { nome:'Bass Best Scotch', stile:'Scotch ale', logo:'/taproom/logo-bass-scotch.png', gradazione:'9,0%', piccola:'€ 4,50', media:'€ 7,00', descrizione:'Scotch ale ambrata, forte e corposa, dal gusto intenso e maltato con piacevoli note di caramello.' },
  { nome:'Guinness', stile:'Irish stout', logo:'/taproom/logo-guinness-arpa.png', gradazione:'4,2%', piccola:'€ 4,50', media:'€ 7,00', descrizione:'Storica stout irlandese, scura e inconfondibilmente cremosa, con caratteristiche note di caffè e cacao.' },
  { nome:'Hobgoblin IPA', stile:'English IPA', logo:'/taproom/logo-hobgoblin-wychwood.png', gradazione:'5,3%', piccola:'€ 4,50', media:'€ 7,00', descrizione:'IPA inglese dorata, intensamente profumata, con vivaci note agrumate e tropicali e un piacevole finale amaro.' },
]
export function leggiBranding(value: string): Branding {
  const raw = JSON.parse(value) as Partial<Branding> & { legacy?: boolean }
  const generici = {
    it: {'home.kicker':'Benvenuti', 'home.raccontoDefault':'Un luogo dove incontrarsi e stare bene. Scopri la nostra proposta e vieni a trovarci.', 'home.birreBlurb':'Scopri la nostra selezione e chiedici le novità.', 'home.menuBlurb':'Consulta la nostra proposta e i prezzi aggiornati.', 'footer.slogan':'Ti aspettiamo.', 'dove.presentazione':'Qui trovi indirizzo, orari e contatti per organizzare la tua visita.'},
    en: {'home.kicker':'Welcome', 'home.raccontoDefault':'A place to meet and enjoy good company. Discover what we offer and come visit us.', 'home.birreBlurb':'Explore our selection and ask us what is new.', 'home.menuBlurb':'Explore our menu and current prices.', 'footer.slogan':'We look forward to seeing you.', 'dove.presentazione':'Find our address, opening hours and contact details to plan your visit.'},
  }
  return {
    legacy: raw.legacy,
    colore: raw.colore || '#7e5b1f', font: raw.font === 'serif' ? 'serif' : 'sans',
    logo: raw.logo || '', hero: raw.hero ?? (raw.legacy ? '/taproom/dabaffo-tagliere.jpg' : ''), heroAlt: raw.heroAlt || '',
    fotoEventi: raw.fotoEventi ?? (raw.legacy ? '/taproom/dabaffo-spine.jpg' : ''),
    fotoStoria: raw.fotoStoria ?? (raw.legacy ? '/taproom/dabaffo-guinness.jpg' : ''),
    riquadroCategoria: Number.isSafeInteger(raw.riquadroCategoria) ? Number(raw.riquadroCategoria) : 0,
    birre: raw.birre || (raw.legacy ? BIRRE_STORICHE : []),
    sezioni: { birre:true,menu:true,galleria:true,eventi:true,servizi:false,...raw.sezioni },
    testi: { it: {...(raw.legacy ? {} : generici.it),...raw.testi?.it}, en: {...(raw.legacy ? {} : generici.en),...raw.testi?.en} },
  }
}
export function testoBrand(brand: Branding, lang: Lang, key: string, fallback: string) {
  return brand.testi[lang][key] ?? fallback
}
export function coloreTesto(hex: string) {
  const c = hex.slice(1).match(/../g)!.map(v => parseInt(v,16)/255).map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4)
  return .2126*c[0]+.7152*c[1]+.0722*c[2] > .179 ? '#09090b' : '#ffffff'
}
export function assetValido(value: string) {
  return value === '' || /^\/uploads\/[a-zA-Z0-9][a-zA-Z0-9._-]{0,180}\.(webp|svg)$/.test(value) && !value.includes('..') || /^\/taproom\/[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(value)
}

export function coloreAccessibile(hex: string) {
  let c=hex
  for (let i=0;i<25;i++) {
    const rgb=c.slice(1).match(/../g)!.map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
    if (1.05/(.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]+.05)>=4.5) return c
    c='#'+c.slice(1).match(/../g)!.map(v=>Math.floor(parseInt(v,16)*.9).toString(16).padStart(2,'0')).join('')
  }
  return '#09090b'
}
