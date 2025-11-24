import { useState, useRef, useEffect } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '@/lib/auth';
import type { ReactNode } from 'react';
import type { Route } from './+types/chat';
import { sendChatMessage, type Message, getAllConversations, getConversationBySession, type Conversation } from '~/lib/api';
import { MarkdownMessage } from '~/components/MarkdownMessage';
import { ToolOutput } from '~/components/ToolOutput';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'AI Chat - EasyRAG' },
    { name: 'description', content: 'Chat with AI assistant' },
  ];
}

export default function Chat() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [allConversations, setAllConversations] = useState<Conversation[]>([]);
  const [isLoadingConversations, setIsLoadingConversations] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isProcessingRef = useRef(false); // 防止重复处理
  const currentAIMessageRef = useRef<string>(''); // 跟踪当前 AI 消息的内容

  // 获取所有对话记录
  const loadAllConversations = async () => {
    setIsLoadingConversations(true);
    try {
      const response = await getAllConversations();
      if (response.success) {
        setAllConversations(response.conversations);
      }
    } catch (error) {
      console.error('Failed to load conversations:', error);
    } finally {
      setIsLoadingConversations(false);
    }
  };

  // 加载指定会话的对话记录
  const loadSessionConversations = async (sid: string) => {
    try {
      const response = await getConversationBySession(sid);
      if (response.success) {
        const msgs: Message[] = [];
        response.conversations.forEach((conv) => {
          msgs.push({
            type: 'user',
            content: conv.user_message,
            timestamp: conv.timestamp ? new Date(conv.timestamp).getTime() : Date.now(),
          });
          msgs.push({
            type: 'ai',
            content: conv.ai_message,
            timestamp: conv.timestamp ? new Date(conv.timestamp).getTime() : Date.now(),
            toolCalls: [], // 历史消息不包含工具调用信息
          });
        });
        setMessages(msgs);
        setSessionId(sid);
      }
    } catch (error) {
      console.error('Failed to load session conversations:', error);
    }
  };

  // 组件挂载时加载对话列表
  useEffect(() => {
    loadAllConversations();
  }, []);

  // 当有新消息时刷新对话列表（但要避免频繁刷新）
  useEffect(() => {
    if (messages.length > 0 && !isLoading) {
      // 使用定时器避免频繁刷新
      const timer = setTimeout(() => {
        loadAllConversations();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [messages.length, isLoading]);

  // 自动滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 调整输入框高度
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [input]);

  const handleSend = async () => {
    if (!input.trim() || isLoading || isProcessingRef.current) return;

    isProcessingRef.current = true; // 设置处理标志

    const userMessage: Message = {
      type: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };

    const questionText = input.trim();
    setInput('');
    setIsLoading(true);
    currentAIMessageRef.current = ''; // 重置 AI 消息内容

    // 先添加用户消息，然后添加占位的 AI 消息
    setMessages((prev) => [
      ...prev,
      userMessage,
      { type: 'ai', content: '', timestamp: Date.now() },
    ]);

    try {
      await sendChatMessage(questionText, sessionId, {
        onSessionId: (id) => {
          setSessionId(id);
          console.log('Session ID:', id);
        },
        onAIChunk: (chunk) => {
          console.log('🔵 接收 AI chunk:', JSON.stringify(chunk), `| 长度: ${chunk.length}`);
          
          // 累积到 ref 中
          currentAIMessageRef.current += chunk;
          const fullContent = currentAIMessageRef.current;
          
          // 使用 ref 的值直接设置，避免累积问题
          setMessages((prev) => {
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            
            if (lastMessage && lastMessage.type === 'ai') {
              const oldLength = lastMessage.content.length;
              // 直接设置为完整内容，而不是追加
              lastMessage.content = fullContent;
              const newLength = lastMessage.content.length;
              console.log(`📊 消息更新: ${oldLength} -> ${newLength} (完整内容长度: ${fullContent.length})`);
            } else {
              console.warn('⚠️ 最后一条消息不是 AI 消息:', lastMessage);
            }
            return newMessages;
          });
        },
        onToolOutput: (output, toolName) => {
          // 记录工具输出出现时的 AI 文本位置
          const insertPosition = currentAIMessageRef.current.length;
          
          setMessages((prev) => {
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            
            if (lastMessage && lastMessage.type === 'ai') {
              if (!lastMessage.toolCalls) {
                lastMessage.toolCalls = [];
              }
              
              // 检查是否已经存在相同的工具输出(去重)
              const isDuplicate = lastMessage.toolCalls.some((call: any) => 
                call.toolOutput === output && call.toolName === toolName
              );
              
              if (!isDuplicate) {
                // 添加工具调用，记录其应该出现的位置
                lastMessage.toolCalls.push({
                  toolName: toolName || '工具',
                  toolOutput: output,
                  insertPosition: insertPosition // 记录位置
                } as any);
              }
            }
            return newMessages;
          });
        },
        onError: (error) => {
          console.error('Chat error:', error);
          setMessages((prev) => [
            ...prev,
            {
              type: 'ai',
              content: `错误: ${error.message}`,
              timestamp: Date.now(),
            },
          ]);
        },
        onComplete: () => {
          setIsLoading(false);
          isProcessingRef.current = false; // 重置处理标志
          currentAIMessageRef.current = ''; // 清空 ref
        },
      });
    } catch (error) {
      console.error('Failed to send message:', error);
      setIsLoading(false);
      isProcessingRef.current = false; // 重置处理标志
      currentAIMessageRef.current = ''; // 清空 ref
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // 开始新对话
  const startNewChat = () => {
    setMessages([]);
    setSessionId(null);
    currentAIMessageRef.current = ''; // 清空 ref
    isProcessingRef.current = false; // 重置标志
  };

  // 从对话列表中提取唯一的会话
  const getUniqueSessions = () => {
    const sessionMap = new Map<string, { sessionId: string; lastMessage: string; timestamp?: string }>();
    
    allConversations.forEach((conv) => {
      const sid = conv.session_id || 'unknown';
      if (!sessionMap.has(sid)) {
        sessionMap.set(sid, {
          sessionId: sid,
          lastMessage: conv.user_message.slice(0, 50) + (conv.user_message.length > 50 ? '...' : ''),
          timestamp: conv.timestamp,
        });
      }
    });
    
    return Array.from(sessionMap.values());
  };

  const uniqueSessions = getUniqueSessions();

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100">
      {/* Sidebar */}
      <div
        className={`${
          isSidebarOpen ? 'w-80' : 'w-0'
        } bg-gray-800 border-r border-gray-700 transition-all duration-300 overflow-hidden flex flex-col`}
      >
        <div className="p-4 border-b border-gray-700">
          <Button onClick={startNewChat} className="w-full px-4 py-3 gap-2">
            <span className="text-xl">+</span>
            新建对话
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <h3 className="text-sm font-semibold text-gray-400 mb-3 px-2">对话历史</h3>
          
          {isLoadingConversations ? (
            <div className="text-center text-gray-500 py-8">
              <div className="inline-block w-6 h-6 border-2 border-gray-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-2 text-sm">加载中...</p>
            </div>
          ) : uniqueSessions.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <p className="text-sm">暂无对话记录</p>
            </div>
          ) : (
            <div className="space-y-2">
              {uniqueSessions.map((session) => (
                <Button
                  key={session.sessionId}
                  variant="ghost"
                  onClick={() => loadSessionConversations(session.sessionId)}
                  className={`w-full justify-start text-left px-3 py-3 rounded-lg ${
                    sessionId === session.sessionId ? 'bg-gray-700' : ''
                  }`}
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium truncate">{session.lastMessage}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {session.sessionId.slice(0, 8)}...
                    </p>
                  </div>
                </Button>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-700">
          <a
            href="/upload"
            className="block w-full px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-medium transition-colors text-center"
          >
            📤 上传文档
          </a>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                title={isSidebarOpen ? '收起侧边栏' : '展开侧边栏'}
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
              <div>
                <h1 className="text-xl font-semibold">AI Assistant</h1>
                {sessionId && (
                  <p className="text-xs text-gray-400 mt-1">
                    Session: {sessionId.slice(0, 8)}...
                  </p>
                )}
              </div>
            </div>
            <Button
              onClick={loadAllConversations}
              variant="outline"
              className="px-4 py-2"
              title="刷新对话列表"
            >
              🔄 刷新
            </Button>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-8">
          <div className="max-w-4xl mx-auto">
            <Card>
              <CardContent className="space-y-6">
            {messages.length === 0 && (
              <div className="text-center text-gray-400 mt-20">
                <div className="text-6xl mb-4">💬</div>
                <h2 className="text-2xl font-semibold mb-2">开始新对话</h2>
                <p className="text-sm">输入你的问题，我会尽力帮助你</p>
              </div>
            )}

            {messages.map((message, index) => {
              // 过滤掉独立的 tool 消息（现在嵌入在 AI 消息中）
              if (message.type === 'tool') {
                return null;
              }
              
              return (
                <div
                  key={`${message.timestamp}-${index}-${message.type}`}
                  className={`flex ${
                    message.type === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-3xl rounded-2xl px-5 py-3 ${
                      message.type === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-800 text-gray-100'
                    }`}
                  >
                    {message.content ? (
                      message.type === 'user' ? (
                        <div className="whitespace-pre-wrap break-words">
                          {message.content}
                        </div>
                      ) : (
                        <>
                          {/* AI 消息：根据工具调用位置分段显示 */}
                          {(() => {
                            if (!message.toolCalls || message.toolCalls.length === 0) {
                              // 没有工具调用，直接显示全部内容
                              return <MarkdownMessage content={message.content} />;
                            }
                            
                            // 按位置排序工具调用
                            const sortedToolCalls = [...message.toolCalls].sort((a: any, b: any) => 
                              (a.insertPosition || 0) - (b.insertPosition || 0)
                            );
                            
                            // 分段显示
                            const segments: ReactNode[] = [];
                            let lastPosition = 0;
                            
                            sortedToolCalls.forEach((toolCall: any, idx: number) => {
                              const position = toolCall.insertPosition || message.content.length;
                              
                              // 添加工具调用之前的文本
                              if (position > lastPosition) {
                                const textSegment = message.content.substring(lastPosition, position);
                                if (textSegment.trim()) {
                                  segments.push(
                                    <MarkdownMessage key={`text-${idx}`} content={textSegment} />
                                  );
                                }
                              }
                              
                              // 添加工具输出
                              segments.push(
                                <ToolOutput
                                  key={`tool-${idx}`}
                                  content={toolCall.toolOutput}
                                  toolName={toolCall.toolName}
                                  isCollapsible={true}
                                />
                              );
                              
                              lastPosition = position;
                            });
                            
                            // 添加最后剩余的文本
                            if (lastPosition < message.content.length) {
                              const remainingText = message.content.substring(lastPosition);
                              if (remainingText.trim()) {
                                segments.push(
                                  <MarkdownMessage key="text-final" content={remainingText} />
                                );
                              }
                            }
                            
                            return <>{segments}</>;
                          })()}
                        </>
                      )
                    ) : (
                      <span className="inline-block w-2 h-4 bg-gray-400 animate-pulse rounded"></span>
                    )}
                  </div>
                </div>
              );
            })}

            <div ref={messagesEndRef} />
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Input */}
        <div className="bg-gray-800 border-t border-gray-700 px-6 py-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-end gap-3">
              <div className="flex-1 bg-gray-700 rounded-2xl px-0 py-0 focus-within:ring-2 focus-within:ring-blue-500">
                <Textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="输入消息... (Enter 发送, Shift+Enter 换行)"
                  disabled={isLoading}
                  rows={1}
                  className="border-0"
                />
              </div>
              <Button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="px-6 py-3 rounded-2xl"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    发送中
                  </span>
                ) : (
                  '发送'
                )}
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              AI 可能会产生不准确的信息。请核实重要信息。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
