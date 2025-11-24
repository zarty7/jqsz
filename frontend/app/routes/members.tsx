import type { Route } from './+types/members';
import { Navigate } from 'react-router';
import { useAuth } from '@/lib/auth';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import FormBuilder from '@/components/FormBuilder';

export function meta({}: Route.MetaArgs) {
  return [
    { title: '会员资料收集 - EasyRAG' },
    { name: 'description', content: 'Collect member information with forms' },
  ];
}

export default function Members() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">会员资料收集</h1>
            <p className="text-xs text-gray-400 mt-1">通过表单收集会员基础信息并做校验</p>
          </div>
          <div className="flex items-center gap-2">
            <Button className="px-4">查看记录</Button>
            <Button variant="outline" className="px-4">导出 CSV</Button>
          </div>
        </div>
      </header>

      <div className="px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>资料表单</CardTitle>
              <CardDescription>示例表单（用户名、邮箱、部门、协议），基于 zod 校验</CardDescription>
            </CardHeader>
            <CardContent>
              <FormBuilder />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
