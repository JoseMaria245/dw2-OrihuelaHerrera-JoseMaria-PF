<script setup>
import { ref, watch, nextTick } from 'vue'
import { useAuth } from '../stores/auth'

const props = defineProps({ open: Boolean })
const emit = defineEmits(['close', 'logged-in'])

const { user, configMissing, gsiFailed, ensureGsi, renderGoogleButton } = useAuth()
const buttonContainer = ref(null)

watch(
  () => props.open,
  async (isOpen) => {
    if (!isOpen) return
    const ready = await ensureGsi()
    if (ready) {
      await nextTick()
      renderGoogleButton(buttonContainer.value)
    }
  },
  { immediate: true }
)

watch(user, (account) => {
  if (account && props.open) {
    emit('logged-in', account)
    emit('close')
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="login-backdrop" @click.self="emit('close')">
        <section class="login-card" role="dialog" aria-modal="true" aria-label="Iniciar sesión con Google">
          <button class="login-close" aria-label="Cerrar" @click="emit('close')">×</button>
          <span class="eyebrow">TU CUENTA CASA NATIVA</span>
          <h2>Entra con tu<br><em>cuenta de Google</em></h2>
          <p class="login-copy">
            Usamos solo tu nombre y correo para saludarte y precargar tus datos al comprar.
            No publicamos nada ni enviamos correos.
          </p>
          <div ref="buttonContainer" class="login-google" aria-label="Botón de Google"></div>
          <p v-if="configMissing" class="login-note login-note--warn">
            Falta el <code>VITE_GOOGLE_CLIENT_ID</code> en el archivo <code>.env</code>.
            Crea un client ID OAuth en Google Cloud Console y reinicia el servidor de desarrollo.
          </p>
          <p v-else-if="gsiFailed" class="login-note login-note--warn">
            No pudimos cargar el inicio de sesión de Google. Revisa tu conexión e inténtalo de nuevo.
          </p>
          <p v-else class="login-note">Demostración académica: la sesión vive solo en tu navegador.</p>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 220ms ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.login-backdrop {
  position: fixed;
  inset: 0;
  z-index: 70;
  background: rgba(74, 46, 36, .5);
  display: grid;
  place-items: center;
  padding: 20px;
}
.login-card {
  position: relative;
  width: min(420px, 100%);
  background: var(--paper, #f6f0e7);
  border-radius: 10px;
  padding: 38px 32px 30px;
  box-shadow: 0 30px 60px rgba(74, 46, 36, .35);
  text-align: center;
}
.login-close {
  position: absolute;
  top: 14px;
  right: 14px;
  border: 1px solid var(--line, rgba(74, 46, 36, .16));
  background: transparent;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  font-size: 17px;
  line-height: 1;
  cursor: pointer;
  color: var(--espresso, #4a2e24);
}
.login-close:hover {
  background: rgba(74, 46, 36, .06);
}
.login-card h2 {
  font-family: var(--serif, Georgia, serif);
  font-size: 30px;
  font-weight: 500;
  letter-spacing: -1px;
  margin: 10px 0 0;
  color: var(--espresso, #4a2e24);
}
.login-card h2 em {
  color: #a65c3e;
}
.login-copy {
  font-size: 12px;
  line-height: 1.8;
  color: var(--muted, #927969);
  margin: 14px 0 22px;
}
.login-google {
  display: flex;
  justify-content: center;
  min-height: 44px;
}
.login-note {
  font-size: 10px;
  line-height: 1.7;
  color: var(--muted, #927969);
  margin: 18px 0 0;
}
.login-note--warn {
  color: #c0392b;
}
.login-note code {
  background: rgba(74, 46, 36, .08);
  padding: 1px 5px;
  border-radius: 3px;
  font-size: 9px;
}
</style>
