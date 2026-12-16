<script setup>
import {ref,onMounted,watch} from 'vue'
import {useRoute} from 'vue-router'
import {getProduct} from '../services/api'
const route=useRoute(),product=ref(null),loading=ref(true),error=ref(''),quantity=ref(1)
const emit=defineEmits(['add-to-cart','notify'])
async function load(){loading.value=true;error.value='';try{product.value=await getProduct(route.params.id)}catch(e){error.value=e.message}finally{loading.value=false}}
function add(){for(let i=0;i<quantity.value;i++)emit('add-to-cart',product.value)}
onMounted(load);watch(()=>route.params.id,load)
</script>
<template><section class="container detail-page"><RouterLink class="text-link detail-back" to="/catalogo">← Volver a la colección</RouterLink><div v-if="loading" class="loading-state"><span class="loader"></span> Cargando pieza…</div><div v-else-if="error" class="api-error"><h2>No encontramos esta pieza</h2><p>{{error}}</p><RouterLink class="button button-primary" to="/catalogo">Volver al catálogo</RouterLink></div><div v-else-if="product" class="detail-layout"><div class="detail-image"><img :src="product.image" :alt="product.name"><span class="product-tag">{{product.tag}}</span></div><div class="detail-copy"><span class="eyebrow">{{product.category}} · HECHO CON INTENCIÓN</span><h1>{{product.name}}<span>.</span></h1><strong class="detail-price">Bs {{product.price}}</strong><p>{{product.description}}</p><div class="detail-rule"></div><div class="detail-note"><span>✳</span><p>Hecho en pequeños lotes por talleres independientes en Bolivia.</p></div><div class="detail-purchase"><div class="quantity-control"><button aria-label="Reducir cantidad" :disabled="quantity<=1" @click="quantity--">−</button><span>{{quantity}}</span><button aria-label="Aumentar cantidad" @click="quantity++">+</button></div><button class="button button-primary" @click="add">Añadir a la bolsa <span>↗</span></button></div><div class="detail-perks"><span>↗ Envío a toda Bolivia</span><span>♡ Piezas únicas y cuidadas</span></div></div></div></section></template>
