import type { Route } from './+types/workbench';
import { Navigate } from 'react-router';
import { useAuth } from '@/lib/auth';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';

export function meta({}: Route.MetaArgs) {
  return [
    { title: '智能体工作台 - EasyRAG' },
    { name: 'description', content: 'Manage agents, workflows, and usage' },
  ];
}

type AgentItem = {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'error';
  lastRun?: string;
};

const mockAgents: AgentItem[] = [
  { id: 'ag_1', name: '产品问答助手', status: 'active', lastRun: '2025-11-23 09:12' },
  { id: 'ag_2', name: '售后工单助手', status: 'paused', lastRun: '2025-11-22 17:45' },
  { id: 'ag_3', name: '法规合规助理', status: 'error', lastRun: '2025-11-21 11:02' },
];

export default function Workbench() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">智能体工作台</h1>
            <p className="text-xs text-gray-400 mt-1">管理智能体、查看运行状态与使用情况</p>
          </div>
          <Button className="px-4">新建智能体</Button>
        </div>
      </header>

      <div className="px-6 py-8">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Metrics */}
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>总智能体</CardTitle>
                <CardDescription>当前工作台中的智能体数量</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{mockAgents.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>今日调用</CardTitle>
                <CardDescription>统计今日处理的请求数</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">128</div>
                <div className="mt-3"><Progress value={64} /></div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>错误率</CardTitle>
                <CardDescription>近 24 小时平均错误率</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">1.8%</div>
              </CardContent>
            </Card>
          </div>

          {/* Agents list */}
          <Card>
            <CardHeader>
              <CardTitle>智能体列表</CardTitle>
              <CardDescription>查看与管理已配置的智能体</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>名称</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>最近运行</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockAgents.map((ag) => (
                    <TableRow key={ag.id}>
                      <TableCell>{ag.name}</TableCell>
                      <TableCell>
                        {ag.status === 'active' ? (
                          <Badge>运行中</Badge>
                        ) : ag.status === 'paused' ? (
                          <Badge variant="secondary">暂停</Badge>
                        ) : (
                          <Badge variant="warning">错误</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-gray-400">{ag.lastRun || '-'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" className="px-3 py-1 text-xs">查看</Button>
                          <Button variant="outline" className="px-3 py-1 text-xs">编辑</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter>
              <div className="text-xs text-gray-500">仅展示示例数据，后续可接入真实统计与运行日志</div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
