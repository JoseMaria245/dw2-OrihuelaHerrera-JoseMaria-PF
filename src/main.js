import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './styles/global.css'
import './styles/tokens.css'
import './styles/scroll-driven.css'
createApp(App).use(router).mount('#app')
