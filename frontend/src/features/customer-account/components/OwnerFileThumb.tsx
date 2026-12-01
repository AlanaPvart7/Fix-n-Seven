import { useEffect, useState } from 'react'
import { getMyDeviceFileBlobAsync } from '../api/myDevicesApi'
import type { CustomerDeviceFileResponseDto } from '../types/device.types'

// Miniatura de un archivo del dueño. La imagen se pide con el token (no es publica),
// se convierte en una URL local (blob:) y se libera al salir de la pantalla.
export function OwnerFileThumb({ deviceId, file }: { deviceId: string; file: CustomerDeviceFileResponseDto }) {
  const [img, setImg] = useState<{ fileId: string; url: string } | null>(null)
  const [fallo, setFallo] = useState<string | null>(null)

  useEffect(() => {
    if (file.fileKind !== 'Foto') return
    let activo = true
    let url: string | null = null
    getMyDeviceFileBlobAsync(deviceId, file.id)
      .then((blob) => {
        if (!activo) return
        url = URL.createObjectURL(blob)
        setImg({ fileId: file.id, url })
      })
      .catch(() => { if (activo) setFallo(file.id) })
    return () => {
      activo = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [deviceId, file.id, file.fileKind])

  const abrir = async () => {
    try {
      const blob = await getMyDeviceFileBlobAsync(deviceId, file.id)
      window.open(URL.createObjectURL(blob), '_blank', 'noopener')
    } catch { /* si no carga, no se abre */ }
  }

  const caja = 'flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded bg-gray-100 dark:bg-gray-700'
  if (file.fileKind === 'Foto' && img?.fileId === file.id) {
    return (
      <button type="button" onClick={abrir} className={caja} title="Ver en grande">
        <img src={img.url} alt={file.fileName} className="h-full w-full object-cover" />
      </button>
    )
  }
  return (
    <button type="button" onClick={abrir} className={`${caja} text-2xl`} title={file.fileKind === 'PDF' ? 'Abrir PDF' : 'Ver foto'}>
      {file.fileKind === 'PDF' ? '📄' : fallo === file.id ? '⚠️' : <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-transparent" />}
    </button>
  )
}
