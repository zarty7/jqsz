// vite.config.ts
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
import path from "path"; // Node.js 路径模块，需确保安装 @types/node（你的devDependencies已包含）

// 环境变量类型提示（可选）
import type { UserConfig, ConfigEnv } from "vite";

export default defineConfig(({ mode }: ConfigEnv): UserConfig => {
  return {
    // 插件列表（保持原有核心插件）
    plugins: [tailwindcss(), reactRouter(), tsconfigPaths()],

    // 开发服务器配置（保留原有代理，补充端口/自动打开）
    server: {
      port: 5173, // 自定义前端端口（默认5173，可修改）
      open: true, // 启动项目后自动打开浏览器
      proxy: {
        // 处理 Chrome DevTools 特殊请求，避免路由错误
        "/.well-known/appspecific/com.chrome.devtools.json": {
          target: "http://localhost:5173",
          bypass: () => "{}",
        },
        // 后端 API 代理（解决跨域）
        "/api": {
          target: "http://localhost:8000",
          changeOrigin: true, // 开启跨域代理
          secure: false, // 非HTTPS环境设为false
          // 可选：重写路径（若后端接口无/api前缀，可添加）
          // rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },

    // 路径别名配置（与shadcn/ui的@/components别名匹配，指向 app 目录）
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./app"),
        "@/pages": path.resolve(__dirname, "./app/routes"),
        "@/components": path.resolve(__dirname, "./app/components"),
        "@/lib": path.resolve(__dirname, "./app/lib"),
      },
    },

    // 构建优化（生产环境打包配置）
    build: {
      outDir: "build", // 输出目录（与package.json的start脚本匹配：./build/server/index.js）
      sourcemap: mode === "development", // 开发环境生成sourcemap，生产环境不生成
      chunkSizeWarningLimit: 1000, // 增大chunk体积警告阈值（默认500kb）
      rollupOptions: {
        // 可选：拆分公共依赖（如React、React Router）
        output: {
          manualChunks: {
            vendor: ["react", "react-dom", "react-router"],
          },
        },
      },
    },

    // 环境变量配置（可选，读取.env文件）
    envDir: path.resolve(__dirname, "./env"), // 环境变量文件目录
    envPrefix: "VITE_", // 仅识别以VITE_开头的环境变量（前端可访问）
  };
});