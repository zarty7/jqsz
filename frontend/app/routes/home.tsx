import type { Route } from "./+types/home";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "EasyRAG - AI 助手" },
    { name: "description", content: "基于 RAG 的智能对话系统" },
  ];
}

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center">
      <div className="max-w-4xl mx-auto px-6 w-full">
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-4xl">
              <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">EasyRAG</span>
            </CardTitle>
            <CardDescription>基于检索增强生成的智能对话系统</CardDescription>
          </CardHeader>
        </Card>

        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <Card className="transition-all hover:scale-105">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <span className="text-4xl">💬</span>
                开始对话
              </CardTitle>
              <CardDescription>与 AI 助手交流，获取智能回答</CardDescription>
            </CardHeader>
            <CardContent>
              <a href="/chat">
                <Button className="w-full">前往聊天</Button>
              </a>
            </CardContent>
          </Card>

          <Card className="transition-all hover:scale-105">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <span className="text-4xl">📚</span>
                上传文档
              </CardTitle>
              <CardDescription>将文档添加到知识库，增强 AI 能力</CardDescription>
            </CardHeader>
            <CardContent>
              <a href="/upload">
                <Button className="w-full" variant="outline">前往上传</Button>
              </a>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">核心特性</CardTitle>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
