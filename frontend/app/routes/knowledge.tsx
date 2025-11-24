import type { Route } from './+types/knowledge';
import { Navigate } from 'react-router';
import { useAuth } from '@/lib/auth';
import { useMemo, useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';

export function meta({}: Route.MetaArgs) {
  return [
    { title: '知识库 - EasyRAG' },
    { name: 'description', content: 'Manage datasets and documents' },
  ];
}

type DatasetItem = {
  id: string;
  name: string;
  docCount: number;
  status: 'ready' | 'indexing' | 'error';
  updatedAt: string;
};

const mockDatasets: DatasetItem[] = [
  { id: 'ds_1', name: '产品手册', docCount: 42, status: 'ready', updatedAt: '2025-11-22 14:05' },
  { id: 'ds_2', name: '售后知识库', docCount: 17, status: 'indexing', updatedAt: '2025-11-22 10:31' },
  { id: 'ds_3', name: '行业法规', docCount: 8, status: 'error', updatedAt: '2025-11-21 09:12' },
];

export default function Knowledge() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<string>('all');

  const filtered = useMemo(() => {
    return mockDatasets.filter((ds) => {
      const matchText = ds.name.toLowerCase().includes(query.toLowerCase());
      const matchStatus = status === 'all' ? true : ds.status === status;
      return matchText && matchStatus;
    });
  }, [query, status]);

  const statusBadge = (s: DatasetItem['status']) =>
    s === 'ready' ? (
      <Badge variant="success">已就绪</Badge>
    ) : s === 'indexing' ? (
      <Badge variant="secondary">索引中</Badge>
    ) : (
      <Badge variant="warning">错误</Badge>
    );

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">知识库</h1>
            <p className="text-xs text-gray-400 mt-1">管理数据集与文档，支持检索增强与多源同步</p>
          </div>
          <div className="flex items-center gap-3">
            <Button className="px-4">新建知识库</Button>
            <a href="/upload" className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-medium transition-colors">导入文档</a>
          </div>
        </div>
      </header>

      <div className="px-6 py-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>数据集</CardTitle>
              <CardDescription>集中管理你的知识数据源</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap items-end gap-3 mb-4">
                <div className="flex-1 min-w-[220px]">
                  <Input placeholder="搜索数据集名称..." value={query} onChange={(e) => setQuery(e.target.value)} />
                </div>
                <div>
                  <Select defaultValue={status} onValueChange={(v) => setStatus(v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="全部状态" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">全部状态</SelectItem>
                      <SelectItem value="ready">已就绪</SelectItem>
                      <SelectItem value="indexing">索引中</SelectItem>
                      <SelectItem value="error">错误</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>名称</TableHead>
                    <TableHead>文档数</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>更新时间</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((ds) => (
                    <TableRow key={ds.id}>
                      <TableCell>{ds.name}</TableCell>
                      <TableCell>{ds.docCount}</TableCell>
                      <TableCell>{statusBadge(ds.status)}</TableCell>
                      <TableCell className="text-gray-400">{ds.updatedAt}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" className="px-3 py-1 text-xs">查看</Button>
                          <Button variant="outline" className="px-3 py-1 text-xs">管理</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
