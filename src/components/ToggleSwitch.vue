<script setup>
defineProps({modelValue:Boolean,label:String})
defineEmits(['update:modelValue'])
</script>
<template><button class="toggle" :class="{active:modelValue}" type="button" role="switch" :aria-checked="modelValue" :aria-label="label" @click="$emit('update:modelValue',!modelValue)"><span></span></button></template>
