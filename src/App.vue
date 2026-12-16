<script setup>
import {ref,watch,onMounted,onUnmounted} from 'vue'
import {useRoute} from 'vue-router'
import Navbar from './components/Navbar.vue'
import Footer from './components/Footer.vue'
import CartDrawer from './components/CartDrawer.vue'
import Toast from './components/Toast.vue'
import CheckoutFlow from './components/CheckoutFlow.vue'
import LoginModal from './components/LoginModal.vue'
import {useCart} from './stores/cart'
const route=useRoute(),cart=useCart(),cartOpen=ref(false),toast=ref(null),checkoutOpen=ref(false),loginOpen=ref(false)
let timer
function notify(message,type='success'){toast.value={message,type};clearTimeout(timer);timer=setTimeout(()=>toast.value=null,4000)}
function openCheckout(){if(!cart.count.value)return;cartOpen.value=false;checkoutOpen.value=true}
function onOrderPlaced(){cart.clear();notify('¡Gracias! Tu pedido de demostración fue registrado.')}
function onLoggedIn(account){notify(account.name?`¡Hola, ${account.name.split(' ')[0]}! Tu sesión con Google está activa.`:'Tu sesión con Google está activa.')}
function onKey(event){if(event.key==='Escape'){cartOpen.value=false;checkoutOpen.value=false;loginOpen.value=false}}
onMounted(()=>window.addEventListener('keydown',onKey))
onUnmounted(()=>{window.removeEventListener('keydown',onKey);clearTimeout(timer)})
watch(()=>route.meta.title,title=>{document.title=title||'Casa Nativa'},{immediate:true})
</script>
<template><div class="app-shell"><Navbar :cart-count="cart.count.value" @open-cart="cartOpen=true" @open-login="loginOpen=true"/><main id="main-content"><RouterView v-slot="{Component}"><Transition name="page" mode="out-in"><component :is="Component" @notify="notify" @add-to-cart="product=>{cart.add(product);notify(`${product.name} se añadió a tu bolsa.`)}"/></Transition></RouterView></main><Footer @notify="notify"/><CartDrawer :open="cartOpen" :items="cart.items.value" :subtotal="cart.subtotal.value" :shipping="cart.shipping.value" :total="cart.total.value" @close="cartOpen=false" @change="cart.changeQuantity" @remove="cart.remove" @checkout="openCheckout"/><Toast v-if="toast" :message="toast.message" :type="toast.type"/><CheckoutFlow :open="checkoutOpen" :items="cart.items.value" :subtotal="cart.subtotal.value" :shipping="cart.shipping.value" :total="cart.total.value" @close="checkoutOpen=false" @order-placed="onOrderPlaced"/><LoginModal :open="loginOpen" @close="loginOpen=false" @logged-in="onLoggedIn"/></div></template>