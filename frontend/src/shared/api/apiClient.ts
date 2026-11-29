import axios from 'axios'
import { clearSession, readSession, SESSION_EXPIRED_EVENT } from '../auth/sessionStore'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

if (!API_BASE_URL) {
  console.error('🚨 ERROR CRÍTICO: No se detectó VITE_API_BASE_URL en frontend/.env')
}

// Instancia centralizada de Axios (clase 15): todas las features la usan
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Interceptor de PETICION: inyecta el JWT en cada llamada sin repetirlo en cada componente
apiClient.interceptors.request.use((config) => {
  const session = readSession()
  if (session) config.headers.Authorization = `Bearer ${session.token}`
  return config
})

// Interceptor de RESPUESTA: si la API dice 401 (token vencido o invalido), se purga la sesion
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && readSession()) {
      clearSession()
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    }
    return Promise.reject(error)
  },
)
