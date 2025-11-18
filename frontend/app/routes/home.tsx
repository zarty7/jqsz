import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "EasyRAG - AI 助手" },
    { name: "description", content: "基于 RAG 的智能对话系统" },
  ];
}

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <div className="mb-8">
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            EasyRAG
          </h1>
          <p className="text-xl text-gray-300">
            基于检索增强生成的智能对话系统
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <a
            href="/chat"
            className="bg-gray-800 hover:bg-gray-750 border border-gray-700 rounded-2xl p-8 transition-all hover:scale-105"
          >
            <div className="text-5xl mb-4">💬</div>
            <h2 className="text-2xl font-semibold mb-3">开始对话</h2>
            <p className="text-gray-400">
              与 AI 助手交流，获取智能回答
            </p>
          </a>

          <a
            href="/upload"
            className="bg-gray-800 hover:bg-gray-750 border border-gray-700 rounded-2xl p-8 transition-all hover:scale-105"
          >
            <div className="text-5xl mb-4">📚</div>
            <h2 className="text-2xl font-semibold mb-3">上传文档</h2>
            <p className="text-gray-400">
              将文档添加到知识库，增强 AI 能力
            </p>
          </a>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
          <h3 className="text-lg font-semibold mb-4">核心特性</h3>
          <div className="grid md:grid-cols-3 gap-6 text-sm">
            <div>
              <div className="text-2xl mb-2">🧠</div>
              <h4 className="font-medium mb-1">智能对话</h4>
              <p className="text-gray-400">基于上下文的连续对话</p>
            </div>
            <div>
              <div className="text-2xl mb-2">🔍</div>
              <h4 className="font-medium mb-1">知识检索</h4>
              <p className="text-gray-400">从知识库快速查找信息</p>
            </div>
            <div>
              <div className="text-2xl mb-2">🌐</div>
              <h4 className="font-medium mb-1">互联网搜索</h4>
              <p className="text-gray-400">实时获取最新信息</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
