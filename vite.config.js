// import { defineConfig } from 'vite'
// import vue from '@vitejs/plugin-vue'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [vue()],
// })
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";
import { ElementPlusResolver } from "unplugin-vue-components/resolvers";
import { resolve } from "path";

export default defineConfig({
  plugins: [
    vue(),
    // 自动导入 Vue 相关 API
    AutoImport({
      imports: ["vue"], // 自动导入 Vue 的 ref、computed 等
      resolvers: [ElementPlusResolver()], // 自动导入 Element Plus 组件
    }),
    // 自动导入 Vue 组件
    Components({
      resolvers: [ElementPlusResolver()], // 自动导入 Element Plus 组件
    }),
  ],
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"), // 设置 @ 作为 src 的别名
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "http://159.75.169.224:1235", // 代理到后端服务器地址
        changeOrigin: true, // 是否改变请求头中的 origin 字段
      },
    },
  },
});
