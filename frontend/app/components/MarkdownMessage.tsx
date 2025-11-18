import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';

interface MarkdownMessageProps {
  content: string;
  className?: string;
}

export function MarkdownMessage({ content, className = '' }: MarkdownMessageProps) {
  return (
    <div className={`markdown-content ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          // 自定义代码块样式
          code({ node, inline, className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || '');
            return !inline && match ? (
              <div className="relative">
                <div className="absolute right-2 top-2 text-xs text-gray-400 bg-gray-700 px-2 py-1 rounded">
                  {match[1]}
                </div>
                <pre className={`${className} bg-gray-800 rounded-lg p-4 overflow-x-auto my-2`}>
                  <code className={className} {...props}>
                    {children}
                  </code>
                </pre>
              </div>
            ) : (
              <code className="bg-gray-700 px-1.5 py-0.5 rounded text-sm" {...props}>
                {children}
              </code>
            );
          },
          // 自定义链接样式
          a({ children, href, ...props }: any) {
            return (
              <a
                href={href}
                className="text-blue-400 hover:text-blue-300 underline"
                target="_blank"
                rel="noopener noreferrer"
                {...props}
              >
                {children}
              </a>
            );
          },
          // 自定义表格样式
          table({ children, ...props }: any) {
            return (
              <div className="overflow-x-auto my-4">
                <table className="min-w-full border-collapse border border-gray-600" {...props}>
                  {children}
                </table>
              </div>
            );
          },
          th({ children, ...props }: any) {
            return (
              <th className="border border-gray-600 px-4 py-2 bg-gray-700 font-semibold" {...props}>
                {children}
              </th>
            );
          },
          td({ children, ...props }: any) {
            return (
              <td className="border border-gray-600 px-4 py-2" {...props}>
                {children}
              </td>
            );
          },
          // 自定义列表样式
          ul({ children, ...props }: any) {
            return (
              <ul className="list-disc list-inside my-2 space-y-1" {...props}>
                {children}
              </ul>
            );
          },
          ol({ children, ...props }: any) {
            return (
              <ol className="list-decimal list-inside my-2 space-y-1" {...props}>
                {children}
              </ol>
            );
          },
          // 自定义标题样式
          h1({ children, ...props }: any) {
            return (
              <h1 className="text-2xl font-bold my-4" {...props}>
                {children}
              </h1>
            );
          },
          h2({ children, ...props }: any) {
            return (
              <h2 className="text-xl font-bold my-3" {...props}>
                {children}
              </h2>
            );
          },
          h3({ children, ...props }: any) {
            return (
              <h3 className="text-lg font-bold my-2" {...props}>
                {children}
              </h3>
            );
          },
          // 自定义引用样式
          blockquote({ children, ...props }: any) {
            return (
              <blockquote className="border-l-4 border-gray-600 pl-4 my-2 italic text-gray-300" {...props}>
                {children}
              </blockquote>
            );
          },
          // 自定义段落样式
          p({ children, ...props }: any) {
            return (
              <p className="my-2" {...props}>
                {children}
              </p>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
