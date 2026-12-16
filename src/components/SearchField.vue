<script setup>
defineProps({modelValue:String,placeholder:{type:String,default:'Busca algo que te inspire'}})
defineEmits(['update:modelValue'])
</script>
<template><label class="search-field"><span>⌕</span><input :value="modelValue" type="search" :placeholder="placeholder" aria-label="Buscar productos" @input="$emit('update:modelValue',$event.target.value)"><kbd>↵</kbd></label></template>
