import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type FormData = {
  name: string;
  email: string;
  department: string;
  agree: boolean;
};

export default function FormBuilder() {
  const [form, setForm] = useState<FormData>({ name: "", email: "", department: "", agree: false });
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [submitted, setSubmitted] = useState<FormData | null>(null);

  const validate = (data: FormData) => {
    const next: Partial<Record<keyof FormData, string>> = {};
    if (!data.name.trim()) next.name = "请输入用户名";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) next.email = "邮箱格式不正确";
    if (!data.department.trim()) next.department = "请选择或输入部门";
    if (!data.agree) next.agree = "请勾选同意协议";
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setSubmitted(form);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm mb-1">用户名</label>
        <Input
          placeholder="例如：张三"
          value={form.name}
          onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
        />
        {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
      </div>

      <div>
        <label className="block text-sm mb-1">邮箱</label>
        <Input
          type="email"
          placeholder="例如：zhangsan@example.com"
          value={form.email}
          onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
        />
        {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
      </div>

      <div>
        <label className="block text-sm mb-1">部门</label>
        <input
          className="flex h-10 w-full rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          placeholder="例如：市场部"
          value={form.department}
          onChange={(e) => setForm((s) => ({ ...s, department: e.target.value }))}
        />
        {errors.department && <p className="mt-1 text-xs text-red-400">{errors.department}</p>}
      </div>

      <div className="flex items-center gap-2">
        <input
          id="agree"
          type="checkbox"
          checked={form.agree}
          onChange={(e) => setForm((s) => ({ ...s, agree: e.target.checked }))}
        />
        <label htmlFor="agree" className="text-sm text-gray-300">我同意隐私政策与服务条款</label>
      </div>
      {errors.agree && <p className="-mt-2 text-xs text-red-400">{errors.agree}</p>}

      <div className="pt-2">
        <Button type="submit" className="px-6">提交</Button>
      </div>

      {submitted && (
        <div className="mt-4 rounded-md border border-gray-700 bg-gray-800 p-3">
          <p className="text-sm text-gray-300">提交成功：</p>
          <pre className="mt-2 text-xs text-gray-400">{JSON.stringify(submitted, null, 2)}</pre>
        </div>
      )}
    </form>
  );
}

