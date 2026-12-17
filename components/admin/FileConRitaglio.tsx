'use client'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/** Un formato di ritaglio: `rapporto` è larghezza / altezza (4:5 → 0.8). */
export type Formato = { etichetta: string; rapporto: number }

type Scelta = { formato: number; zoom: number; cx: number; cy: number } | null
type Voce = { originale: File; anteprima: string; risultato: File; vista: string; scelta: Scelta; ritagliabile: boolean }

const LATO_MAX = 2400
const PESO_MAX = 7.5 * 1024 * 1024
const ZOOM_MAX = 4

const nonRitagliabile = (f: File) => !f.type.startsWith('image/') || f.type === 'image/svg+xml'

function caricaImmagine(src: string) {
  return new Promise<HTMLImageElement>((ok, ko) => {
    const img = new Image()
    img.onload = () => ok(img)
    img.onerror = ko
    img.src = src
  })
}

function versoBlob(canvas: HTMLCanvasElement, tipo: string, qualita: number) {
  return new Promise<Blob | null>((ok) => canvas.toBlob(ok, tipo, qualita))
}

/** Taglia l'immagine nel rettangolo scelto e restituisce un nuovo file pronto da caricare. */
async function ritaglia(img: HTMLImageElement, nome: string, rapporto: number, s: NonNullable<Scelta>) {
  const W = img.naturalWidth, H = img.naturalHeight
  // Lato del riquadro in pixel dell'immagine originale, a zoom 1 (riquadro più grande che sta nella foto).
  const copre = Math.min(W / rapporto, H)
  const sh = copre / s.zoom, sw = sh * rapporto
  const sx = Math.min(Math.max(s.cx * W - sw / 2, 0), W - sw)
  const sy = Math.min(Math.max(s.cy * H - sh / 2, 0), H - sh)
  let lato = Math.min(LATO_MAX, Math.max(sw, sh))
  for (let tentativo = 0; tentativo < 4; tentativo++) {
    const k = lato / Math.max(sw, sh)
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(sw * k))
    canvas.height = Math.max(1, Math.round(sh * k))
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('canvas')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)
    let blob = await versoBlob(canvas, 'image/webp', 0.92)
    if (!blob || blob.type !== 'image/webp') blob = await versoBlob(canvas, 'image/jpeg', 0.92)
    if (!blob) throw new Error('canvas')
    if (blob.size <= PESO_MAX) {
      const estensione = blob.type === 'image/webp' ? 'webp' : 'jpg'
      return new File([blob], `${nome.replace(/\.[^.]+$/, '') || 'foto'}-ritaglio.${estensione}`, { type: blob.type })
    }
    lato *= 0.7
  }
  throw new Error('peso')
}

/**
 * Campo file per le foto: appena si scelgono le immagini apre, una alla volta,
 * un riquadro con il formato in cui la foto compare sul sito. Si sposta e si
 * ingrandisce la foto nel riquadro, oppure la si lascia intera. Il file che
 * parte con il modulo è già ritagliato, così il server non cambia.
 */
export function FileConRitaglio({ name, accept, multiple, required, formati }: {
  name: string
  accept?: string
  multiple?: boolean
  required?: boolean
  formati: Formato[]
}) {
  const input = useRef<HTMLInputElement>(null)
  const [voci, setVoci] = useState<Voce[]>([])
  const [coda, setCoda] = useState<number[]>([])
  const [errore, setErrore] = useState('')
  const vociRef = useRef<Voce[]>([])
  useEffect(() => { vociRef.current = voci }, [voci])
  const libera = (lista: Voce[]) => { for (const v of lista) { URL.revokeObjectURL(v.anteprima); if (v.vista !== v.anteprima) URL.revokeObjectURL(v.vista) } }

  const sincronizza = useCallback((lista: Voce[]) => {
    if (!input.current) return
    const dt = new DataTransfer()
    for (const v of lista) dt.items.add(v.risultato)
    input.current.files = dt.files
  }, [])

  const svuota = useCallback(() => {
    libera(vociRef.current)
    setVoci([]); setCoda([]); setErrore('')
  }, [])

  // Dopo l'invio React azzera il modulo: anche le anteprime se ne vanno.
  useEffect(() => {
    const form = input.current?.form
    if (!form) return
    const reset = () => svuota()
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
  }, [svuota])
  useEffect(() => () => libera(vociRef.current), [])

  const scelti = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])]
    libera(vociRef.current)
    setErrore('')
    const nuove = files.map((f) => { const url = URL.createObjectURL(f); return { originale: f, anteprima: url, risultato: f, vista: url, scelta: null, ritagliabile: !nonRitagliabile(f) } })
    setVoci(nuove)
    setCoda(nuove.flatMap((v, i) => (v.ritagliabile ? [i] : [])))
  }

  const corrente = coda.length ? voci[coda[0]] : undefined
  const avanti = () => setCoda((c) => c.slice(1))

  const conferma = async (img: HTMLImageElement | null, scelta: Scelta) => {
    const i = coda[0]
    const v = voci[i]
    if (!v) return
    let risultato = v.originale
    if (scelta && img) {
      try { risultato = await ritaglia(img, v.originale.name, formati[scelta.formato].rapporto, scelta) }
      catch { setErrore(`Non sono riuscito a ritagliare “${v.originale.name}”: verrà caricata intera.`); scelta = null }
    }
    if (v.vista !== v.anteprima) URL.revokeObjectURL(v.vista)
    const vista = risultato === v.originale ? v.anteprima : URL.createObjectURL(risultato)
    const lista = voci.map((x, j) => (j === i ? { ...x, risultato, vista, scelta } : x))
    setVoci(lista)
    sincronizza(lista)
    avanti()
  }

  return <>
    <input ref={input} type="file" name={name} accept={accept} multiple={multiple} required={required} onChange={scelti} />
    {voci.some((v) => v.ritagliabile) && <span className="ritaglio-elenco" onClick={(e) => e.preventDefault()}>
      {voci.map((v, i) => v.ritagliabile && <span key={v.anteprima} className="ritaglio-voce">
        {/* eslint-disable-next-line @next/next/no-img-element -- anteprima locale del file scelto */}
        <img src={v.vista} alt="" />
        <span>{v.scelta ? `Ritagliata ${formati[v.scelta.formato].etichetta}` : 'Intera'}</span>
        <button type="button" className="secondario" onClick={() => setCoda([i])}>Cambia ritaglio</button>
      </span>)}
    </span>}
    {errore && <span role="alert" className="ritaglio-errore">{errore}</span>}
    {corrente && createPortal(
      <Ritaglio key={`${coda[0]}-${corrente.anteprima}`} voce={corrente} formati={formati}
        posizione={voci.filter((v) => v.ritagliabile).indexOf(corrente) + 1} totale={voci.filter((v) => v.ritagliabile).length}
        onConferma={conferma} onAnnulla={avanti} />,
      document.body)}
  </>
}

function Ritaglio({ voce, formati, posizione, totale, onConferma, onAnnulla }: {
  voce: Voce
  formati: Formato[]
  posizione: number
  totale: number
  onConferma: (img: HTMLImageElement | null, scelta: Scelta) => Promise<void>
  onAnnulla: () => void
}) {
  const iniziale = voce.scelta ?? { formato: 0, zoom: 1, cx: 0.5, cy: 0.5 }
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [guasta, setGuasta] = useState(false)
  const [formato, setFormato] = useState(iniziale.formato)
  const [zoom, setZoom] = useState(iniziale.zoom)
  const [centro, setCentro] = useState({ x: iniziale.cx, y: iniziale.cy })
  const [lavoro, setLavoro] = useState(false)
  const [riquadro, setRiquadro] = useState({ w: 0, h: 0 })
  const cornice = useRef<HTMLDivElement>(null)
  const dialogo = useRef<HTMLDialogElement>(null)
  const puntatori = useRef(new Map<number, { x: number; y: number }>())
  const pizzico = useRef<{ distanza: number; zoom: number } | null>(null)
  const rapporto = formati[formato].rapporto

  useEffect(() => {
    let vivo = true
    caricaImmagine(voce.anteprima).then((i) => { if (vivo) setImg(i) }, () => { if (vivo) setGuasta(true) })
    return () => { vivo = false }
  }, [voce.anteprima])

  useEffect(() => {
    const d = dialogo.current
    if (d && !d.open) d.showModal()
  }, [])

  useLayoutEffect(() => {
    const el = cornice.current
    if (!el) return
    const misura = () => setRiquadro({ w: el.clientWidth, h: el.clientHeight })
    misura()
    const ro = new ResizeObserver(misura)
    ro.observe(el)
    return () => ro.disconnect()
  }, [rapporto, img])

  // Dimensioni a schermo della foto e limiti del centro, perché il riquadro resti sempre pieno.
  const W = img?.naturalWidth ?? 1, H = img?.naturalHeight ?? 1
  const scala = riquadro.w ? Math.max(riquadro.w / W, riquadro.h / H) * zoom : 0
  const dw = W * scala, dh = H * scala
  const limita = useCallback((x: number, y: number, z = zoom) => {
    if (!riquadro.w) return { x, y }
    const s = Math.max(riquadro.w / W, riquadro.h / H) * z
    const mx = riquadro.w / (2 * W * s), my = riquadro.h / (2 * H * s)
    return { x: Math.min(Math.max(x, mx), 1 - mx), y: Math.min(Math.max(y, my), 1 - my) }
  }, [riquadro, W, H, zoom])
  const c = limita(centro.x, centro.y)

  const cambiaZoom = (z: number) => {
    const nz = Math.min(Math.max(z, 1), ZOOM_MAX)
    setZoom(nz)
    setCentro((p) => limita(p.x, p.y, nz))
  }

  const giu = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    puntatori.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (puntatori.current.size === 2) {
      const [a, b] = [...puntatori.current.values()]
      pizzico.current = { distanza: Math.hypot(a.x - b.x, a.y - b.y), zoom }
    }
  }
  const muovi = (e: React.PointerEvent) => {
    const prima = puntatori.current.get(e.pointerId)
    if (!prima || !dw) return
    puntatori.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (puntatori.current.size === 2 && pizzico.current) {
      const [a, b] = [...puntatori.current.values()]
      cambiaZoom(pizzico.current.zoom * Math.hypot(a.x - b.x, a.y - b.y) / pizzico.current.distanza)
      return
    }
    const dx = e.clientX - prima.x, dy = e.clientY - prima.y
    setCentro((p) => limita(p.x - dx / dw, p.y - dy / dh))
  }
  const su = (e: React.PointerEvent) => {
    puntatori.current.delete(e.pointerId)
    if (puntatori.current.size < 2) pizzico.current = null
  }
  const tasto = (e: React.KeyboardEvent) => {
    const passo = e.shiftKey ? 40 : 10
    const mosse: Record<string, [number, number]> = { ArrowLeft: [passo, 0], ArrowRight: [-passo, 0], ArrowUp: [0, passo], ArrowDown: [0, -passo] }
    if (mosse[e.key] && dw) {
      e.preventDefault()
      const [dx, dy] = mosse[e.key]
      setCentro((p) => limita(p.x - dx / dw, p.y - dy / dh))
    }
    if (e.key === '+' || e.key === '=') cambiaZoom(zoom * 1.1)
    if (e.key === '-') cambiaZoom(zoom / 1.1)
  }

  // La rotellina ingrandisce senza scorrere la pagina: serve un ascoltatore non passivo.
  useEffect(() => {
    const el = cornice.current
    if (!el) return
    const rotella = (e: WheelEvent) => { e.preventDefault(); cambiaZoom(zoom * Math.exp(-e.deltaY / 400)) }
    el.addEventListener('wheel', rotella, { passive: false })
    return () => el.removeEventListener('wheel', rotella)
  })

  const applica = async () => {
    setLavoro(true)
    await onConferma(img, { formato, zoom, cx: c.x, cy: c.y })
  }
  const intera = async () => {
    setLavoro(true)
    await onConferma(null, null)
  }

  return <dialog ref={dialogo} className="ritaglio-dialogo" aria-labelledby="ritaglio-titolo"
    onCancel={(e) => { e.preventDefault(); onAnnulla() }}>
    <div className="ritaglio-testa">
      <h2 id="ritaglio-titolo">Scegli come ritagliare la foto{totale > 1 && <span> {posizione} di {totale}</span>}</h2>
      <p>Trascina la foto per spostarla e usa il cursore (o la rotellina, o due dita) per ingrandirla. Il riquadro mostra quello che si vedrà sul sito.</p>
    </div>
    {formati.length > 1 && <div className="ritaglio-formati" role="radiogroup" aria-label="Formato">
      {formati.map((f, i) => <button key={f.etichetta} type="button" role="radio" aria-checked={i === formato}
        className={i === formato ? '' : 'secondario'} onClick={() => { setFormato(i); setZoom(1); setCentro({ x: 0.5, y: 0.5 }) }}>{f.etichetta}</button>)}
    </div>}
    <div className="ritaglio-area">
      {guasta ? <p className="ritaglio-guasta">Questa foto non si può mostrare nel browser (per esempio un file HEIC). Verrà caricata intera e il sito la adatterà da solo.</p>
        : <div ref={cornice} className="ritaglio-cornice" style={{ aspectRatio: String(rapporto), '--r': rapporto } as React.CSSProperties}
          tabIndex={0} role="application" aria-label="Riquadro di ritaglio: frecce per spostare, + e − per ingrandire"
          onPointerDown={giu} onPointerMove={muovi} onPointerUp={su} onPointerCancel={su} onKeyDown={tasto}>
          {/* eslint-disable-next-line @next/next/no-img-element -- anteprima locale da ritagliare */}
          {img && scala > 0 && <img src={voce.anteprima} alt="" draggable={false}
            style={{ width: dw, height: dh, left: riquadro.w / 2 - c.x * dw, top: riquadro.h / 2 - c.y * dh }} />}
          <span className="ritaglio-griglia" aria-hidden="true" />
        </div>}
    </div>
    {!guasta && <label className="ritaglio-zoom">Ingrandimento
      <input type="range" min={1} max={ZOOM_MAX} step={0.01} value={zoom} onChange={(e) => cambiaZoom(Number(e.target.value))} />
    </label>}
    <div className="ritaglio-azioni">
      <button type="button" className="secondario" disabled={lavoro} onClick={intera}>Lascia la foto intera</button>
      {!guasta && <button type="button" disabled={lavoro || !img} onClick={applica}>{lavoro ? <><span className="admin-ruota" aria-hidden="true" />Ritaglio…</> : 'Usa questo ritaglio'}</button>}
    </div>
  </dialog>
}
