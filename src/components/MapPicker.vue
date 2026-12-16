<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

// Corrige la ruta de los íconos por defecto de Leaflet al usar bundlers (Vite).
L.Icon.Default.mergeOptions({ iconUrl: markerIcon, shadowUrl: markerShadow })

const emit = defineEmits(['location'])
const mapEl = ref(null)
const picked = ref(null)

// Centro por defecto: Santa Cruz - Bolivia (acorde a la marca).
const DEFAULT_CENTER = [-17.7833, -63.1821]
const DEFAULT_ZOOM = 12

let map = null
let marker = null
let resizeObserver = null

function placeMarker(latlng) {
  if (marker) marker.setLatLng(latlng)
  else marker = L.marker(latlng).addTo(map)
}

onMounted(() => {
  map = L.map(mapEl.value, { scrollWheelZoom: false }).setView(DEFAULT_CENTER, DEFAULT_ZOOM)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
    maxZoom: 19
  }).addTo(map)

  map.on('click', (e) => {
    picked.value = { lat: e.latlng.lat, lng: e.latlng.lng }
    placeMarker(e.latlng)
    emit('location', picked.value)
  })

  // El mapa vive dentro de un modal: garantizamos su tamaño correcto.
  resizeObserver = new ResizeObserver(() => map && map.invalidateSize())
  resizeObserver.observe(mapEl.value)
  nextTick(() => map.invalidateSize())
})

onBeforeUnmount(() => {
  if (resizeObserver) resizeObserver.disconnect()
  if (map) map.remove()
  map = null
  marker = null
})
</script>

<template>
  <div class="map-picker">
    <div ref="mapEl" class="map-canvas" role="application" aria-label="Mapa para marcar tu ubicación de entrega"></div>
    <p v-if="!picked" class="map-hint">📍 Toca el mapa para marcar el lugar de entrega.</p>
    <p v-else class="map-coords" role="status">
      ✓ Ubicación marcada — lat <b>{{ picked.lat.toFixed(5) }}</b>, lng <b>{{ picked.lng.toFixed(5) }}</b>
    </p>
  </div>
</template>

<style scoped>
.map-picker { margin-top: var(--space-2, 16px); }
.map-canvas {
  height: 240px;
  width: 100%;
  border-radius: 6px;
  border: 1px solid var(--line, rgba(74, 46, 36, .16));
  z-index: 0;
}
.map-hint,
.map-coords {
  margin: 8px 0 0;
  font-size: 11px;
  line-height: 1.6;
  color: var(--muted, #927969);
}
.map-coords b { color: var(--espresso, #4a2e24); font-weight: 700; }
:deep(.leaflet-container) {
  font-family: 'DM Sans', sans-serif;
  background: var(--cream, #f3eadc);
}
:deep(.leaflet-control-attribution) {
  font-size: 8px;
  background: rgba(246, 240, 231, .8);
}
</style>