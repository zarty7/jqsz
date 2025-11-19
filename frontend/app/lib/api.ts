// API 客户端 - 处理与后端的通信

// 在浏览器环境中，使用相对于当前域名的 /api 路径（通过 Nginx 代理）
// 或者使用环境变量配置的完整 URL
const API_BASE_URL = typeof window !== 'undefined' 
  ? (import.meta.env.VITE_API_URL || window.location.origin.replace(':3000', ':8000'))
  : 'http://localhost:8000';

export interface ToolCallData {
  toolName: string;
  toolOutput: string;
  insertPosition?: number; // 工具调用在 AI 文本中的插入位置
}

export interface Message {
  type: 'user' | 'ai' | 'tool' | 'session';
  content: string;
  timestamp?: number;
  toolCalls?: ToolCallData[]; // AI 消息中嵌入的工具调用
}

export interface ChatStreamCallback {
  onSessionId?: (sessionId: string) => void;
  onAIChunk?: (content: string) => void;
  onToolOutput?: (content: string, toolName?: string) => void;
  onError?: (error: Error) => void;
  onComplete?: () => void;
}

/**
 * 发送聊天消息并处理流式响应
 */
export async function sendChatMessage(
  question: string,
  sessionId: string | null,
  callbacks: ChatStreamCallback
): Promise<void> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        question,
        session_id: sessionId,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body');
    }

    const decoder = new TextDecoder();
    let buffer = '';
    let chunkCount = 0; // 记录接收的 chunk 数量

    console.log('🚀 开始接收流式响应...');

    while (true) {
      const { done, value } = await reader.read();
      
      if (done) {
        console.log('✅ 流式响应接收完成，总共接收', chunkCount, '个数据块');
        callbacks.onComplete?.();
        break;
      }

      // 打印原始接收的字节数据
      const rawText = decoder.decode(value, { stream: true });
      chunkCount++;
      console.log(`📦 接收到第 ${chunkCount} 个数据块 (${value.length} 字节):`, rawText);

      buffer += rawText;
      const lines = buffer.split('\n');
      buffer = lines.pop() || ''; // 保留不完整的行

      console.log(`📝 解析得到 ${lines.length} 行数据`);

      for (const line of lines) {
        if (line.trim()) {
          try {
            const obj = JSON.parse(line);
            console.log('✨ 解析的对象:', obj);
            
            if (obj.type === 'session') {
              console.log('🆔 会话 ID:', obj.content);
              callbacks.onSessionId?.(obj.content);
            } else if (obj.type === 'ai') {
              console.log('🤖 AI 内容片段:', JSON.stringify(obj.content), `(长度: ${obj.content.length})`);
              callbacks.onAIChunk?.(obj.content);
            } else if (obj.type === 'tool') {
              console.log('🔧 工具输出:', obj.content);
              callbacks.onToolOutput?.(obj.content, obj.tool_name || '工具');
            }
          } catch (e) {
            console.error('❌ 解析 JSON 失败:', line, e);
          }
        }
      }
    }
  } catch (error) {
    callbacks.onError?.(error as Error);
  }
}

/**
 * 上传文件到知识库
 */
export async function uploadFile(file: File): Promise<{
  success: boolean;
  message: string;
  ids?: string[];
  file_path?: string;
  file_size_mb?: number;
}> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/api/knowledge/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Upload failed');
  }

  return response.json();
}

/**
 * 健康检查
 */
export async function healthCheck(): Promise<{ status: string }> {
  const response = await fetch(`${API_BASE_URL}/api/health`);
  return response.json();
}

/**
 * 对话记录接口
 */
export interface Conversation {
  user_message: string;
  ai_message: string;
  timestamp?: string;
  session_id?: string;
}

export interface ConversationsResponse {
  success: boolean;
  conversations: Conversation[];
  session_id?: string;
}

/**
 * 获取所有对话记录
 */
export async function getAllConversations(): Promise<ConversationsResponse> {
  const response = await fetch(`${API_BASE_URL}/api/conversations/all`);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
}

/**
 * 根据 session_id 获取对话记录
 */
export async function getConversationBySession(sessionId: string): Promise<ConversationsResponse> {
  const response = await fetch(`${API_BASE_URL}/api/conversations/get`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      session_id: sessionId,
    }),
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
}
