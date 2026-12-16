<script setup>
defineProps({message:String,type:{type:String,default:'success'}})
</script>
<template><Transition name="toast"><div class="toast-note" :class="`toast-${type}`" role="status" aria-live="polite"><span>{{type==='error'?'!':type==='info'?'i':'✓'}}</span><p>{{message}}</p></div></Transition></template>
