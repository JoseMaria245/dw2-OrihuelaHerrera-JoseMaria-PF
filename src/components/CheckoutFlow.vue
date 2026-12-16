<script setup>
import { ref, reactive, computed, watch } from 'vue'
import MapPicker from './MapPicker.vue'
import { downloadInvoicePdf } from '../services/invoice'
import { useAuth } from '../stores/auth'

const props = defineProps({
  open: Boolean,
  items: { type: Array, default: () => [] },
  subtotal: { type: Number, default: 0 },
  shipping: { type: Number, default: 0 },
  total: { type: Number, default: 0 }
})
const emit = defineEmits(['close', 'order-placed'])
const { user } = useAuth()

const money = (v) => `Bs ${Number(v).toFixed(2)}`

const steps = ['Envío', 'Pago', 'Factura']
const stepTitles = ['Datos de envío', 'Método de pago', 'Tu factura']

const step = ref(1)
const form = reactive({ name: '', email: '', phone: '', address: '', city: '', notes: '' })
const errors = reactive({})
const location = ref(null)
const paymentMethod = ref('')
const order = ref(null)

const paymentMethods = [
  { id: 'transferencia', label: 'Transferencia bancaria' },
  { id: 'tarjeta', label: 'Tarjeta (demo)' },
  { id: 'contra_entrega', label: 'Contra entrega' }
]
const paymentLabel = computed(
  () => paymentMethods.find((m) => m.id === paymentMethod.value)?.label || ''
)

function validateShipping() {
  Object.keys(errors).forEach((k) => delete errors[k])
  if (!form.name || form.name.trim().length < 2) errors.name = 'Escribe tu nombre.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Escribe un correo válido.'
  if (form.phone.replace(/\D/g, '').length < 7) errors.phone = 'Escribe un teléfono válido.'
  if (!form.address || form.address.trim().length < 5) errors.address = 'Escribe tu dirección.'
  if (!form.city || !form.city.trim()) errors.city = 'Escribe tu ciudad.'
}

function next() {
  if (step.value !== 1) return
  validateShipping()
  if (!location.value) errors.location = 'Marca tu ubicación de entrega en el mapa.'
  if (Object.keys(errors).length) return
  step.value = 2
}

function back() {
  if (step.value > 1) step.value--
}

function confirmOrder() {
  if (!paymentMethod.value) return
  const orderObj = {
    orderNumber: `CN-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    date: new Date().toISOString(),
    customer: { ...form },
    location: location.value,
    paymentMethod: paymentMethod.value,
    paymentMethodLabel: paymentLabel.value,
    items: props.items.map((i) => ({ ...i })),
    subtotal: props.subtotal,
    shipping: props.shipping,
    total: props.total
  }
  order.value = orderObj
  try {
    localStorage.setItem('casa-nativa-last-order', JSON.stringify(orderObj))
  } catch { /* almacenamiento no disponible */ }
  step.value = 3
  emit('order-placed', orderObj)
}

function downloadPdf() {
  if (order.value) downloadInvoicePdf(order.value)
}

function reset() {
  step.value = 1
  Object.assign(form, { name: '', email: '', phone: '', address: '', city: '', notes: '' })
  Object.keys(errors).forEach((k) => delete errors[k])
  location.value = null
  paymentMethod.value = ''
  order.value = null
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      const account = user.value
      if (account) {
        if (!form.name) form.name = account.name
        if (!form.email) form.email = account.email
      }
    } else setTimeout(reset, 400)
  }
)
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="checkout-backdrop" @click.self="$emit('close')">
        <section class="checkout-card" role="dialog" aria-modal="true" aria-label="Finalizar compra">
          <header class="checkout-head">
            <div>
              <span class="eyebrow">FINALIZA TU PEDIDO</span>
              <h2>{{ stepTitles[step - 1] }}</h2>
            </div>
            <button class="icon-button" aria-label="Cerrar checkout" @click="$emit('close')">×</button>
          </header>

          <ol class="checkout-steps">
            <li v-for="(label, i) in steps" :key="label"
                :class="{ active: step === i + 1, done: step > i + 1 }">
              <span class="step-dot">{{ step > i + 1 ? '✓' : i + 1 }}</span>{{ label }}
            </li>
          </ol>

          <!-- ── Paso 1: Envío + mapa ─────────────────────────── -->
          <div v-if="step === 1" class="checkout-body">
            <p v-if="user" class="session-hint">Sesión activa: <b>{{ user.email }}</b> — precargamos tus datos de envío.</p>
            <form class="checkout-form" @submit.prevent="next">
              <div class="field-row">
                <label :class="{ 'has-error': errors.name }">Tu nombre
                  <input v-model.trim="form.name" autocomplete="name" placeholder="¿Cómo te llamas?">
                  <small v-if="errors.name" class="field-error">{{ errors.name }}</small>
                </label>
                <label :class="{ 'has-error': errors.email }">Tu correo
                  <input v-model.trim="form.email" type="email" autocomplete="email" placeholder="nombre@correo.com">
                  <small v-if="errors.email" class="field-error">{{ errors.email }}</small>
                </label>
              </div>
              <div class="field-row">
                <label :class="{ 'has-error': errors.phone }">Teléfono
                  <input v-model.trim="form.phone" type="tel" autocomplete="tel" placeholder="Ej. 70012345">
                  <small v-if="errors.phone" class="field-error">{{ errors.phone }}</small>
                </label>
                <label :class="{ 'has-error': errors.city }">Ciudad
                  <input v-model.trim="form.city" autocomplete="address-level2" placeholder="Ej. Santa Cruz - Bolivia">
                  <small v-if="errors.city" class="field-error">{{ errors.city }}</small>
                </label>
              </div>
              <label :class="{ 'has-error': errors.address }">Dirección de entrega
                <input v-model.trim="form.address" autocomplete="street-address" placeholder="Calle, number, referencia…">
                <small v-if="errors.address" class="field-error">{{ errors.address }}</small>
              </label>
              <label>Notas (opcional)
                <textarea v-model.trim="form.notes" rows="2" placeholder="¿Algo que debamos saber?"></textarea>
              </label>
            </form>

            <MapPicker @location="(loc) => (location = loc)" />
            <small v-if="errors.location" class="field-error location-error">{{ errors.location }}</small>

            <div class="checkout-actions">
              <button class="button button-quiet" type="button" @click="$emit('close')">Cancelar</button>
              <button class="button button-primary" type="button" @click="next">Continuar al pago <span>↗</span></button>
            </div>
          </div>

          <!-- ── Paso 2: Pago ─────────────────────────────────── -->
          <div v-else-if="step === 2" class="checkout-body">
            <div class="payment-options" role="radiogroup" aria-label="Método de pago">
              <label v-for="m in paymentMethods" :key="m.id"
                     class="payment-option" :class="{ selected: paymentMethod === m.id }">
                <input type="radio" v-model="paymentMethod" :value="m.id">
                <span class="payment-radio" aria-hidden="true"></span>
                <span class="payment-text">{{ m.label }}</span>
              </label>
            </div>
            <p class="payment-note">Esta es una demostración: <b>no se realizará ningún cobro real.</b></p>

            <div class="mini-summary">
              <span>{{ items.length }} {{ items.length === 1 ? 'pieza' : 'piezas' }}</span>
              <strong>{{ money(total) }}</strong>
            </div>

            <div class="checkout-actions">
              <button class="button button-quiet" type="button" @click="back">← Volver</button>
              <button class="button button-primary" type="button" :disabled="!paymentMethod" @click="confirmOrder">
                Confirmar pedido <span>↗</span>
              </button>
            </div>
          </div>

          <!-- ── Paso 3: Factura ──────────────────────────────── -->
          <div v-else class="checkout-body invoice-body">
            <div class="invoice-success" role="status">
              <span>✓</span>
              <div>
                <b>¡Pedido registrado!</b>
                <p>Guarda tu factura. Este es un registro de demostración.</p>
              </div>
            </div>

            <article class="invoice" v-if="order">
              <div class="invoice-top">
                <div>
                  <span class="invoice-brand">Casa Nativa</span>
                  <small>diseño artesanal boliviano</small>
                </div>
                <div class="invoice-meta">
                  <strong>FACTURA</strong>
                  <span>N.º {{ order.orderNumber }}</span>
                  <span>{{ new Date(order.date).toLocaleDateString('es-BO', { day: '2-digit', month: 'long', year: 'numeric' }) }}</span>
                </div>
              </div>

              <div class="invoice-grid">
                <div><small>Cliente</small><b>{{ order.customer.name }}</b></div>
                <div><small>Correo</small><b>{{ order.customer.email }}</b></div>
                <div><small>Teléfono</small><b>{{ order.customer.phone }}</b></div>
                <div><small>Ciudad</small><b>{{ order.customer.city }}</b></div>
                <div class="wide"><small>Dirección</small><b>{{ order.customer.address }}</b></div>
                <div class="wide"><small>Ubicación (lat, lng)</small><b>{{ order.location.lat.toFixed(5) }}, {{ order.location.lng.toFixed(5) }}</b></div>
                <div class="wide"><small>Método de pago</small><b>{{ order.paymentMethodLabel }}</b></div>
              </div>

              <ul class="invoice-items">
                <li v-for="it in order.items" :key="it.id">
                  <span class="item-name">{{ it.name }} <em>×{{ it.quantity }}</em></span>
                  <span class="item-price">{{ money(it.price * it.quantity) }}</span>
                </li>
              </ul>

              <div class="invoice-totals">
                <div><span>Subtotal</span><span>{{ money(order.subtotal) }}</span></div>
                <div><span>Envío</span><span>{{ order.shipping === 0 ? 'Gratis' : money(order.shipping) }}</span></div>
                <div class="grand"><span>Total</span><span>{{ money(order.total) }}</span></div>
              </div>
            </article>

            <div class="checkout-actions">
              <button class="button button-quiet" type="button" @click="$emit('close')">Seguir comprando</button>
              <button class="button button-primary" type="button" @click="downloadPdf">Descargar PDF <span>↓</span></button>
            </div>
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.checkout-backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(74, 46, 36, .5);
  display: grid;
  place-items: center;
  padding: 20px;
}
.checkout-card {
  width: min(620px, 100%);
  max-height: min(88dvh, 780px);
  overflow-y: auto;
  background: var(--paper, #f6f0e7);
  border-radius: 10px;
  padding: var(--space-4, 32px);
  box-shadow: 0 30px 60px rgba(74, 46, 36, .35);
}
.checkout-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}
.checkout-head h2 {
  font-family: var(--serif, Georgia, serif);
  font-size: 30px;
  font-weight: 500;
  letter-spacing: -1px;
  margin: 6px 0 0;
  color: var(--espresso, #4a2e24);
}
.icon-button {
  border: 1px solid var(--line, rgba(74, 46, 36, .16));
  background: transparent;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  color: var(--espresso, #4a2e24);
  flex: none;
}
.icon-button:hover { background: rgba(74, 46, 36, .06); }

/* Progreso de pasos */
.checkout-steps {
  list-style: none;
  display: flex;
  gap: 8px;
  padding: 0;
  margin: 20px 0 22px;
}
.checkout-steps li {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: .5px;
  color: var(--muted, #927969);
  border-top: 3px solid var(--line, rgba(74, 46, 36, .16));
  padding-top: 8px;
  text-transform: uppercase;
}
.checkout-steps li.active { color: var(--espresso, #4a2e24); border-top-color: var(--orange, #f05a2b); }
.checkout-steps li.done { color: var(--orange, #f05a2b); border-top-color: var(--orange, #f05a2b); }
.step-dot {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(74, 46, 36, .08);
  font-size: 10px;
  flex: none;
}
.checkout-steps li.active .step-dot { background: var(--orange, #f05a2b); color: #fff; }
.checkout-steps li.done .step-dot { background: var(--orange, #f05a2b); color: #fff; }

.checkout-body { display: flex; flex-direction: column; gap: 18px; }

/* Formulario */
.checkout-form { display: flex; flex-direction: column; gap: 14px; }
.field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.checkout-form label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  color: var(--espresso, #4a2e24);
}
.checkout-form input,
.checkout-form textarea {
  font: inherit;
  font-size: 13px;
  font-weight: 400;
  color: var(--espresso, #4a2e24);
  background: #fff;
  border: 1px solid var(--line, rgba(74, 46, 36, .16));
  border-radius: 4px;
  padding: 10px 12px;
  resize: vertical;
}
.checkout-form input:focus,
.checkout-form textarea:focus {
  outline: 2px solid var(--orange, #f05a2b);
  outline-offset: 1px;
  border-color: var(--orange, #f05a2b);
}
.checkout-form label.has-error input { border-color: #c0392b; }
.field-error { color: #c0392b; font-size: 10px; font-weight: 600; }
.location-error { display: block; margin-top: -8px; }

/* Pago */
.payment-options { display: flex; flex-direction: column; gap: 10px; }
.payment-option {
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid var(--line, rgba(74, 46, 36, .16));
  border-radius: 6px;
  padding: 14px 16px;
  cursor: pointer;
  background: #fff;
  transition: border-color var(--ease, 200ms ease-out), background var(--ease, 200ms ease-out);
}
.payment-option input { position: absolute; opacity: 0; pointer-events: none; }
.payment-radio {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid var(--muted, #927969);
  flex: none;
  display: grid;
  place-items: center;
}
.payment-option.selected { border-color: var(--orange, #f05a2b); background: rgba(240, 90, 43, .06); }
.payment-option.selected .payment-radio { border-color: var(--orange, #f05a2b); }
.payment-option.selected .payment-radio::after {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--orange, #f05a2b);
}
.payment-text { font-size: 13px; font-weight: 600; color: var(--espresso, #4a2e24); }
.payment-note { font-size: 11px; color: var(--muted, #927969); margin: 0; }
.session-hint { font-size: 11px; color: var(--muted, #927969); margin: 0; }
.session-hint b { color: var(--espresso, #4a2e24); }
.mini-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid var(--line, rgba(74, 46, 36, .16));
  padding-top: 14px;
  font-size: 12px;
  color: var(--muted, #927969);
}
.mini-summary strong { font-size: 16px; color: var(--espresso, #4a2e24); }

/* Factura */
.invoice-success {
  display: flex;
  gap: 12px;
  align-items: center;
  background: rgba(240, 90, 43, .08);
  border: 1px solid rgba(240, 90, 43, .3);
  border-radius: 6px;
  padding: 12px 14px;
}
.invoice-success > span {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--orange, #f05a2b);
  color: #fff;
  flex: none;
}
.invoice-success b { font-size: 13px; color: var(--espresso, #4a2e24); }
.invoice-success p { margin: 2px 0 0; font-size: 11px; color: var(--muted, #927969); }

.invoice {
  background: #fff;
  border: 1px solid var(--line, rgba(74, 46, 36, .16));
  border-radius: 6px;
  padding: 18px;
}
.invoice-top {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 2px solid var(--orange, #f05a2b);
  padding-bottom: 12px;
}
.invoice-brand {
  display: block;
  font-family: var(--serif, Georgia, serif);
  font-size: 20px;
  color: var(--espresso, #4a2e24);
}
.invoice-top small { font-size: 8px; letter-spacing: 1px; color: var(--muted, #927969); }
.invoice-meta { text-align: right; font-size: 10px; color: var(--muted, #927969); display: flex; flex-direction: column; gap: 2px; }
.invoice-meta strong { color: var(--orange, #f05a2b); font-size: 12px; letter-spacing: 1px; }

.invoice-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px 16px;
  padding: 14px 0;
  border-bottom: 1px solid var(--line, rgba(74, 46, 36, .16));
}
.invoice-grid .wide { grid-column: 1 / -1; }
.invoice-grid small { display: block; font-size: 8px; letter-spacing: 1px; text-transform: uppercase; color: var(--muted, #927969); }
.invoice-grid b { font-size: 12px; color: var(--espresso, #4a2e24); font-weight: 600; }

.invoice-items { list-style: none; margin: 0; padding: 12px 0; display: flex; flex-direction: column; gap: 8px; border-bottom: 1px solid var(--line, rgba(74, 46, 36, .16)); }
.invoice-items li { display: flex; justify-content: space-between; font-size: 12px; color: var(--espresso, #4a2e24); }
.invoice-items em { color: var(--muted, #927969); font-style: normal; }
.item-price { font-weight: 600; }

.invoice-totals { padding-top: 12px; display: flex; flex-direction: column; gap: 6px; }
.invoice-totals div { display: flex; justify-content: space-between; font-size: 12px; color: var(--muted, #927969); }
.invoice-totals .grand {
  border-top: 1px solid var(--line, rgba(74, 46, 36, .16));
  margin-top: 4px;
  padding-top: 8px;
  font-size: 15px;
  font-weight: 700;
  color: var(--orange, #f05a2b);
}

.checkout-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 4px;
}
.button:disabled { opacity: .5; cursor: not-allowed; transform: none; box-shadow: none; }

@media (max-width: 620px) {
  .checkout-card { padding: 22px 18px; }
  .field-row { grid-template-columns: 1fr; }
  .checkout-head h2 { font-size: 25px; }
  .checkout-steps li { font-size: 8px; }
}
</style>