import { ref } from 'vue'

const STORAGE_KEY = 'casa-nativa-user'

function restore() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
  } catch {
    return null
  }
}

const user = ref(restore())
const gsiReady = ref(false)
const gsiFailed = ref(false)
const configMissing = ref(!import.meta.env.VITE_GOOGLE_CLIENT_ID)

let gsiPromise = null

function loadGsiScript() {
  if (window.google?.accounts?.id) return Promise.resolve()
  if (gsiPromise) return gsiPromise
  gsiPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.onload = resolve
    script.onerror = () => {
      gsiPromise = null
      reject(new Error('No se pudo cargar Google Identity Services'))
    }
    document.head.appendChild(script)
  })
  return gsiPromise
}

function decodeCredential(credential) {
  const payload = credential.split('.')[1]
  const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(base64)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(bytes))
}

function handleCredential(response) {
  try {
    const data = decodeCredential(response.credential)
    user.value = {
      name: data.name || data.given_name || '',
      email: data.email || '',
      picture: data.picture || ''
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user.value))
  } catch (error) {
    console.error('No se pudo procesar la sesión de Google', error)
  }
}

async function ensureGsi() {
  if (configMissing.value) return false
  if (gsiReady.value) return true
  try {
    await loadGsiScript()
    window.google.accounts.id.initialize({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      callback: handleCredential,
      auto_select: false,
      cancel_on_tap_outside: true
    })
    gsiReady.value = true
    return true
  } catch {
    gsiFailed.value = true
    return false
  }
}

function renderGoogleButton(container) {
  if (!container || !gsiReady.value) return
  container.innerHTML = ''
  window.google.accounts.id.renderButton(container, {
    theme: 'outline',
    size: 'large',
    shape: 'pill',
    text: 'signin_with',
    locale: 'es',
    width: 260
  })
}

function logout() {
  try {
    window.google?.accounts?.id?.disableAutoSelect()
  } catch {
    /* Google no cargado */
  }
  user.value = null
  localStorage.removeItem(STORAGE_KEY)
}

export function useAuth() {
  return { user, gsiReady, gsiFailed, configMissing, ensureGsi, renderGoogleButton, logout }
}
