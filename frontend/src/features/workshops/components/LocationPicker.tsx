import 'leaflet/dist/leaflet.css'
import { useEffect, useState } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { Button } from '../../../shared/components/Button'
import { DEFAULT_CENTER, pinIcon, TILE_ATTRIBUTION, TILE_URL } from './mapConfig'

export interface LatLng {
  lat: number
  lng: number
}

function ClickToPlace({ onChange }: { onChange: (p: LatLng) => void }) {
  useMapEvents({ click: (e) => onChange({ lat: e.latlng.lat, lng: e.latlng.lng }) })
  return null
}

function GoTo({ target }: { target: LatLng | null }) {
  const map = useMap()
  // Solo cuando cambia el destino (ej. "Usar mi ubicacion"), no en cada render
  useEffect(() => {
    if (target) map.setView([target.lat, target.lng], Math.max(map.getZoom(), 16))
  }, [target, map])
  return null
}

interface Props {
  value: LatLng | null
  onChange: (p: LatLng | null) => void
  hasError?: boolean
}

// El Admin marca su local con un clic (o arrastrando el pin, o con la ubicacion del navegador)
export function LocationPicker({ value, onChange, hasError }: Props) {
  const [ir, setIr] = useState<LatLng | null>(null)
  const [gps, setGps] = useState<{ loading: boolean; error: string | null }>({ loading: false, error: null })

  const usarMiUbicacion = () => {
    if (!navigator.geolocation) { setGps({ loading: false, error: 'Su navegador no permite obtener la ubicación.' }); return }
    setGps({ loading: true, error: null })
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        onChange(p)
        setIr(p)
        setGps({ loading: false, error: null })
      },
      () => setGps({ loading: false, error: 'No se pudo obtener la ubicación. Marque el local con un clic en el mapa.' }),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  return (
    <div>
      <div className={`isolate h-72 overflow-hidden rounded-xl border ${hasError ? 'border-yellow-500' : 'border-gray-200 dark:border-gray-700/60'}`}>
        <MapContainer center={value ? [value.lat, value.lng] : DEFAULT_CENTER} zoom={value ? 16 : 13} className="h-full w-full">
          <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
          <ClickToPlace onChange={onChange} />
          <GoTo target={ir} />
          {value && (
            <Marker position={[value.lat, value.lng]} icon={pinIcon(true)} draggable
              eventHandlers={{ dragend: (e) => { const p = e.target.getLatLng(); onChange({ lat: p.lat, lng: p.lng }) } }} />
          )}
        </MapContainer>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {value
            ? <>📍 {value.lat.toFixed(5)}, {value.lng.toFixed(5)} · puede arrastrar el pin para ajustarlo</>
            : 'Haga clic en el mapa donde está su local.'}
        </p>
        <div className="flex gap-2">
          {value && <Button type="button" variant="secondary" className="btn-sm" onClick={() => onChange(null)}>Quitar</Button>}
          <Button type="button" variant="secondary" className="btn-sm" onClick={usarMiUbicacion} loading={gps.loading}>📍 Usar mi ubicación</Button>
        </div>
      </div>
      {gps.error && <p className="mt-1 text-xs text-red-500">{gps.error}</p>}
    </div>
  )
}
