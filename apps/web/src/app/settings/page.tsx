"use client";

import Link from "next/link";
import { Settings, Bot, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-2">
        <Settings className="h-8 w-8" />
        设置
      </h1>

      <div className="grid gap-6 md:grid-cols-2">
        <Link href="/settings/llm">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Bot className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">LLM 配置</CardTitle>
                  <CardDescription className="text-sm mt-1">
                    管理 AI 模型 API 配置
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                添加和管理不同的 LLM 提供商配置，如 OpenAI、Claude、Kimi 等。
              </p>
            </CardContent>
          </Card>
        </Link>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <User className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <CardTitle className="text-lg">个人资料</CardTitle>
                <CardDescription className="text-sm mt-1">
                  账户信息管理
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              即将推出：修改个人资料、头像和密码管理。
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}