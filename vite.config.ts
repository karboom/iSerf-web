import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import VueRouter from 'unplugin-vue-router/vite'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import {VueRouterAutoImports} from "unplugin-vue-router";


// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    VueRouter({
      routesFolder: 'src/pages',
      dts: './types/generate/typed-router.d.ts'
    }),
    AutoImport({
      imports: [
        'vue',
        VueRouterAutoImports,
        {
           // add any other imports you were relying on
           'vue-router/auto': ['useLink']
        },
      ],
      resolvers: [ElementPlusResolver()],
      dts: './types/generate/auto-imports.d.ts'
    }),
    Components({

      resolvers: [ElementPlusResolver()],
      dts: './types/generate/components.d.ts'
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
})
