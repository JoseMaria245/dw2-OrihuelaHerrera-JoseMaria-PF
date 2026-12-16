<script setup>
import {ref} from 'vue'
const tabs=[{name:'Materiales',copy:'Arcillas locales, maderas recuperadas y fibras naturales certificadas. Elegimos cada material por su origen, textura y manera de envejecer con belleza.'},{name:'Proceso',copy:'Trabajamos en pequeños talleres con artesanas y artesanos independientes. Cada objeto pasa por manos expertas y conserva las huellas de su creación.'},{name:'Cuidado',copy:'Creemos en los objetos que se quedan. Cuidamos cada pieza con acabados nobles y te contamos cómo mantenerla para que te acompañe durante mucho tiempo.'}]
const active=ref(0)
</script>
<template><div class="tabs"><div class="tab-list" role="tablist"><button v-for="(tab,i) in tabs" :key="tab.name" role="tab" :aria-selected="active===i" :class="{active:active===i}" @click="active=i">{{tab.name}}</button><span class="tab-indicator" :style="{transform:`translateX(${active*100}%)`}"></span></div><Transition name="fade" mode="out-in"><p :key="active" class="tab-copy">{{tabs[active].copy}}</p></Transition></div></template>
