"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Settings, Check, X, Pencil } from "lucide-react";

interface LLMConfig {
  id: string;
  name: string;
  provider: string;
  category: string;
  baseUrl: string;
  model: string;
  isDefault: boolean;
}

const PROVIDERS = [
  { value: "openai", label: "OpenAI" },
  { value: "anthropic", label: "Anthropic (Claude)" },
  { value: "moonshot", label: "Moonshot (Kimi)" },
  { value: "zhipu", label: "Zhipu (GLM)" },
  { value: "qwen", label: "Qwen (通义千问)" },
  { value: "deepseek", label: "DeepSeek" },
  { value: "ollama", label: "Ollama (本地)" },
  { value: "custom", label: "自定义" },
];

const PROVIDER_BASE_URLS: Record<string, string> = {
  openai: "https://api.openai.com/v1",
  anthropic: "https://api.anthropic.com",
  moonshot: "https://api.moonshot.cn/v1",
  zhipu: "https://open.bigmodel.cn/api/paas/v4",
  qwen: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  deepseek: "https://api.deepseek.com/v1",
  ollama: "http://localhost:11434",
  custom: "",
};

const DEFAULT_MODELS: Record<string, string[]> = {
  openai: ["gpt-4o-mini", "gpt-4o", "gpt-4-turbo"],
  anthropic: ["claude-3-5-sonnet-20241022", "claude-3-haiku-20240307"],
  moonshot: ["kimi-normal", "kimi-pro"],
  zhipu: ["glm-4-flash", "glm-4"],
  qwen: ["qwen-turbo", "qwen-plus"],
  deepseek: ["deepseek-chat"],
  ollama: ["llama2", "mistral"],
  custom: [],
};

function getDefaultForm() {
  return {
    name: "",
    provider: "openai",
    baseUrl: "https://api.openai.com/v1",
    apiKey: "",
    model: "gpt-4o-mini",
    isDefault: false,
  };
}

export default function LLMSettingsPage() {
  const [configs, setConfigs] = useState<LLMConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(getDefaultForm());

  useEffect(() => {
    fetchConfigs();
  }, []);

  const fetchConfigs = async () => {
    try {
      const res = await fetch("/api/llm");
      if (res.ok) {
        const data = await res.json();
        setConfigs(data);
      }
    } catch (error) {
      console.error("Failed to fetch configs:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleProviderChange = (provider: string) => {
    const defaultUrl = PROVIDER_BASE_URLS[provider] || "";
    const defaultModel = DEFAULT_MODELS[provider]?.[0] || "";
    setForm(prev => ({
      ...prev,
      provider,
      baseUrl: defaultUrl,
      model: defaultModel,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = editingId ? `/api/llm/${editingId}` : "/api/llm";
      const method = editingId ? "PATCH" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        fetchConfigs();
        setShowForm(false);
        setEditingId(null);
        setForm(getDefaultForm());
      }
    } catch (error) {
      console.error("Failed to save config:", error);
    }
  };

  const handleEdit = (config: LLMConfig) => {
    setEditingId(config.id);
    setForm({
      name: config.name,
      provider: config.provider,
      baseUrl: config.baseUrl,
      apiKey: "",
      model: config.model,
      isDefault: config.isDefault,
    });
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(getDefaultForm());
  };

  const handleDelete = async (id: string) => {
    if (!confirm("确定删除这个配置？")) return;
    
    try {
      const res = await fetch(`/api/llm/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchConfigs();
      }
    } catch (error) {
      console.error("Failed to delete config:", error);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await fetch(`/api/llm/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDefault: true }),
      });
      fetchConfigs();
    } catch (error) {
      console.error("Failed to set default:", error);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">加载中...</div>;
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Settings className="h-8 w-8" />
          LLM 配置管理
        </h1>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            添加配置
          </Button>
        )}
      </div>

      {showForm && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>{editingId ? "编辑配置" : "新增 LLM 配置"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1">配置名称</label>
                  <Input
                    placeholder="例如: OpenAI GPT-4"
                    value={form.name}
                    onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                    required
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">提供商</label>
                  <select
                    className="w-full border rounded-md px-3 py-2"
                    value={form.provider}
                    onChange={(e) => handleProviderChange(e.target.value)}
                  >
                    {PROVIDERS.map(p => (
                      <option key={p.value} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Base URL</label>
                  <Input
                    placeholder="API 基础地址"
                    value={form.baseUrl}
                    onChange={(e) => setForm(prev => ({ ...prev, baseUrl: e.target.value }))}
                    required
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">模型</label>
                  <Input
                    placeholder="模型名称"
                    value={form.model}
                    onChange={(e) => setForm(prev => ({ ...prev, model: e.target.value }))}
                    required
                    autoComplete="off"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">API Key {editingId && "(留空则不修改)"}</label>
                <Input
                  type="password"
                  placeholder={editingId ? "输入新密码覆盖原密码" : "API Key"}
                  value={form.apiKey}
                  autoComplete="off"
                  onChange={(e) => setForm(prev => ({ ...prev, apiKey: e.target.value }))}
                  required={!editingId}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isDefault"
                  checked={form.isDefault}
                  onChange={(e) => setForm(prev => ({ ...prev, isDefault: e.target.checked }))}
                />
                <label htmlFor="isDefault" className="text-sm">设为默认</label>
              </div>
              <div className="flex gap-2">
                <Button type="submit">{editingId ? "更新" : "保存"}</Button>
                <Button type="button" variant="outline" onClick={handleCancel}>
                  <X className="h-4 w-4 mr-1" />
                  取消
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {configs.length === 0 && !showForm && (
          <div className="text-center text-muted-foreground py-12">
            暂无 LLM 配置，点击上方按钮添加。
          </div>
        )}
        
        {configs.map(config => (
          <Card key={config.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{config.name}</span>
                    {config.isDefault && (
                      <Badge variant="secondary">默认</Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {PROVIDERS.find(p => p.value === config.provider)?.label} · {config.model}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {config.baseUrl}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(config)}>
                    <Pencil className="h-4 w-4 mr-1" />
                    编辑
                  </Button>
                  {!config.isDefault && (
                    <Button variant="outline" size="sm" onClick={() => handleSetDefault(config.id)}>
                      <Check className="h-4 w-4 mr-1" />
                      设为默认
                    </Button>
                  )}
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(config.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}