import './assets/main.css'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import storePluging from './plugins/store.ts'
// Import Swiper styles
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import 'jsvectormap/dist/jsvectormap.css'
import 'flatpickr/dist/flatpickr.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import VueApexCharts from 'vue3-apexcharts'

const Pinia = createPinia()

Pinia.use(piniaPluginPersistedstate)

const app = createApp(App)

app.use(router)
app.use(Pinia)
app.use(storePluging, { Pinia })
app.use(VueApexCharts)

app.mount('#app')
