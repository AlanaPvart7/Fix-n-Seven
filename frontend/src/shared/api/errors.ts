import axios from 'axios'
import type { FluentValidationError } from '../types/api.types'

// Extractor universal de errores HTTP de .NET (clase 16).
// Soporta: ValidationProblemDetails de FluentValidation, ProblemDetails, arreglos y strings.
export const extraerMensajeErrorBackend = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    // Caso A: la API esta apagada o el navegador bloqueo por CORS
    if (!error.response) {
      return 'Sin respuesta del servidor (.NET apagado o bloqueo de seguridad CORS en el navegador).'
    }

    const status = error.response.status
    const data = error.response.data

    if (status === 401) return 'Su sesión venció o no tiene sesión. Inicie sesión otra vez.'
    if (status === 403) return 'Su rol no tiene permiso para esta acción.'

    // Caso B: arreglo de errores de FluentValidation
    if (Array.isArray(data)) {
      const mensajes = (data as FluentValidationError[])
        .map((item) => item?.errorMessage)
        .filter((msg): msg is string => typeof msg === 'string' && msg.trim().length > 0)
      if (mensajes.length > 0) return mensajes.join(' | ')
    }

    // Caso C: string directo
    if (typeof data === 'string' && data.trim().length > 0) return data

    // Caso D: ProblemDetails / ValidationProblemDetails
    if (data && typeof data === 'object') {
      const obj = data as Record<string, unknown>
      if ('errors' in obj && obj.errors && typeof obj.errors === 'object') {
        const lista = Object.values(obj.errors as Record<string, string[]>).flat()
        if (lista.length > 0) return lista.join(' | ')
      }
      const mensaje = obj.detail || obj.error || obj.mensaje || obj.message || obj.title
      if (typeof mensaje === 'string' && mensaje.trim().length > 0) return mensaje
    }

    if (status === 404) return 'No se encontró el recurso.'
    return `El servidor rechazó la operación (HTTP ${status}).`
  }

  return error instanceof Error ? error.message : 'Error inesperado en la aplicación.'
}

// Errores por campo de ValidationProblemDetails: { "FullName": ["..."] } -> { fullName: "..." }
// Sirve para pintar el error de .NET debajo del input correcto con setError de React Hook Form.
export const extraerErroresPorCampo = (error: unknown): Record<string, string> => {
  if (!axios.isAxiosError(error) || !error.response?.data || typeof error.response.data !== 'object') return {}
  const errors = (error.response.data as { errors?: Record<string, string[]> }).errors
  if (!errors) return {}
  return Object.fromEntries(
    Object.entries(errors).map(([campo, mensajes]) => [
      campo.charAt(0).toLowerCase() + campo.slice(1),
      mensajes[0] ?? '',
    ]),
  )
}
