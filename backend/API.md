# EasyRAG API 文档

## 基础信息

- **Base URL**: `http://localhost:8000`
- **API 版本**: 1.0.0
- **交互式文档**: `http://localhost:8000/docs` (Swagger UI)
- **替代文档**: `http://localhost:8000/redoc` (ReDoc)

## CORS 配置

API 已配置 CORS 支持，允许以下来源访问：
- `http://localhost:5173` (Vite 默认端口)
- `http://localhost:3000` (React/Next.js 常用端口)

所有 HTTP 方法和请求头均被允许。

---

## API 端点

### 1. 健康检查

**端点**: `GET /api/health`

**描述**: 检查 API 服务是否正常运行

**请求示例**:
```bash
curl -X GET "http://localhost:8000/api/health"
```

**响应示例**:
```json
{
  "status": "ok"
}
```

---

### 2. 聊天接口（流式）

**端点**: `POST /api/chat`

**描述**: 与 AI 助手进行对话。**返回 NDJSON 流式响应**（逐行 JSON 对象）。可以继续现有会话或创建新会话。

**请求体**:
```json
{
  "question": "你好，请介绍一下自己",
  "session_id": "uuid-string"  // 可选，不提供则创建新会话
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| question | string | 是 | 用户的问题 |
| session_id | string | 否 | 会话ID，不提供则创建新会话 |

**响应格式**: `application/x-ndjson` (每行一个 JSON 对象)

**NDJSON 流对象格式**:

每一行为一个 JSON 对象，可能的类型：

1. **会话信息**（仅在不提供 session_id 时的第一行）:
```json
{"type": "session", "content": "db5d7b7c-6bf4-4f43-97b2-5c36f5cab5da"}
```

2. **AI 输出**（流式返回的 AI 回答片段）:
```json
{"type": "ai", "content": "你好"}
{"type": "ai", "content": "！"}
{"type": "ai", "content": "我是"}
```

3. **工具输出**（当 AI 调用工具时）:
```json
{"type": "tool", "content": "搜索结果: ..."}
```

**请求示例**:

继续现有会话（使用 `-N` 启用流式输出）：
```bash
curl -N -X POST "http://localhost:8000/api/chat" \
  -H "Content-Type: application/json" \
  -d '{
    "question": "什么是人工智能？",
    "session_id": "db5d7b7c-6bf4-4f43-97b2-5c36f5cab5da"
  }'
```

创建新会话：
```bash
curl -N -X POST "http://localhost:8000/api/chat" \
  -H "Content-Type: application/json" \
  -d '{
    "question": "你好"
  }'
```

**响应示例**（NDJSON 流，每行一个 JSON）:
```
{"type": "session", "content": "b3416949-74b8-43db-bb3e-734549c908c1"}
{"type": "ai", "content": "你好"}
{"type": "ai", "content": "！"}
{"type": "ai", "content": "我是"}
{"type": "ai", "content": " AI "}
{"type": "ai", "content": "助手"}
{"type": "ai", "content": "，"}
{"type": "ai", "content": "很高兴"}
{"type": "ai", "content": "为您"}
{"type": "ai", "content": "服务"}
{"type": "ai", "content": "。"}
```

**JavaScript 客户端示例**:
```javascript
async function streamChat(question, sessionId = null) {
  const response = await fetch('http://localhost:8000/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, session_id: sessionId })
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop(); // 保留不完整的行
    
    for (const line of lines) {
      if (line.trim()) {
        const obj = JSON.parse(line);
        if (obj.type === 'session') {
          console.log('Session ID:', obj.content);
        } else if (obj.type === 'ai') {
          process.stdout.write(obj.content); // 逐字打印
        } else if (obj.type === 'tool') {
          console.log('\n[Tool]:', obj.content);
        }
      }
    }
  }
}

// 使用示例
streamChat('你好，介绍一下自己');
```

**Python 客户端示例**:
```python
import requests
import json

def stream_chat(question, session_id=None):
    url = "http://localhost:8000/api/chat"
    payload = {"question": question}
    if session_id:
        payload["session_id"] = session_id
    
    with requests.post(url, json=payload, stream=True) as response:
        for line in response.iter_lines():
            if line:
                obj = json.loads(line.decode('utf-8'))
                if obj['type'] == 'session':
                    print(f"Session ID: {obj['content']}")
                elif obj['type'] == 'ai':
                    print(obj['content'], end='', flush=True)
                elif obj['type'] == 'tool':
                    print(f"\n[Tool]: {obj['content']}")

# 使用示例
stream_chat("你好，介绍一下自己")
```

---

### 3. 创建新会话

**端点**: `POST /api/session/new`

**描述**: 明确创建一个新的对话会话

**请求体**:
```json
{
  "question": "你好，我是新用户"
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| question | string | 是 | 会话的第一个问题 |

**请求示例**:
```bash
curl -X POST "http://localhost:8000/api/session/new" \
  -H "Content-Type: application/json" \
  -d '{
    "question": "你好，请介绍一下你的功能"
  }'
```

**响应示例**:
```json
{
  "session_id": "b3416949-74b8-43db-bb3e-734549c908c1",
  "answer": "你好！我是一个基于 RAG（检索增强生成）技术的 AI 助手。我可以：\n1. 回答各类问题\n2. 搜索互联网信息\n3. 查询知识库内容\n4. 记住对话上下文"
}
```

---

### 4. 上传文件到知识库

**端点**: `POST /api/knowledge/upload`

**描述**: 上传文档文件，系统会自动解析并将内容存储到知识库中

**文件大小限制**: 最大 20MB

**请求类型**: `multipart/form-data`

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| file | file | 是 | 要上传的文件 |

**支持的文件类型**:
- PDF (`.pdf`)
- Word 文档 (`.docx`)
- Excel 表格 (`.xlsx`)
- PowerPoint 演示文稿 (`.pptx`)
- 纯文本文件 (`.txt`)
- Markdown 文件 (`.md`)

**文件存储位置**:
- PDF 文件: `./files/pdf/{timestamp}_{filename}.pdf`
- Word 文档: `./files/docx/{timestamp}_{filename}.docx`
- Excel 文件: `./files/xlsx/{timestamp}_{filename}.xlsx`
- PowerPoint 文件: `./files/pptx/{timestamp}_{filename}.pptx`
- 文本文件: `./files/txt/{timestamp}_{filename}.txt`
- Markdown 文件: `./files/md/{timestamp}_{filename}.md`

**请求示例**:

使用 curl：
```bash
curl -X POST "http://localhost:8000/api/knowledge/upload" \
  -F "file=@/path/to/document.pdf"
```

使用 Python requests：
```python
import requests

url = "http://localhost:8000/api/knowledge/upload"
files = {"file": open("document.pdf", "rb")}
response = requests.post(url, files=files)
print(response.json())
```

使用 JavaScript (FormData)：
```javascript
const formData = new FormData();
formData.append('file', fileInput.files[0]);

fetch('http://localhost:8000/api/knowledge/upload', {
  method: 'POST',
  body: formData
})
.then(response => response.json())
.then(data => console.log(data));
```

**响应示例**:

成功：
```json
{
  "success": true,
  "message": "成功插入 15 条知识",
  "ids": [
    "462014062345986300",
    "462014062345986301",
    "462014062345986302",
    ...
  ],
  "file_path": "./files/pdf/1731744000000_document.pdf",
  "file_size_mb": 2.45
}
```

失败（不支持的文件类型）：
```json
{
  "detail": "不支持的文件类型: exe. 支持的类型: pdf, docx, xlsx, pptx, txt, md"
}
```

失败（文件过大）：
```json
{
  "detail": "文件过大: 25.67MB. 最大允许 20MB"
}
```

---

### 5. 获取所有对话记录

**端点**: `GET /api/conversations/all`

**描述**: 获取系统中所有的对话记录（用于测试和管理）

**请求示例**:
```bash
curl -X GET "http://localhost:8000/api/conversations/all"
```

**响应示例**:
```json
{
  "success": true,
  "conversations": [
    {
      "session_id": "b3416949-74b8-43db-bb3e-734549c908c1",
      "user_message": "你好",
      "ai_message": "你好！我是 AI 助手，很高兴为您服务。",
      "timestamp": "2025-11-17T10:30:00"
    },
    {
      "session_id": "b3416949-74b8-43db-bb3e-734549c908c1",
      "user_message": "什么是机器学习？",
      "ai_message": "机器学习是人工智能的一个分支...",
      "timestamp": "2025-11-17T10:31:00"
    }
  ]
}
```

---

### 6. 根据会话ID获取对话记录

**端点**: `POST /api/conversations/get`

**描述**: 根据指定的 session_id 获取该会话的所有对话记录

**请求体**:
```json
{
  "session_id": "b3416949-74b8-43db-bb3e-734549c908c1"
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| session_id | string | 是 | 会话的唯一标识符 |

**请求示例**:
```bash
curl -X POST "http://localhost:8000/api/conversations/get" \
  -H "Content-Type: application/json" \
  -d '{"session_id": "b3416949-74b8-43db-bb3e-734549c908c1"}'
```

**响应示例**:
```json
{
  "success": true,
  "session_id": "b3416949-74b8-43db-bb3e-734549c908c1",
  "conversations": [
    {
      "user_message": "你好",
      "ai_message": "你好！我是 AI 助手，很高兴为您服务。",
      "timestamp": "2025-11-17T10:30:00"
    },
    {
      "user_message": "什么是机器学习？",
      "ai_message": "机器学习是人工智能的一个分支...",
      "timestamp": "2025-11-17T10:31:00"
    }
  ]
}
```

---

## 错误响应

所有 API 在发生错误时会返回标准的错误响应：

**格式**:
```json
{
  "detail": "错误描述信息"
}
```

**常见错误码**:
| 状态码 | 说明 |
|--------|------|
| 400 | 请求参数错误、不支持的文件类型或文件过大（超过 20MB） |
| 500 | 服务器内部错误 |

---

## 使用流程示例

### 场景 1: 新用户对话

```bash
# 1. 创建新会话
curl -X POST "http://localhost:8000/api/session/new" \
  -H "Content-Type: application/json" \
  -d '{"question": "你好"}' \
  > response.json

# 2. 提取 session_id
SESSION_ID=$(jq -r '.session_id' response.json)

# 3. 继续对话
curl -X POST "http://localhost:8000/api/chat" \
  -H "Content-Type: application/json" \
  -d "{\"question\": \"什么是机器学习？\", \"session_id\": \"$SESSION_ID\"}"
```

### 场景 2: 构建知识库

```bash
# 1. 上传 PDF 文档
curl -X POST "http://localhost:8000/api/knowledge/upload" \
  -F "file=@./reports/annual_report.pdf"

# 2. 上传 Word 文档
curl -X POST "http://localhost:8000/api/knowledge/upload" \
  -F "file=@./docs/user_manual.docx"

# 3. 上传 Excel 数据
curl -X POST "http://localhost:8000/api/knowledge/upload" \
  -F "file=@./data/sales_data.xlsx"

# 4. 上传 PowerPoint 演示文稿
curl -X POST "http://localhost:8000/api/knowledge/upload" \
  -F "file=@./presentations/product_intro.pptx"

# 5. 上传文本文件
curl -X POST "http://localhost:8000/api/knowledge/upload" \
  -F "file=@./notes/meeting_notes.txt"

# 6. 基于知识库进行问答
curl -X POST "http://localhost:8000/api/chat" \
  -H "Content-Type: application/json" \
  -d '{"question": "根据年度报告,去年的营收是多少？"}'
```

### 场景 3: 查询对话历史

```bash
# 1. 获取所有对话记录
curl -X GET "http://localhost:8000/api/conversations/all"

# 2. 获取特定会话的对话记录
curl -X POST "http://localhost:8000/api/conversations/get" \
  -H "Content-Type: application/json" \
  -d '{"session_id": "b3416949-74b8-43db-bb3e-734549c908c1"}'
```

---

## 技术特性

### 对话记忆
- **最近对话记忆**: 自动保存最近 30 轮对话
- **相关对话检索**: 基于语义相似度检索最相关的 10 轮历史对话
- **会话隔离**: 每个 session_id 的对话互不干扰

### 知识库
- **向量检索**: 使用向量数据库 (Milvus) 进行语义搜索
- **文档分块**: 智能分割长文档，保持语义完整性
  - Word/PDF/TXT/MD: 每块 300 字符，重叠 100 字符
  - Excel: 每块 50 行数据，保留表头
  - PowerPoint: 按幻灯片分块，保留结构
- **多格式支持**: PDF、Word、Excel、PowerPoint、TXT、Markdown 自动解析

### Agent 能力
- **互联网搜索**: 实时搜索最新信息 (DuckDuckGo)
- **知识库查询**: 从上传的文档中检索相关信息
- **工具调用**: 智能选择合适的工具回答问题

---

## 启动服务

```bash
# 安装依赖
pip install fastapi uvicorn python-multipart

# 启动服务
python main.py

# 或使用 uvicorn 直接启动
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

访问交互式文档：`http://localhost:8000/docs`

---

## 环境配置

需要在 `.env` 文件中配置以下环境变量：

```env
# DeepSeek API 配置
DEEPSEEK_API_KEY=your_api_key
DEEPSEEK_API_BASE_URL=https://api.deepseek.com

# Milvus 数据库配置
MILVUS_HOST=localhost
MILVUS_PORT=19530
MILVUS_DB_NAME=rag_db
```

---

## 性能建议

1. **批量上传**: 如需上传多个文件，建议顺序上传而不是并发
2. **文件大小**: 单个文件不超过 20MB（硬性限制）
3. **会话管理**: 定期清理不活跃的会话以节省内存
4. **知识库优化**: 定期重建向量索引以提升检索速度
