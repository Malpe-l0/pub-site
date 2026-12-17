'use client'

// Le foto caricate (/uploads) sono già ridimensionate in webp: si servono senza
// passare dall'ottimizzatore di Next (su Vercel falliva a intermittenza).
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith('/uploads/')) return src
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality || 75}`
}
