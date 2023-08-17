import './base.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router/auto'
import App from './App.vue'
import ElementPlus from 'element-plus'


const app = createApp(App)

const router = createRouter({
    history: createWebHistory(import.meta.env.VITE_BASE_URL),

})


app.use(createPinia())
app.use(router)
app.use(ElementPlus, {})
app.mount('#app')
