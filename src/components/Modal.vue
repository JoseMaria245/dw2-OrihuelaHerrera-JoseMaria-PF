<script setup>
defineProps({open:Boolean,title:String,text:String,confirmLabel:{type:String,default:'Confirmar'}})
defineEmits(['cancel','confirm'])
</script>
<template><Teleport to="body"><Transition name="fade"><div v-if="open" class="modal-backdrop" @click.self="$emit('cancel')"><section class="modal-card" role="dialog" aria-modal="true" :aria-label="title"><span class="eyebrow">UN MOMENTO</span><h2>{{title}}</h2><p>{{text}}</p><div class="modal-actions"><button class="button button-quiet" @click="$emit('cancel')">Cancelar</button><button class="button button-primary" @click="$emit('confirm')">{{confirmLabel}} <span>↗</span></button></div></section></div></Transition></Teleport></template>
