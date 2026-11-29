import { useState } from 'react'
import { extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { uploadReportAttachmentAsync } from '../api/reportsApi'
import { ACCEPT_ATTR, MAX_FILES_PER_REPORT, validarArchivo } from '../schemas/report.schema'

interface Subida {
  name: string
  estado: 'subiendo' | 'ok' | 'error'
  mensaje?: string
}

// Sube las pruebas una por una (multipart/form-data, campo "file")
export function AttachmentUploader({ trackingCode, alreadyUploaded = 0 }: { trackingCode: string; alreadyUploaded?: number }) {
  const [subidas, setSubidas] = useState<Subida[]>([])
  const subidasOk = subidas.filter((s) => s.estado !== 'error').length
  const restantes = MAX_FILES_PER_REPORT - alreadyUploaded - subidasOk

  const elegir = async (files: FileList | null) => {
    if (!files) return
    const lista = Array.from(files).slice(0, Math.max(0, restantes))
    for (const file of lista) {
      const problema = validarArchivo(file)
      if (problema) {
        setSubidas((s) => [...s, { name: file.name, estado: 'error', mensaje: problema }])
        continue
      }
      setSubidas((s) => [...s, { name: file.name, estado: 'subiendo' }])
      try {
        await uploadReportAttachmentAsync(trackingCode, file)
        setSubidas((s) => s.map((x) => (x.name === file.name && x.estado === 'subiendo' ? { ...x, estado: 'ok' } : x)))
      } catch (e) {
        setSubidas((s) => s.map((x) => (x.name === file.name && x.estado === 'subiendo'
          ? { ...x, estado: 'error', mensaje: extraerMensajeErrorBackend(e) } : x)))
      }
    }
  }

  return (
    <div>
      {restantes > 0 ? (
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 px-4 py-8 text-center hover:border-violet-400 dark:border-gray-600">
          <span className="text-2xl">📎</span>
          <span className="mt-2 text-sm font-medium text-gray-800 dark:text-gray-100">Elegir fotos, video o documentos</span>
          <span className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Hasta {restantes} archivo(s) más · fotos y documentos de 10 MB, videos de 50 MB
          </span>
          <input type="file" multiple accept={ACCEPT_ATTR} className="sr-only"
            onChange={(e) => { void elegir(e.target.files); e.target.value = '' }} />
        </label>
      ) : (
        <p className="text-sm text-gray-500 dark:text-gray-400">Ya alcanzó el máximo de {MAX_FILES_PER_REPORT} archivos.</p>
      )}

      {subidas.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm">
          {subidas.map((s, i) => (
            <li key={`${s.name}-${i}`} className={s.estado === 'error' ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}>
              {s.estado === 'subiendo' && '⏳ '}{s.estado === 'ok' && '✅ '}{s.estado === 'error' && '⚠ '}
              {s.estado === 'error' ? s.mensaje : s.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
