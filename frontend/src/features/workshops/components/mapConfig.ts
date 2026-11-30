import L from 'leaflet'

// Centro por defecto: Tegucigalpa
export const DEFAULT_CENTER: [number, number] = [14.0723, -87.1921]

export const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
export const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

// Pin propio en SVG (violeta de la marca): evita el problema de las imagenes por defecto de Leaflet con Vite
export const pinIcon = (selected = false) =>
  L.divIcon({
    className: '',
    iconSize: [30, 40],
    iconAnchor: [15, 40],
    popupAnchor: [0, -36],
    html: `<svg width="30" height="40" viewBox="0 0 30 40" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))">
      <path d="M15 0C6.7 0 0 6.7 0 15c0 11.2 15 25 15 25s15-13.8 15-25C30 6.7 23.3 0 15 0z" fill="${selected ? '#5b21b6' : '#8470ff'}"/>
      <text x="15" y="20" text-anchor="middle" font-family="Inter,sans-serif" font-size="13" font-weight="700" fill="#fff">7</text>
    </svg>`,
  })
