<script setup>
defineProps({product:{type:Object,required:true},compact:Boolean})
defineEmits(['add'])
</script>
<template><article class="product-card" :class="{compact}"><RouterLink class="product-image-wrap" :to="`/producto/${product.id}`"><img :src="product.image" :alt="product.name" loading="lazy"><span class="product-tag">{{product.tag}}</span></RouterLink><div class="product-meta"><div><span class="product-category">{{product.category}}</span><h3><RouterLink :to="`/producto/${product.id}`">{{product.name}}</RouterLink></h3></div><span class="product-price">Bs {{product.price}}</span></div><button class="product-add" :aria-label="`Añadir ${product.name} a la bolsa`" @click="$emit('add',product)">Añadir a la bolsa <span>↗</span></button></article></template>
