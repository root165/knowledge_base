"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bot, Globe, Lock } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

interface KnowledgeBase {
  id: string;
  name: string;
}

interface LLMConfig {
  id: string;
  name: string;
  provider: string;
  model: string;
}

export default function NewAgentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);
  const [llmConfigs, setLlmConfigs] = useState<LLMConfig[]>([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    systemPrompt: "",
    llmConfigId: "",
    isPublic: false,
    knowledgeBaseIds: [] as string[],
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [kbRes, llmRes] = await Promise.all([
        fetch("/api/kbs"),
        fetch("/api/llm"),
      ]);
      const kbData = await kbRes.json();
      const llmData = await llmRes.json();
      setKnowledgeBases(kbData);
      setLlmConfigs(llmData);
      if (llmData.length > 0) {
        setForm(prev => ({ ...prev, llmConfigId: llmData[0].id }));
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        const agent = await res.json();
        router.push(`/agents/${agent.id}`);
      }
    } catch (error) {
      console.error("Failed to create agent:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleKnowledgeBase = (id: string) => {
    setForm(prev => ({
      ...prev,
      knowledgeBaseIds: prev.knowledgeBaseIds.includes(id)
        ? prev.knowledgeBaseIds.filter(kbId => kbId !== id)
        : [...prev.knowledgeBaseIds, id],
    }));
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-3xl">
      <Link href="/agents">
        <Button variant="ghost" size="sm" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          返回 Agent 列表
        </Button>
      </Link>

      <h1 className="text-3xl font-bold mb-8 flex items-center gap-2">
        <Bot className="h-8 w-8" />
        创建新 Agent
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>基本信息</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Agent 名称 *</Label>
              <Input
                placeholder="例如: 我的编程助手"
                value={form.name}
                onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label>描述</Label>
              <Input
                placeholder="简单描述这个 Agent 的用途"
                value={form.description}
                onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                className="mt-1"
              />
            </div>
            <div>
              <Label>System Prompt</Label>
              <Textarea
                placeholder="定义 Agent 的行为方式..."
                value={form.systemPrompt}
                onChange={(e) => setForm(prev => ({ ...prev, systemPrompt: e.target.value }))}
                rows={4}
                className="mt-1"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isPublic"
                checked={form.isPublic}
                onChange={(e) => setForm(prev => ({ ...prev, isPublic: e.target.checked }))}
              />
              <Label htmlFor="isPublic" className="flex items-center gap-1 cursor-pointer">
                {form.isPublic ? <Globe className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                公开 Agent（其他人也可以使用）
              </Label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>模型配置</CardTitle>
          </CardHeader>
          <CardContent>
            {llmConfigs.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                暂无 LLM 配置，请先在 设置 → LLM配置 中添加。
              </p>
            ) : (
              <select
                className="w-full border rounded-md px-3 py-2"
                value={form.llmConfigId}
                onChange={(e) => setForm(prev => ({ ...prev, llmConfigId: e.target.value }))}
              >
                <option value="">使用默认配置</option>
                {llmConfigs.map(config => (
                  <option key={config.id} value={config.id}>
                    {config.name} ({config.model})
                  </option>
                ))}
              </select>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>知识库绑定</CardTitle>
          </CardHeader>
          <CardContent>
            {knowledgeBases.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                暂无知识库，请先创建知识库并添加内容。
              </p>
            ) : (
              <div className="space-y-2">
                {knowledgeBases.map(kb => (
                  <div key={kb.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={`kb-${kb.id}`}
                      checked={form.knowledgeBaseIds.includes(kb.id)}
                      onChange={() => toggleKnowledgeBase(kb.id)}
                    />
                    <Label htmlFor={`kb-${kb.id}`} className="cursor-pointer">
                      {kb.name}
                    </Label>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button type="submit" disabled={loading || !form.name}>
            {loading ? "创建中..." : "创建 Agent"}
          </Button>
          <Link href="/agents">
            <Button type="button" variant="outline">取消</Button>
          </Link>
        </div>
      </form>
    </div>
  );
}