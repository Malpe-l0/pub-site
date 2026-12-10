import { redirect } from 'next/navigation'
import { percorso, type Lang } from '@/lib/dizionario'

// Nel design da Baffo il menu è una sezione della home: il vecchio indirizzo porta lì.
export default async function PaginaMenu({ params }: { params: Promise<{ lang: string }> }) {
  redirect(percorso((await params).lang as Lang, '/#menu'))
}
