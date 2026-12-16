<script setup>
const items=[
  {text:'Hecho a mano',verse:true},
  {text:'Talleres locales'},
  {text:'Materiales honestos'},
  {text:'Vivir despacio',verse:true},
  {text:'Envíos a toda Bolivia'},
  {text:'Santa Cruz - Bolivia'},
  {text:'Producción consciente'},
  {text:'Piezas para quedarse',verse:true}
]
</script>
<template>
<div class="marquee-band" aria-hidden="true">
  <div class="marquee-track">
    <div class="marquee-group" v-for="n in 2" :key="n">
      <template v-for="(item,i) in items" :key="i">
        <span :class="{verse:item.verse}">{{item.text}}</span><i>✳</i>
      </template>
    </div>
  </div>
</div>
</template>
<style scoped>
.marquee-band{background:var(--espresso);color:var(--sand);overflow:hidden;padding:19px 0}
.marquee-track{display:flex;width:max-content;animation:marquee 32s linear infinite}
.marquee-band:hover .marquee-track{animation-play-state:paused}
.marquee-group{display:flex;align-items:center;gap:34px;padding-right:34px;white-space:nowrap}
.marquee-group span{font-size:10px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase}
.marquee-group span.verse{font:italic 500 17px var(--serif);letter-spacing:0;text-transform:none;color:#e7a078}
.marquee-group i{color:var(--orange);font-style:normal;font-size:12px}
@keyframes marquee{to{transform:translateX(-50%)}}
@media(prefers-reduced-motion:reduce){.marquee-track{animation:none}}
</style>