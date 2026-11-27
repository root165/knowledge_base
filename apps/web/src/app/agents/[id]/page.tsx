"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Bot, Globe, Lock, Save, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

interface Agent {
  id: string;
  name: string;
  description: string | null;
  systemPrompt: string | null;
  isPublic: boolean;
  llmConfig: { id: string; name: string; model: string } | null;
  knowledgeBases: Array<{ id: string; name: string }>;
}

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

export default function AgentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [agent, setAgent] = useState<Agent | null>(null);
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
      const [agentRes, kbRes, llmRes] = await Promise.all([
        fetch(`/api/agents/${params.id}`),
        fetch("/api/kbs"),
        fetch("/api/llm"),
      ]);

      if (!agentRes.ok) {
        router.push("/agents");
        return;
      }

      const agentData = await agentRes.json();
      const kbData = await kbRes.json();
      const llmData = await llmRes.json();

      setAgent(agentData);
      setKnowledgeBases(kbData);
      setLlmConfigs(llmData);
      setForm({
        name: agentData.name,
        description: agentData.description || "",
        systemPrompt: agentData.systemPrompt || "",
        llmConfigId: agentData.llmConfig?.id || "",
        isPublic: agentData.isPublic,
        knowledgeBaseIds: agentData.knowledgeBases.map((kb: any) => kb.id),
      });
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch(`/api/agents/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    } catch (error) {
      console.error("Failed to save:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("确定删除这个 Agent？")) return;
    try {
      await fetch(`/api/agents/${params.id}`, { method: "DELETE" });
      router.push("/agents");
    } catch (error) {
      console.error("Failed to delete:", error);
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

  if (loading) {
    return <div className="p-8 text-center">加载中...</div>;
  }

  if (!agent) {
    return <div className="p-8 text-center">Agent 不存在</div>;
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <Link href="/agents">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回
          </Button>
        </Link>
        <div className="flex gap-2">
          <Link href={`/agents/${params.id}/chat`}>
            <Button>开始对话</Button>
          </Link>
          <Button variant="destructive" size="sm" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <h1 className="text-3xl font-bold mb-8 flex items-center gap-2">
        <Bot className="h-8 w-8" />
        {agent.name}
      </h1>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>基本信息</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Agent 名称</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                className="mt-1"
              />
            </div>
            <div>
              <Label>描述</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                className="mt-1"
              />
            </div>
            <div>
              <Label>System Prompt</Label>
              <Textarea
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
                公开 Agent
              </Label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>模型配置</CardTitle>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>知识库绑定</CardTitle>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>

        <Button onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4 mr-2" />
          {saving ? "保存中..." : "保存更改"}
        </Button>
      </div>
    </div>
  );
}