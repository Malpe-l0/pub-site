/**
 * Boccale rovesciato in pixel art grossolana, a un solo colore (currentColor):
 * X = pixel pieno, : = birra a scacchi, . = vuoto. Lo stile lo colora con un
 * tono più scuro dello sfondo.
 */
const DISEGNO = [
  '............XXXXXXX................',
  '...........XX.....XX...............',
  '...........X.......X...............',
  '..XXXXXXXXXXXXXXXXXXXXXXX..........',
  '.XXX....................XX.........',
  'XXXX..X...X...X...X......X..XX.....',
  'XXXX..X...X...X...X.........X.XX.X.',
  'XXXX..X...X...X...X.....:..XX..X...',
  'XXXX..X...X...X...X...:::X.X.......',
  'XXXX.............:::::::XX..X......',
  '.XXX::::::::::::::::::::X:::.....X.',
  '..XXXXXXXXXXXXXXXXXXXXXXX::::::....',
  '......:::::::::::::::::::::::::::..',
  '....::::::::::::::::::::::::::::::.',
]

const PIXEL = DISEGNO.flatMap((riga, y) =>
  [...riga].flatMap((c, x) => (c === 'X' || (c === ':' && (x + y) % 2 === 0) ? [[x, y]] : [])),
)

export function BoccaleRovesciato({ etichetta }: { etichetta: string }) {
  return (
    <svg className="db-boccale" viewBox="0 0 35 14" role="img" aria-label={etichetta} shapeRendering="crispEdges">
      <path fill="currentColor" d={PIXEL.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join('')} />
    </svg>
  )
}
