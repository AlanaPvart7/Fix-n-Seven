import 'leaflet/dist/leaflet.css'
import { useEffect } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import { Link } from 'react-router-dom'
import { direccionCompleta } from '../api/workshopsApi'
import type { PublicWorkshopResponseDto } from '../types/workshop.types'
import { DEFAULT_CENTER, pinIcon, TILE_ATTRIBUTION, TILE_URL } from './mapConfig'

// Ajusta el zoom para que se vean todos los pines
function FitToWorkshops({ workshops }: { workshops: PublicWorkshopResponseDto[] }) {
  const map = useMap()
  const clave = workshops.map((w) => w.id).join(',')
  useEffect(() => {
    if (workshops.length === 0) return
    if (workshops.length === 1) {
      map.setView([workshops[0].latitude, workshops[0].longitude], 15)
      return
    }
    map.fitBounds(L.latLngBounds(workshops.map((w) => [w.latitude, w.longitude] as [number, number])), { padding: [40, 40] })
    // solo cuando cambia la lista de talleres
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, map])
  return null
}

function FlyToSelected({ selected }: { selected: PublicWorkshopResponseDto | undefined }) {
  const map = useMap()
  useEffect(() => {
    if (selected) map.flyTo([selected.latitude, selected.longitude], Math.max(map.getZoom(), 15), { duration: 0.6 })
  }, [selected, map])
  return null
}

interface Props {
  workshops: PublicWorkshopResponseDto[]
  selectedId?: string | null
  onSelect?: (id: string) => void
  className?: string
}

// Mapa con un pin por taller (Leaflet + OpenStreetMap)
export function WorkshopsMap({ workshops, selectedId, onSelect, className = 'h-80' }: Props) {
  const selected = workshops.find((w) => w.id === selectedId)
  return (
    // isolate: los paneles de Leaflet (z-index 400+) no se montan sobre la cabecera ni los modales
    <div className={`isolate overflow-hidden rounded-xl ${className}`}>
      <MapContainer center={DEFAULT_CENTER} zoom={12} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        {workshops.map((w) => (
          <Marker key={w.id} position={[w.latitude, w.longitude]} icon={pinIcon(w.id === selectedId)}
            eventHandlers={{ click: () => onSelect?.(w.id) }}>
            <Popup>
              <strong>{w.name}</strong><br />
              {direccionCompleta(w.address, w.city)}<br />
              <Link to={`/talleres/${w.id}`}>Ver taller →</Link>
            </Popup>
          </Marker>
        ))}
        <FitToWorkshops workshops={workshops} />
        <FlyToSelected selected={selected} />
      </MapContainer>
    </div>
  )
}
