<script setup>
defineProps({categories:Array,modelValue:String})
defineEmits(['update:modelValue'])
</script>
<template><div class="filter-chips" aria-label="Filtrar por categoría"><button v-for="category in categories" :key="category" class="filter-chip" :class="{selected:modelValue===category}" @click="$emit('update:modelValue',category)"><span v-if="modelValue===category">✓</span>{{category}}</button></div></template>
