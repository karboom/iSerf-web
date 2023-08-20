import './base.css'

import { createApp } from 'vue'
import {acceptHMRUpdate, createPinia} from 'pinia'
import { createRouter, createWebHistory } from 'vue-router/auto'
import App from './App.vue'
import ElementPlus from 'element-plus'
import { setupLayouts } from 'virtual:generated-layouts'
import CodeBlock from 'vue3-code-block';
import _ from "lodash"

const app = createApp(App)

const router = createRouter({
    history: createWebHistory(import.meta.env.VITE_BASE_URL),
    extendRoutes: (routes)=>{
        return setupLayouts(routes)
    },
})


import 'pinia'
import {use_ddl_parse_store} from "@/stores/ddl_parse";

declare module 'pinia' {
    export interface PiniaCustomStateProperties<S> {
        api: {
            is_loading: boolean,
            error: string,
            is_empty: boolean
        }
    }
}

const pinia = createPinia()
pinia.use(({ store, options }) => {
    // console.log(store, options)
    // import.meta.hot.accept(acceptHMRUpdate(store, import.meta.hot))

    for (const action of _.keys(options.actions)) {
        const func = options.actions[action]
        if (func?.constructor?.name == 'AsyncFunction') {
            store[action] = async function () {
                this.api.is_loading = true
                try {
                    await func.call(this, arguments)
                } catch (e) {
                    this.api.error = 'error'
                } finally {
                    this.api.is_loading = false
                }
            }
        }
    }
    store.api = {is_loading: false, error: '', is_empty: true}
})


app.use(pinia)
app.use(router)
app.use(ElementPlus, {})

app.component('CodeBlock', CodeBlock)

app.mount('#app')
