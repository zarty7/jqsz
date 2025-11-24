// src/components/LoginPage.tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useNavigate } from "react-router";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/workbench", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handlePasswordLogin = () => {
    if (!username || !password) return;
    login({ name: username }, "token-pwd");
    navigate("/workbench", { replace: true });
  };

  const handleCodeLogin = () => {
    if (!phone || !code) return;
    login({ name: phone }, "token-code");
    navigate("/workbench", { replace: true });
  };
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl text-center">登录到 EasyRAG</CardTitle>
          <CardDescription className="text-center">
            选择您喜欢的登录方式
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Tabs defaultValue="password" className="w-full">
            <TabsList className="w-full flex justify-between">
              <TabsTrigger value="password">密码登录</TabsTrigger>
              <TabsTrigger value="code">验证码登录</TabsTrigger>
              <TabsTrigger value="qr">扫码登录</TabsTrigger>
            </TabsList>
            
            {/* 密码登录 */}
            <TabsContent value="password" className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="username">用户名</Label>
                <Input
                  id="username"
                  placeholder="输入 admin 或 user1"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">密码</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="admin123 或 user123"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button className="w-full" onClick={handlePasswordLogin}>登录</Button>
            </TabsContent>
            
            {/* 验证码登录 */}
            <TabsContent value="code" className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="phone">手机号</Label>
                <Input
                  id="phone"
                  placeholder="请输入手机号"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="verification-code">验证码</Label>
                <div className="flex space-x-2">
                  <Input
                    id="verification-code"
                    placeholder="请输入验证码"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                  <Button variant="outline" className="whitespace-nowrap">
                    获取验证码
                  </Button>
                </div>
              </div>
              <Button className="w-full" onClick={handleCodeLogin}>登录</Button>
            </TabsContent>
            
            {/* 扫码登录 */}
            <TabsContent value="qr" className="space-y-4 pt-4">
              <div className="flex flex-col items-center justify-center space-y-4">
                <div className="w-48 h-48 bg-gray-700 flex items-center justify-center rounded-md">
                  <span className="text-gray-300">二维码区域</span>
                </div>
                <p className="text-sm text-center text-gray-300">
                  请使用 EasyRAG App 扫描二维码登录
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
