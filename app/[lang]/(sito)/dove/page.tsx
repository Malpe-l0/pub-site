import { redirect } from 'next/navigation'
import { percorso, type Lang } from '@/lib/dizionario'

// Nel design da Baffo la sezione Dove siamo è della home: il vecchio indirizzo porta lì.
export default async function PaginaDove({ params }: { params: Promise<{ lang: string }> }) {
  redirect(percorso((await params).lang as Lang, '/#dove'))
}
