import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter(), tsconfigPaths()],
  server: {
    // 配置代理以静默处理 Chrome DevTools 请求
    proxy: {
      '/.well-known/appspecific/com.chrome.devtools.json': {
        target: 'http://localhost:5173',
        bypass: () => {
          // 返回一个空的 JSON 响应,避免路由错误
          return '{}';
        },
      },
      // 将 /api 请求代理到后端服务器
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
