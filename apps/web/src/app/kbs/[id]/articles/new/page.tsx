"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function NewArticlePage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const kbId = params.id;

  import { useEffect, useState } from "react";
import { LLMConfig } from "@/lib/llm";

const [llmConfigs, setLlmConfigs] = useState<LLMConfig[]>([]);
const [defaultLlm, setDefaultLlm] = useState<LLMConfig | null>(null);

useEffect(() => {
  // 获取当前用户所有 LLM 配置
  fetch("/api/llm").then(res => res.json()).then((data) => {
    setLlmConfigs(data || []);
    setDefaultLlm(data?.find((x) => x.isDefault) || data?.[0] || null);
  });
}, []);

const createMutation = useMutation({
  mutationFn: async () => {
    // 拼装 embeddingConfig，直接用默认LLM配置
    const embeddingConfig = defaultLlm ? {
      modelName: defaultLlm.model,
      apiKey: defaultLlm.apiKey,
      baseURL: defaultLlm.baseUrl,
      provider: defaultLlm.provider,
    } : undefined;

    const response = await fetch(`/api/kbs/${kbId}/articles`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content, type: "MARKDOWN", embeddingConfig }),
    });

    if (!response.ok) {
      throw new Error("Failed to create article");
    }
    return response.json();
  },
    onSuccess: (data) => {
      toast({ title: "Success", description: "Article created successfully." });
      queryClient.invalidateQueries({ queryKey: ["kb-articles", kbId] });
      router.push(`/kbs/${kbId}`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create article. Please try again.",
        
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) {
      toast({
        title: "Validation Error",
        description: "Title and content are required.",
        
      });
      return;
    }
    createMutation.mutate();
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">New Article</h1>
        <Button variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Article title"
            autoFocus
          />
        </div>

        <div className="space-y-2">
          <Label>Content</Label>
          <RichTextEditor
            content={content}
            onChange={setContent}
            placeholder="Start writing your article here..."
          />
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={createMutation.isPending || !title || !content}
          >
            {createMutation.isPending ? "Saving..." : "Save Article"}
          </Button>
        </div>
      </form>
    </div>
  );
}
