import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import CatalogoView from '../views/CatalogoView.vue'
import NosotrosView from '../views/NosotrosView.vue'
import ContactoView from '../views/ContactoView.vue'
import ProductDetailView from '../views/ProductDetailView.vue'
export default createRouter({ history:import.meta.env.BASE_URL === '/' ? createWebHistory() : createWebHashHistory(import.meta.env.BASE_URL), scrollBehavior:()=>({top:0,behavior:'smooth'}), routes:[{path:'/',component:HomeView,meta:{title:'Casa Nativa — diseño para vivir'}},{path:'/catalogo',component:CatalogoView,meta:{title:'Catálogo — Casa Nativa'}},{path:'/producto/:id',component:ProductDetailView,meta:{title:'Detalle — Casa Nativa'}},{path:'/nosotros',component:NosotrosView,meta:{title:'Nuestra historia — Casa Nativa'}},{path:'/contacto',component:ContactoView,meta:{title:'Contacto — Casa Nativa'}}] })
