<script setup>
import {ref,computed} from 'vue'
import {useAuth} from '../stores/auth'
defineProps({cartCount:{type:Number,default:0}})
defineEmits(['open-cart','open-login'])
const menuOpen=ref(false)
const {user,logout}=useAuth()
const firstName=computed(()=>user.value?user.value.name.split(' ')[0]:'')
</script>
<template><header class="site-header"><nav class="nav-wrap container" aria-label="Navegación principal"><RouterLink class="brand" to="/" @click="menuOpen=false"><span class="brand-mark">cn</span><span>casa<span class="brand-light">nativa</span><small>OBJETOS CON INTENCIÓN</small></span></RouterLink><button class="menu-toggle icon-button" aria-label="Abrir menú" :aria-expanded="menuOpen" @click="menuOpen=!menuOpen"><span></span><span></span></button><div class="nav-links" :class="{'is-open':menuOpen}"><RouterLink to="/" @click="menuOpen=false">Inicio</RouterLink><RouterLink to="/catalogo" @click="menuOpen=false">Colección</RouterLink><RouterLink to="/nosotros" @click="menuOpen=false">Nuestra historia</RouterLink><RouterLink to="/contacto" @click="menuOpen=false">Contacto</RouterLink></div><div v-if="user" class="nav-account"><img v-if="user.picture" class="nav-avatar" :src="user.picture" alt="" referrerpolicy="no-referrer"><span class="nav-username">{{firstName}}</span><button class="nav-logout" @click="logout">Salir</button></div><button v-else class="nav-login" @click="$emit('open-login')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg><span>Ingresar</span></button><button class="bag-button" aria-label="Abrir carrito" @click="$emit('open-cart')"><span>Tu bolsa</span><span class="bag-count">{{cartCount}}</span></button></nav></header></template>
<style scoped>
.nav-account{display:flex;align-items:center;gap:10px}
.nav-avatar{width:32px;height:32px;border-radius:50%;object-fit:cover;border:1px solid var(--line)}
.nav-username{font-size:12px;font-weight:600;color:var(--espresso)}
.nav-logout{border:0;background:none;font-size:10px;font-weight:600;letter-spacing:.5px;text-transform:uppercase;color:var(--muted);cursor:pointer}
.nav-logout:hover{color:var(--orange)}
.nav-login{display:flex;align-items:center;gap:8px;height:42px;padding:0 16px;border:1px solid var(--line);border-radius:30px;background:transparent;font-size:12px;cursor:pointer;color:var(--espresso);transition:all var(--ease)}
.nav-login:hover{transform:translateY(-2px);box-shadow:0 8px 20px #4a2e241c}
@media(max-width:620px){.nav-login{height:38px;padding:0 11px;font-size:10px}.nav-username{display:none}}
</style>
