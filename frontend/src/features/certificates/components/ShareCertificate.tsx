import { useState } from 'react'
import { Button } from '../../../shared/components/Button'
import { certificatePageUrl, certificateQrUrl } from '../api/certificatesApi'

interface Props {
  code: string
  title: string            // ej. "Samsung Galaxy A54"
  compact?: boolean        // version reducida (sin titulo)
}

// Compartir un certificado: QR descargable, enlace, WhatsApp y el menu de compartir del celular
export function ShareCertificate({ code, title, compact = false }: Props) {
  const enlace = certificatePageUrl(code)
  const mensaje = `Certificado de estado de ${title} (Fix n' Seven): ${enlace}`
  const [copiado, setCopiado] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [qrFallo, setQrFallo] = useState(false)
  const puedeCompartir = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(enlace)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      setError('El navegador no dejó copiar. Seleccione el enlace y cópielo a mano.')
    }
  }

  const compartir = async () => {
    try {
      await navigator.share({ title: `Certificado ${code}`, text: `Certificado de estado de ${title}`, url: enlace })
    } catch { /* el usuario cerro el menu de compartir */ }
  }

  // El QR viene de la API (otro dominio): se baja como Blob para que el navegador lo guarde con nombre
  const descargarQr = async () => {
    try {
      setError(null)
      const res = await fetch(certificateQrUrl(code))
      if (!res.ok) throw new Error()
      const url = URL.createObjectURL(await res.blob())
      const a = document.createElement('a')
      a.href = url
      a.download = `certificado-${code}.png`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch {
      setError('No se pudo descargar el QR. Intente de nuevo.')
    }
  }

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      {qrFallo ? (
        <div className="flex h-36 w-36 shrink-0 items-center justify-center self-center rounded-lg border border-dashed border-gray-300 p-3 text-center text-xs text-gray-500 dark:border-gray-600">
          No se pudo cargar el QR. El enlace de al lado funciona igual.
        </div>
      ) : (
        <img src={certificateQrUrl(code)} alt={`Código QR del certificado ${code}`} width={144} height={144} onError={() => setQrFallo(true)}
          className="h-36 w-36 shrink-0 self-center rounded-lg bg-white p-1 shadow-xs" />
      )}
      <div className="min-w-0 flex-1">
        {!compact && <p className="font-semibold text-gray-800 dark:text-gray-100">Compartir este certificado</p>}
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Envíe el enlace o el QR a quien le vaya a comprar el equipo: verá el estado certificado, sin datos personales.
        </p>
        <p className="mt-2 truncate rounded-lg bg-gray-100 px-3 py-2 font-mono text-xs text-gray-700 dark:bg-gray-900/40 dark:text-gray-300">{enlace}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={copiar}>{copiado ? '✓ Copiado' : '🔗 Copiar enlace'}</Button>
          <a href={`https://wa.me/?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noreferrer"
            className="btn bg-green-500 text-white hover:bg-green-600">WhatsApp</a>
          {puedeCompartir && <Button variant="secondary" onClick={compartir}>📤 Compartir…</Button>}
          <Button variant="secondary" onClick={descargarQr}>⬇ Descargar QR</Button>
        </div>
        {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
      </div>
    </div>
  )
}
