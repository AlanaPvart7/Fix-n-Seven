import { useState } from 'react'
import { extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { downloadOrderPdfAsync } from '../api/ordersApi'

// Custom Hook: descarga del PDF de la orden con su estado de carga y error
export function useOrderPdf(orderId: string) {
  const [state, setState] = useState<{ loading: boolean; error: string | null }>({ loading: false, error: null })
  const download = async () => {
    setState({ loading: true, error: null })
    try {
      await downloadOrderPdfAsync(orderId)
      setState({ loading: false, error: null })
    } catch (e) {
      setState({ loading: false, error: extraerMensajeErrorBackend(e) })
    }
  }
  return { ...state, download }
}
