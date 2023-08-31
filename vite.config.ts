import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import VueRouter from 'unplugin-vue-router/vite'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import {VueRouterAutoImports} from "unplugin-vue-router";
import Layouts from 'vite-plugin-vue-layouts'
// import imagemin from 'unplugin-imagemin/vite';
import Icons from 'unplugin-icons/vite'
import _ from 'lodash'
// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    VueRouter({
      routesFolder: 'src/pages',
      dts: './generated/types/typed-router.d.ts',
    }),
      Layouts({
        layoutsDirs: 'src/layouts',
        defaultLayout: 'default'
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
      dts: './generated/types/auto-imports.d.ts'
    }),
    Components({
      dirs: ['src/components'],
      resolvers: [ElementPlusResolver()],
      dts: './generated/types/components.d.ts'
    }),
    // imagemin(),
    Icons({
      // experimental
      autoInstall: true,
    })
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
})
