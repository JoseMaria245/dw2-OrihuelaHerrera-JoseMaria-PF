<script setup>
import {ref,computed,watch,onMounted,onUnmounted} from 'vue'
import {getProducts} from '../services/api'
import ProductCard from '../components/ProductCard.vue'
import Carousel from '../components/Carousel.vue'
import ToggleSwitch from '../components/ToggleSwitch.vue'
import MarqueeBand from '../components/MarqueeBand.vue'
import {useReveal} from '../composables/useReveal'
defineEmits(['notify','add-to-cart'])
const root=ref(null)
useReveal(root)
const mindful=ref(false)
const products=ref([]),loading=ref(true),error=ref('')
const visibleCount=ref(6),loadingMore=ref(false),sentinel=ref(null)
let sentinelObserver,batchTimer
const heroImages=[
  {src:'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=90',alt:'Interior cálido con objetos de diseño artesanal'},
  {src:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=90',alt:'Sala serena con materiales naturales'},
  {src:'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=90',alt:'Decoración artesanal en tonos cálidos'},
  {src:'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=90',alt:'Hogar luminoso con diseño atemporal'}
]
const activeHero=ref(0)
let heroTimer
const featured=computed(()=>products.value.filter(p=>p.featured))
const carouselItems=computed(()=>mindful.value?[...featured.value].reverse():featured.value)
const average=computed(()=>featured.value.length?Math.round(featured.value.reduce((sum,p)=>sum+p.price,0)/featured.value.length):0)
watch(sentinel,el=>{if(el&&sentinelObserver)sentinelObserver.observe(el)})
onMounted(async()=>{
  sentinelObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting&&!loadingMore.value&&visibleCount.value<products.value.length){
        loadingMore.value=true
        batchTimer=setTimeout(()=>{visibleCount.value=Math.min(visibleCount.value+6,products.value.length);loadingMore.value=false},400)
      }
    })
  },{rootMargin:'240px'})
  heroTimer=setInterval(()=>{activeHero.value=(activeHero.value+1)%heroImages.length},3000);try{products.value=await getProducts()}catch(e){error.value=e.message}finally{loading.value=false}})
onUnmounted(()=>{clearInterval(heroTimer);clearTimeout(batchTimer);sentinelObserver?.disconnect()})
</script>
<template><div ref="root" class="home-view"><section class="hero container"><div class="hero-copy"><span class="eyebrow" data-reveal><i></i> HECHO CON INTENCIÓN · BOLIVIA</span><h1 data-reveal style="--reveal-delay:.08s">Tu hogar,<br><em>tu manera</em><span class="hero-period">.</span></h1><p data-reveal style="--reveal-delay:.16s">Objetos cotidianos que celebran lo simple. Diseñados para vivir contigo, hechos para quedarse.</p><div class="hero-actions" data-reveal style="--reveal-delay:.24s"><RouterLink class="button button-primary" to="/catalogo">Descubre la colección <span>↗</span></RouterLink><RouterLink class="text-link" to="/nosotros">Conoce nuestra historia <span>→</span></RouterLink></div><div class="hero-proof" data-reveal style="--reveal-delay:.32s"><div class="avatar-stack"><span>m</span><span>a</span><span>l</span></div><span><b>Hecho a mano</b> por talleres locales</span></div></div><div class="hero-visual" data-reveal style="--reveal-delay:.2s"><Transition name="hero-image" mode="out-in"><img :key="activeHero" :src="heroImages[activeHero].src" :alt="heroImages[activeHero].alt"></Transition><div class="hero-stamp"><span>Vivir<br>despacio</span><b>✳</b></div><div class="hero-caption"><span>{{String(activeHero+1).padStart(2,'0')}} / {{String(heroImages.length).padStart(2,'0')}}</span><span>Una casa que cuenta tu historia</span></div></div><div class="hero-side-note" data-reveal style="--reveal-delay:.5s">OBJETOS CON INTENCIÓN — 2025</div></section><section class="trust-strip"><div class="container trust-inner" data-reveal><span>Materiales honestos</span><i>✳</i><span>Producción consciente</span><i>✳</i><span>Hecho cerca de casa</span><i>✳</i><span>Envíos a toda Bolivia</span></div></section><MarqueeBand/><section class="section container home-collection"><div class="section-heading" data-reveal><div><span class="eyebrow">PIEZAS PARA QUEDARSE</span><h2>Una colección<br>con <em>alma propia.</em></h2></div><div class="section-aside"><p>Pequeños lotes, grandes historias. Cada objeto lleva consigo el oficio de quien lo hizo.</p><RouterLink class="text-link" to="/catalogo">Ver toda la colección <span>→</span></RouterLink></div></div><div v-if="loading" class="loading-state"><span class="loader"></span> Preparando algo bonito…</div><div v-else-if="error" class="api-error"><b>No pudimos conectar con la colección</b><p>{{error}}</p><code>npm run api</code></div><div v-else><div class="product-grid home-grid"><ProductCard v-for="(product,i) in products.slice(0,visibleCount)" :key="product.id" :product="product" :class="`product-position-${(i%3)+1}`" data-reveal :style="{'--reveal-delay':`${(i%6)*.08}s`}" @add="$emit('add-to-cart',$event)"/></div><div v-if="loadingMore" class="loading-state more-state"><span class="loader"></span> Cargando piezas…</div><div v-else-if="products.length&&visibleCount>=products.length" class="infinite-end"><span>✳</span> Estás al día · <RouterLink to="/catalogo">Ver todo el catálogo →</RouterLink></div><div ref="sentinel" class="sentinel" aria-hidden="true"></div></div></section><section class="story-band"><div class="container story-layout"><div class="story-image" data-reveal><img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85" alt="Espacio sereno decorado con materiales naturales" loading="lazy"><span class="image-index">ESTUDIO N.º 01 — Santa Cruz - Bolivia</span></div><div class="story-copy" data-reveal style="--reveal-delay:.15s"><span class="eyebrow">MENOS, PERO MEJOR</span><h2>Lo cotidiano<br>también merece<br><em>ser especial.</em></h2><p>Casa Nativa nació de una pregunta sencilla: ¿y si elegimos menos cosas, pero cosas que realmente importan? Creamos con calma, con nuestras manos y con mucho cariño.</p><RouterLink class="text-link" to="/nosotros">Un poco más de nosotros <span>→</span></RouterLink><div class="story-stat"><b>{{featured.length?featured.length+'+':'0'}}</b><span>piezas pensadas<br>para durar</span><i></i><b>{{average?`Bs ${average}`:'—'}}</b><span>valor medio de<br>nuestra colección</span></div></div></div></section><section class="section container curation-section"><div class="curation-top" data-reveal><div><span class="eyebrow">UN RITUAL CADA DÍA</span><h2>Pequeños momentos,<br><em>grandes sensaciones.</em></h2></div><div class="curation-control"><span>Curaduría lenta</span><ToggleSwitch v-model="mindful" label="Activar curaduría lenta"/></div></div><Carousel v-if="!loading&&!error" :products="carouselItems" @add="$emit('add-to-cart',$event)"/><div v-else-if="error" class="api-error"><p>{{error}}</p><code>npm run api</code></div></section><section class="newsletter-band"><div class="container newsletter-inner" data-reveal><div><span class="eyebrow">LA VIDA EN CASA, CON CALMA</span><h2>Una pausa en tu <em>inbox.</em></h2><p>Ideas sencillas para hacer de tu espacio un lugar más tuyo.</p></div><RouterLink class="button button-primary" to="/contacto">Hablemos de hogar <span>↗</span></RouterLink></div></section></div></template>
<style scoped>
/* Scroll reveal sutil — solo página de inicio (clase .home-view) */
.home-view [data-reveal]{opacity:0;translate:0 26px;transition:opacity .7s cubic-bezier(.22,.8,.2,1) var(--reveal-delay,0s),translate .7s cubic-bezier(.22,.8,.2,1) var(--reveal-delay,0s),transform .2s ease-out 0s}
.home-view [data-reveal].is-visible{opacity:1;translate:0 0}
.sentinel{height:1px}
.more-state{min-height:56px;justify-content:flex-start;padding-top:8px}
.infinite-end{display:flex;align-items:center;justify-content:center;gap:9px;padding-top:38px;font-size:11px;color:var(--muted)}
.infinite-end>span{color:var(--orange);font-size:15px}
.infinite-end a{font-weight:600;color:var(--espresso);border-bottom:1px solid var(--orange);padding-bottom:2px;transition:color var(--ease)}
.infinite-end a:hover{color:var(--orange)}
@media(prefers-reduced-motion:reduce){.home-view [data-reveal]{opacity:1;translate:none;transition:none}}
</style>
