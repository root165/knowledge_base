"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Bot, Globe, Lock, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Agent {
  id: string;
  name: string;
  description: string | null;
  isPublic: boolean;
  llmConfig: { name: string; model: string } | null;
  knowledgeBases: Array<{ id: string; name: string }>;
  createdAt: string;
}

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      const res = await fetch("/api/agents?includePublic=true");
      if (res.ok) {
        const data = await res.json();
        setAgents(data);
      }
    } catch (error) {
      console.error("Failed to fetch agents:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">加载中...</div>;
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Bot className="h-8 w-8" />
          Agent 列表
        </h1>
        <Link href="/agents/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            创建 Agent
          </Button>
        </Link>
      </div>

      {agents.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Bot className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">暂无 Agent</p>
            <Link href="/agents/new">
              <Button variant="outline">创建第一个 Agent</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {agents.map((agent) => (
          <Card key={agent.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Bot className="h-5 w-5 text-blue-600" />
                  </div>
                  <CardTitle className="text-lg">{agent.name}</CardTitle>
                </div>
                {agent.isPublic ? (
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Globe className="h-3 w-3" />
                    公开
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Lock className="h-3 w-3" />
                    私有
                  </Badge>
                )}
              </div>
              {agent.description && (
                <CardDescription className="mt-2">{agent.description}</CardDescription>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                {agent.llmConfig && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>模型:</span>
                    <span>{agent.llmConfig.name} ({agent.llmConfig.model})</span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>知识库:</span>
                  <span>{agent.knowledgeBases.length} 个</span>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <Link href={`/agents/${agent.id}/chat`} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full">
                    对话
                  </Button>
                </Link>
                <Link href={`/agents/${agent.id}`} className="flex-1">
                  <Button variant="ghost" size="sm" className="w-full">
                    <Settings className="h-4 w-4 mr-1" />
                    设置
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}