from manager import deepseek_chat
from langchain.agents import create_agent
from langchain.messages import SystemMessage, HumanMessage, AIMessage, ToolMessage, AIMessageChunk
from tools import search_internet, search_knowledge_base
from prompt import system_prompt_template
from string import Template
from memory import global_memory
from conversations import insert_conversation, create_conversations
from knowledgebase import create_knowledgebase
from manager import ACCEPTABLE_FILE_TYPES
from parsers import docx_parser, pdf_parser, excel_parser, pptx_parser, standard_parser
from fastapi import FastAPI, UploadFile, File, HTTPException
import asyncio
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uuid
import os
import tempfile
from typing import Optional
import json
from memory import global_memory

app = FastAPI(title="EasyRAG API", description="RAG Agent API", version="1.0.0")

# 配置 CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # 前端开发服务器地址
    allow_credentials=True,
    allow_methods=["*"],  # 允许所有 HTTP 方法
    allow_headers=["*"],  # 允许所有请求头
)

# 初始化数据库集合
@app.on_event("startup")
async def startup_event():
    """服务启动时初始化数据库集合"""
    try:
        create_conversations()
        create_knowledgebase()
        print("数据库集合初始化完成")
    except Exception as e:
        print(f"数据库集合初始化失败: {e}")

tools = [search_internet, search_knowledge_base]

agent = create_agent(
    model=deepseek_chat,
    tools=tools
)


class QuestionRequest(BaseModel):
    question: str
    session_id: Optional[str] = None


class SessionRequest(BaseModel):
    question: str

def get_all_conversateions():
    """获取所有对话记录（测试用）"""
    return global_memory.get_all_conversations()

def get_conversation_by_session(session_id: str):
    """根据 session_id 获取对话记录（测试用）"""
    return global_memory.get_by_session_id(session_id=session_id)

def ask_agent(question: str, session_id: str):
    """流式生成问答输出。返回一个同步生成器，每次产出一个 JSON 行（bytes），格式为 NDJSON。

    每个产出的行为 JSON 对象，形如:
        {"type": "ai"|"tool", "content": "..."}\n
    在流结束后，内部会把完整对话写入内存/数据库。
    """
    related_convs = global_memory.get_related_conversations(question, session_id=session_id, top_k=10)
    recent_convs = global_memory.get_recent_conversations(session_id=session_id, top_k=30)

    system_prompt = system_prompt_template.substitute({
        "related_conversation": related_convs,
        "recent_conversation": recent_convs
    })

    aimessage = ""

    # 迭代 agent 的流式输出，逐条 yield JSON bytes
    for chunk in agent.stream(
        {
            "messages": [
                SystemMessage(system_prompt),
                HumanMessage(content=question)
            ]
        },
        stream_mode="messages"
    ):
        if isinstance(chunk[0], AIMessageChunk):
            piece = chunk[0].content
            aimessage += piece
            obj = {"type": "ai", "content": piece}
            yield (json.dumps(obj, ensure_ascii=False) + "\n").encode("utf-8")
        elif isinstance(chunk[0], ToolMessage):
            piece = chunk[0].content
            # 获取工具名称
            tool_name = getattr(chunk[0], 'name', 'unknown_tool')
            obj = {"type": "tool", "content": piece, "tool_name": tool_name}
            yield (json.dumps(obj, ensure_ascii=False) + "\n").encode("utf-8")

    # 流结束后，把完整对话插入记忆
    new_conversation = {
        "user_message": question,
        "ai_message": aimessage
    }
    global_memory.add_conversation(new_conversation, session_id=session_id)


def ask_agent_sync(question: str, session_id: str) -> str:
    """消费 ask_agent 的流并返回完整回答的同步辅助函数（供非流式调用使用）。"""
    full = ""
    for chunk_bytes in ask_agent(question, session_id):
        try:
            obj = json.loads(chunk_bytes.decode("utf-8"))
        except Exception:
            continue
        if obj.get("type") == "ai":
            full += obj.get("content", "")
    return full


def start_new_session(question: str) -> dict:
    """开启新会话"""
    new_session = str(uuid.uuid4())
    answer = ask_agent(question, new_session)
    
    return {
        "session_id": new_session,
        "answer": answer
    }


def push_file_to_kb(file_path: str, file_type: str, source: str = None) -> dict:
    """将文件推送到知识库"""
    try:
        parser = ACCEPTABLE_FILE_TYPES.get(file_type)
        if not parser:
            raise ValueError(f"不支持的文件类型: {file_type}")
        
        # 调用对应 parser 的 insert_chunks_to_kb 方法
        ids = parser.insert_chunks_to_kb(file_path, source=source)
        
        return {
            "success": True,
            "message": f"成功插入 {len(ids)} 条知识",
            "ids": ids
        }
    except Exception as e:
        return {
            "success": False,
            "message": f"插入失败: {str(e)}"
        }


# ============== API 端点 ==============

@app.post("/api/chat")
async def chat(request: QuestionRequest):
    """
    聊天接口
    - 如果提供 session_id，则继续现有会话
    - 如果不提供，则创建新会话
    """
    try:
        # 如果提供 session_id，则流式返回问答；如果不提供则创建新会话并先返回 session id
        if request.session_id:
            gen = ask_agent(request.question, request.session_id)
            return StreamingResponse(gen, media_type="application/x-ndjson")
        else:
            new_session = str(uuid.uuid4())

            async def stream_with_session():
                # 首先发送会话 id
                meta = {"type": "session", "content": new_session}
                yield (json.dumps(meta, ensure_ascii=False) + "\n").encode("utf-8")
                # 然后转发 ask_agent 的流
                for chunk in ask_agent(request.question, new_session):
                    yield chunk
                    # 强制刷新缓冲区，确保立即发送
                    await asyncio.sleep(0)

            return StreamingResponse(stream_with_session(), media_type="application/x-ndjson")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/session/new")
async def create_session(request: SessionRequest):
    """创建新会话"""
    try:
        result = start_new_session(request.question)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/knowledge/upload")
async def upload_file(file: UploadFile = File(...)):
    """
    上传文件到知识库
    支持的文件类型: pdf, docx, xlsx, pptx, txt, md
    文件将被保存到 ./files/{文件类型}/ 目录下
    文件大小限制: 最大 20MB
    """
    # 检查文件类型
    file_ext = file.filename.split('.')[-1].lower()
    if file_ext not in ACCEPTABLE_FILE_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"不支持的文件类型: {file_ext}. 支持的类型: {', '.join(ACCEPTABLE_FILE_TYPES)}"
        )
    
    # 读取文件内容并检查大小
    content = await file.read()
    file_size_mb = len(content) / (1024 * 1024)  # 转换为 MB
    
    if file_size_mb > 20:
        raise HTTPException(
            status_code=400,
            detail=f"文件过大: {file_size_mb:.2f}MB. 最大允许 20MB"
        )
    
    # 创建目标目录
    target_dir = os.path.join("./files", file_ext)
    os.makedirs(target_dir, exist_ok=True)
    
    # 生成唯一文件名（避免重复）
    import time
    timestamp = int(time.time() * 1000)
    safe_filename = f"{timestamp}_{file.filename}"
    file_path = os.path.join(target_dir, safe_filename)
    
    try:
        # 保存文件
        with open(file_path, "wb") as f:
            f.write(content)
        
        # 使用本地文件路径作为 source
        result = push_file_to_kb(file_path, file_ext, source=file_path)
        
        if result["success"]:
            result["file_path"] = file_path
            result["file_size_mb"] = round(file_size_mb, 2)
            return result
        else:
            # 如果处理失败，删除文件
            if os.path.exists(file_path):
                os.unlink(file_path)
            raise HTTPException(status_code=500, detail=result["message"])
    except HTTPException:
        # 重新抛出 HTTP 异常
        raise
    except Exception as e:
        # 确保删除文件
        if os.path.exists(file_path):
            os.unlink(file_path)
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/health")
async def health_check():
    """健康检查"""
    return {"status": "ok"}


@app.get("/api/conversations/all")
async def get_all_conversations():
    """获取所有对话记录"""
    try:
        # 从 Memory 获取分组的对话记录
        # 格式: {session_id: [{'id': '...', 'content': {...}, 'timestamp': ...}, ...]}
        grouped_conversations = get_all_conversateions()
        
        # 转换为前端期望的扁平列表格式
        conversations = []
        for session_id, convs in grouped_conversations.items():
            for conv in convs:
                conversations.append({
                    "session_id": session_id,
                    "user_message": conv['content']['user_message'],
                    "ai_message": conv['content']['ai_message'],
                    "timestamp": conv.get('timestamp')
                })
        
        return {
            "success": True,
            "conversations": conversations
        }
    except Exception as e:
        import traceback
        traceback.print_exc()  # 打印完整的错误堆栈
        raise HTTPException(status_code=500, detail=str(e))


class SessionIdRequest(BaseModel):
    session_id: str


@app.post("/api/conversations/get")
async def get_conversation_by_session_api(request: SessionIdRequest):
    """根据 session_id 获取对话记录"""
    try:
        # 获取该会话的所有对话
        # 格式: [{'id': '...', 'content': {...}, 'timestamp': ...}, ...]
        convs = get_conversation_by_session(request.session_id)
        
        # 转换为前端期望的格式
        conversations = []
        for conv in convs:
            conversations.append({
                "user_message": conv['content']['user_message'],
                "ai_message": conv['content']['ai_message'],
                "timestamp": conv.get('timestamp')
            })
        
        return {
            "success": True,
            "session_id": request.session_id,
            "conversations": conversations
        }
    except Exception as e:
        import traceback
        traceback.print_exc()  # 打印完整的错误堆栈
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)