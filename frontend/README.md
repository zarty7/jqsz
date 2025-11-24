# EasyRAG 前端说明

一个基于 React Router 文件路由 + Vite + TypeScript 的现代前端，已按领域特性进行轻量结构优化，便于扩展 RAG 能力与特性模块。

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/remix-run/react-router-templates/tree/main/default)

## Features

- 🚀 Server-side rendering
- ⚡️ Hot Module Replacement (HMR)
- 📦 Asset bundling and optimization
- 🔄 Data loading and mutations
- 🔒 TypeScript by default
- 🎉 TailwindCSS for styling
- 📖 [React Router docs](https://reactrouter.com/)

## 项目结构与约定

```
app/
  root.tsx                 # 根布局与错误边界（React Router 文件路由约定）
  routes/                  # 页面级路由文件（file-based routing）
    home.tsx
    chat.tsx
    upload.tsx
  features/                # 领域模块（Feature-first 组织）
    chat/
      components/
        MarkdownMessage.tsx
        ToolOutput.tsx
  components/              # 可复用的跨模块 UI（保留原路径的兼容导出）
    MarkdownMessage.tsx    # 转发到 features/chat/components/MarkdownMessage
    ToolOutput.tsx         # 转发到 features/chat/components/ToolOutput
  services/                # 业务服务层入口（API、SDK 等）
    api.ts                 # 统一导出，兼容转发到 lib/api
  lib/                     # 现有通用库（逐步迁移到 services）
    api.ts
  welcome/                 # 欢迎页素材
react-router.config.ts     # React Router Dev 插件配置
vite.config.ts             # Vite 配置
```

约定与说明：
- 使用 `~` 路径别名指向 `app/`，例如 `import { sendChatMessage } from '~/services/api'`。
- 页面级路由保持在 `app/routes`；领域相关的组件、hook、逻辑放入 `app/features/<feature>`。
- `app/components` 只存放跨领域复用的通用 UI；为避免大改动，保留旧导入路径并在内部做转发导出。
- 服务层统一从 `app/services` 暴露，逐步替换对 `app/lib` 的直接引用。

## Getting Started

### Installation

Install the dependencies:

```bash
npm install
```

### Development

Start the development server with HMR:

```bash
npm run dev
```

Your application will be available at `http://localhost:5173`.

## Building for Production

Create a production build:

```bash
npm run build
```

## Deployment

### Docker Deployment

To build and run using Docker:

```bash
docker build -t my-app .

# Run the container
docker run -p 3000:3000 my-app
```

The containerized application can be deployed to any platform that supports Docker, including:

- AWS ECS
- Google Cloud Run
- Azure Container Apps
- Digital Ocean App Platform
- Fly.io
- Railway

### DIY Deployment

If you're familiar with deploying Node applications, the built-in app server is production-ready.

Make sure to deploy the output of `npm run build`

```
├── package.json
├── package-lock.json (or pnpm-lock.yaml, or bun.lockb)
├── build/
│   ├── client/    # Static assets
│   └── server/    # Server-side code
```

## Styling

This template comes with [Tailwind CSS](https://tailwindcss.com/) already configured for a simple default starting experience. You can use whatever CSS framework you prefer.

---

Built with ❤️ using React Router.
