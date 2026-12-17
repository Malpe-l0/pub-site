'use client'
import {useFormStatus} from 'react-dom'

/** Pulsante d'invio: mentre il modulo parte mostra la ruota di caricamento e un testo d'attesa. */
export function Submit({children,pending='Salvataggio…',className='',disabled=false,...resto}:{children:React.ReactNode;pending?:React.ReactNode}&Omit<React.ButtonHTMLAttributes<HTMLButtonElement>,'children'|'type'>){
  const status=useFormStatus()
  return <button {...resto} type="submit" className={className} disabled={disabled||status.pending} aria-busy={status.pending}>
    {status.pending&&<span className="admin-ruota" aria-hidden="true"/>}{status.pending?pending:children}
  </button>
}
