# EasyRAG - 智能 RAG 对话系统

基于 LangChain + DeepSeek + Milvus 的检索增强生成（RAG）对话系统，支持文档上传、知识库管理和智能问答。

## ✨ 功能特性

- 🤖 **智能对话**：基于 DeepSeek Chat 的流式对话
- 📚 **知识库管理**：支持 PDF、Word、Excel、PowerPoint、TXT、Markdown 文件上传
- 🔍 **混合检索**：结合知识库检索和互联网搜索
- 💾 **对话记忆**：自动保存对话历史，支持上下文关联
- 🎨 **现代界面**：React Router v7 + Tailwind CSS 暗色主题
- 📝 **Markdown 渲染**：完整支持 Markdown 格式化输出
- 🔧 **工具调用**：可视化展示搜索结果，支持折叠显示

## 🚀 快速开始

### 方式一：Docker Compose 部署（推荐）

适用于生产环境或快速体验。

#### 1. 克隆项目

```bash
git clone https://github.com/thehotwaterzero/easyRAG.git
cd easyRAG
```

#### 2. 配置环境变量

```bash
# 复制环境变量模板
cp .env.example backend/.env

# 编辑配置文件，填入你的 DeepSeek API Key
nano backend/.env
```

#### 3. 一键启动

```bash
# 使用部署脚本（Linux/Mac）
chmod +x deploy.sh
./deploy.sh start

# 或直接使用 docker-compose
docker compose up -d
```

#### 4. 访问应用

- 前端界面：http://localhost:3000
- 后端 API：http://localhost:8000
- API 文档：http://localhost:8000/docs

详细部署说明请参考：[DEPLOYMENT.md](./DEPLOYMENT.md)

### 方式二：本地开发

适用于开发和调试。

#### 后端启动

```bash
cd backend

# 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 配置环境变量
cp ../.env.example .env
# 编辑 .env 文件

# 启动后端
python main.py
```

#### 前端启动

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

## 📁 项目结构

```
easyRAG/
├── backend/                 # FastAPI 后端
│   ├── main.py             # 主应用入口
│   ├── manager.py          # 资源管理器
│   ├── conversations.py    # 对话存储
│   ├── knowledgebase.py    # 知识库管理
│   ├── memory.py           # 记忆管理
│   ├── parsers.py          # 文档解析器
│   ├── tools.py            # AI 工具
│   ├── prompt.py           # 提示词模板
│   ├── requirements.txt    # Python 依赖
│   ├── Dockerfile          # 后端镜像
│   └── files/              # 上传文件存储
├── frontend/               # React 前端
│   ├── app/
│   │   ├── routes/         # 页面路由
│   │   │   ├── chat.tsx    # 对话页面
│   │   │   ├── upload.tsx  # 上传页面
│   │   │   └── home.tsx    # 首页
│   │   ├── components/     # 组件
│   │   │   ├── MarkdownMessage.tsx
│   │   │   └── ToolOutput.tsx
│   │   └── lib/
│   │       └── api.ts      # API 客户端
│   ├── package.json
│   └── Dockerfile          # 前端镜像
├── docker-compose.yml      # Docker 编排配置
├── nginx.conf              # Nginx 配置
├── .env.example            # 环境变量模板
├── deploy.sh               # 部署脚本
├── DEPLOYMENT.md           # 详细部署文档
└── README.md               # 项目说明
```

## 🔧 技术栈

### 后端
- **框架**: FastAPI
- **LLM**: DeepSeek Chat
- **向量数据库**: Milvus
- **文档解析**: python-docx, pdfplumber, python-pptx, pandas
- **搜索工具**: DuckDuckGo Search

### 前端
- **框架**: React 19 + React Router v7
- **样式**: Tailwind CSS v4
- **Markdown**: react-markdown + remark-gfm
- **代码高亮**: rehype-highlight

### 部署
- **容器化**: Docker + Docker Compose
- **反向代理**: Nginx
- **编排**: etcd + MinIO + Milvus Standalone

## 📖 使用指南

### 上传文档

1. 访问上传页面
2. 拖拽或选择文件（支持 PDF、Word、Excel、PowerPoint、TXT、Markdown）
3. 系统自动解析并存入知识库

### 对话交互

1. 在对话框输入问题
2. AI 会根据知识库和互联网信息回答
3. 支持多轮对话和上下文理解
4. 工具调用结果可折叠展开查看

### API 调用

查看完整 API 文档：http://localhost:8000/docs

## 🛠️ 常用命令

```bash
# 启动服务
docker compose up -d

# 查看日志
docker compose logs -f

# 停止服务
docker compose down

# 重启服务
docker compose restart

# 更新应用
git pull
docker compose up -d --build

# 查看服务状态
docker compose ps

# 清理资源
docker system prune -a
```

## 🔐 安全建议

1. **修改默认密码**：MinIO 默认账号密码为 minioadmin/minioadmin
2. **配置 HTTPS**：生产环境请使用 SSL 证书
3. **限制端口访问**：使用防火墙限制不必要的端口
4. **定期备份**：备份 Milvus 数据和上传文件
5. **保护 API Key**：不要将 .env 文件提交到版本控制

## 📊 系统要求

### 最低配置
- CPU: 2 核
- 内存: 4GB
- 磁盘: 20GB

### 推荐配置
- CPU: 4 核
- 内存: 8GB
- 磁盘: 50GB SSD

## 🐛 故障排查

### Milvus 连接失败
```bash
# 检查 Milvus 健康状态
docker compose exec milvus curl http://localhost:9091/healthz

# 重启 Milvus
docker compose restart etcd minio milvus
```

### 后端 API 错误
```bash
# 查看后端日志
docker compose logs backend

# 检查环境变量
docker compose exec backend env | grep DEEPSEEK
```

### 前端无法访问
```bash
# 查看前端日志
docker compose logs frontend

# 检查端口占用
netstat -tulpn | grep 3000
```

更多问题请查看 [DEPLOYMENT.md](./DEPLOYMENT.md) 的故障排查部分。

## 📝 开发计划

- [ ] 支持更多 LLM 模型
- [ ] 添加用户认证系统
- [ ] 支持多租户知识库隔离
- [ ] 优化大文件上传性能
- [ ] 添加可视化数据分析
- [ ] 支持更多文件格式

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 👥 联系方式

- GitHub: [@thehotwaterzero](https://github.com/thehotwaterzero)
- 项目地址: https://github.com/thehotwaterzero/easyRAG

---

**如果这个项目对你有帮助，请给个 Star ⭐️**
