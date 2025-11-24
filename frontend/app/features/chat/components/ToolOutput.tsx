import { useState } from 'react';

interface ToolOutputProps {
  content: string;
  toolName?: string;
  isCollapsible?: boolean;
}

// 工具名称映射
const TOOL_NAME_MAP: Record<string, string> = {
  'search_internet': '网络搜索',
  'search_knowledge_base': '知识库搜索',
  'unknown_tool': '工具',
};

export function ToolOutput({ content, toolName = 'unknown_tool', isCollapsible = true }: ToolOutputProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // 获取中文工具名称
  const displayName = TOOL_NAME_MAP[toolName] || toolName;
  
  // 尝试解析 JSON
  let parsedContent: any;
  let isJson = false;
  
  try {
    parsedContent = JSON.parse(content);
    isJson = true;
  } catch {
    // 如果不是 JSON，直接显示原始内容
    return (
      <div className="whitespace-pre-wrap break-words text-sm font-mono">
        {content}
      </div>
    );
  }

  // 渲染内容
  const renderContent = () => {
    // 如果是数组（搜索结果列表）
    if (Array.isArray(parsedContent)) {
      return (
        <div className="space-y-3">
        {parsedContent.map((item, index) => (
          <div key={index} className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
            {/* 如果有 title 字段 */}
            {item.title && (
              <h4 className="font-semibold text-yellow-100 mb-2 flex items-start gap-2">
                <span className="text-yellow-400 flex-shrink-0">#{index + 1}</span>
                <span className="flex-1">{item.title}</span>
              </h4>
            )}
            
            {/* 如果有 snippet 或 body 字段 */}
            {(item.snippet || item.body) && (
              <p className="text-sm text-gray-300 mb-2 leading-relaxed">
                {item.snippet || item.body}
              </p>
            )}
            
            {/* 如果有 link 或 href 字段 */}
            {(item.link || item.href) && (
              <a
                href={item.link || item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-400 hover:text-blue-300 underline flex items-center gap-1 mt-2"
              >
                <span>🔗</span>
                <span className="truncate">{item.link || item.href}</span>
              </a>
            )}
            
            {/* 显示其他字段 */}
            {Object.entries(item).map(([key, value]) => {
              // 跳过已经显示的字段
              if (['title', 'snippet', 'body', 'link', 'href'].includes(key)) {
                return null;
              }
              
              // 跳过空值
              if (value === null || value === undefined || value === '') {
                return null;
              }
              
              return (
                <div key={key} className="text-xs text-gray-400 mt-1">
                  <span className="font-semibold">{key}:</span>{' '}
                  <span>{String(value)}</span>
                </div>
              );
            })}
          </div>
        ))}
        </div>
      );
    }
    
    // 如果是对象（单个结果）
    if (typeof parsedContent === 'object' && parsedContent !== null) {
      return (
        <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
        {Object.entries(parsedContent).map(([key, value]) => (
          <div key={key} className="mb-2 last:mb-0">
            <span className="font-semibold text-yellow-300 text-sm">{key}:</span>{' '}
            <span className="text-gray-300 text-sm">
              {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
            </span>
          </div>
        ))}
        </div>
      );
    }
    
    // 其他情况（字符串、数字等）
    return (
      <div className="whitespace-pre-wrap break-words text-sm">
        {String(parsedContent)}
      </div>
    );
  };

  if (!isCollapsible) {
    return <div>{renderContent()}</div>;
  }

  return (
    <div className="my-2">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm text-yellow-300 hover:text-yellow-200 transition-colors mb-2"
      >
        <span className="transform transition-transform" style={{ display: 'inline-block', transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)' }}>
          ▶
        </span>
        <span className="font-semibold">{displayName}结果</span>
        <span className="text-xs text-gray-400">
          {isExpanded ? '点击收起' : '点击展开'}
        </span>
      </button>
      {isExpanded && (
        <div className="ml-4 border-l-2 border-yellow-700/50 pl-3">
          {renderContent()}
        </div>
      )}
    </div>
  );
}
