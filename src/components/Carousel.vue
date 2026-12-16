<script setup>
import {ref,computed} from 'vue'
import ProductCard from './ProductCard.vue'
defineProps({products:{type:Array,default:()=>[]}})
defineEmits(['add'])
const rail=ref(null),active=ref(0),dots=computed(()=>Math.max(1,Math.min(4,rail.value?.children.length||1)))
function move(direction){rail.value?.scrollBy({left:direction*rail.value.clientWidth*.72,behavior:'smooth'});active.value=Math.max(0,Math.min(dots.value-1,active.value+direction))}
</script>
<template><div class="carousel-wrap"><div class="carousel-controls"><button aria-label="Productos anteriores" @click="move(-1)">←</button><button aria-label="Productos siguientes" @click="move(1)">→</button></div><div ref="rail" class="carousel-rail"><ProductCard v-for="product in products" :key="product.id" :product="product" compact @add="$emit('add',$event)"/></div><div class="carousel-dots"><button v-for="dot in dots" :key="dot" :aria-label="`Ir al grupo ${dot}`" :class="{active:active===dot-1}" @click="active=dot-1;rail.scrollTo({left:(dot-1)*rail.clientWidth,behavior:'smooth'})"></button></div></div></template>
