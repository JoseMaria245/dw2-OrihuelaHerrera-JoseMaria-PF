<script setup>
import {ref,computed,onMounted,onUnmounted,watch,nextTick} from 'vue'
import {getProducts,getProductsPage} from '../services/api'
import ProductCard from '../components/ProductCard.vue'
import FilterChips from '../components/FilterChips.vue'
import SearchField from '../components/SearchField.vue'
defineEmits(['notify','add-to-cart'])
const products=ref([]),loading=ref(false),error=ref(''),query=ref(''),selected=ref('Todo')
const categories=ref(['Todo']),hasMore=ref(true),sentinel=ref(null),page=ref(1)
const filteredProducts=computed(()=>products.value)
const endOfCatalog=computed(()=>!loading.value&&!hasMore.value&&!error.value)
let observer,debounce,revision=0,disposed=false,resetPending=false,filterPending=false
async function loadMore(){
  if(loading.value||!hasMore.value||disposed||filterPending)return
  loading.value=true
  error.value=''
  const current=revision
  try{
    const result=await getProductsPage({page:page.value,query:query.value,category:selected.value})
    if(current!==revision||disposed)return
    // Conserva las tarjetas existentes y deduplica por identificador.
    const ids=new Set(products.value.map(p=>String(p.id)))
    products.value.push(...result.products.filter(p=>{
      if(ids.has(String(p.id)))return false
      ids.add(String(p.id));return true
    }))
    hasMore.value=result.hasMore
    page.value++
  }catch(e){if(current===revision&&!disposed)error.value=e.message}
  finally{
    loading.value=false
    if(!disposed){
      if(resetPending){resetPending=false;loadMore()}
      else{
        await nextTick()
        // Reobservar permite llenar también pantallas donde la primera página no ocupa todo el alto.
        if(observer&&sentinel.value){observer.unobserve(sentinel.value);observer.observe(sentinel.value)}
      }
    }
  }
}
function reset(){
  filterPending=false
  products.value=[];page.value=1;hasMore.value=true;error.value=''
  if(loading.value)resetPending=true
  else loadMore()
}
watch([query,selected],()=>{
  filterPending=true
  revision++
  clearTimeout(debounce)
  debounce=setTimeout(reset,300)
})
onMounted(()=>{
  observer=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)&&!error.value)loadMore()
  },{rootMargin:'0px 0px 300px 0px'})
  observer.observe(sentinel.value)
  loadMore()
  // Metadatos de categorías completos, independientes de la página y búsqueda actuales.
  getProducts().then(all=>{
    if(!disposed)categories.value=['Todo',...new Set(all.map(p=>p.category))]
  }).catch(()=>{})
})
onUnmounted(()=>{disposed=true;revision++;clearTimeout(debounce);observer?.disconnect()})
</script>
<template>
  <section class="catalog-page container">
    <div class="catalog-intro">
      <span class="eyebrow">PIEZAS PARA CADA RINCÓN</span>
      <h1>Encuentra algo<br><em>que se sienta tuyo.</em></h1>
      <p>Diseñado cerca, hecho con cuidado. Todo lo que ves tiene una historia detrás.</p>
      <div class="catalog-decoration">✳</div>
    </div>
    <div class="catalog-toolbar">
      <SearchField v-model="query"/>
      <FilterChips v-model="selected" :categories="categories"/>
      <span class="results-count">{{filteredProducts.length}} piezas cargadas</span>
    </div>
    <div class="product-grid catalog-grid" :aria-busy="loading">
      <ProductCard v-for="product in filteredProducts" :key="product.id" :product="product" class="infinite-card" @add="$emit('add-to-cart',$event)"/>
    </div>
    <div ref="sentinel" class="catalog-sentinel" aria-hidden="true"></div>
    <div v-if="loading" class="loading-state" role="status"><span class="loader"></span> Cargando más piezas…</div>
    <div v-if="error" class="api-error" role="alert">
      <p>{{error}}</p>
      <button class="button button-primary" @click="loadMore">Volver a intentar</button>
    </div>
    <div v-else-if="endOfCatalog" class="catalog-end" role="status">
      <span>✳</span>
      <h2>{{products.length?'Llegaste al final de la colección':'No encontramos esa pieza'}}</h2>
      <p>{{products.length?'Cada pieza tiene una historia. Gracias por descubrirlas.':'Prueba otra búsqueda o categoría.'}}</p>
    </div>
  </section>
</template>
<style scoped>
.catalog-sentinel{height:1px}
.catalog-end{text-align:center;padding:48px 16px;color:#4A2E24}
.catalog-end>span{color:#F05A2B;font-size:24px}
.catalog-end h2{font:500 28px var(--serif)}
.catalog-end p{font-size:12px}
.infinite-card{border-radius:24px;overflow:hidden;box-shadow:0 4px 16px #4a2e2410;animation:appear .3s ease-out}
.infinite-card :deep(.product-image-wrap){border-radius:24px}
@keyframes appear{from{opacity:0;translate:0 8px}to{opacity:1;translate:0 0}}
@media(prefers-reduced-motion:reduce){.infinite-card{animation:none}}
</style>
