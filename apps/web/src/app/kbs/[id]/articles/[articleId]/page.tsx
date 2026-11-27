"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function EditArticlePage({
  params,
}: {
  params: { id: string; articleId: string };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const kbId = params.id;
  const articleId = params.articleId;

  // 获取文章数据
  const { data: article, isLoading } = useQuery({
    queryKey: ["article", articleId],
    queryFn: async () => {
      const res = await fetch(`/api/articles/${articleId}`);
      if (!res.ok) throw new Error("Failed to fetch article");
      return res.json();
    },
  });

  useEffect(() => {
    if (article) {
      setTitle(article.title || "");
      setContent(article.content || "");
    }
  }, [article]);

  const updateMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/articles/${articleId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, type: "MARKDOWN" }),
      });

      if (!response.ok) {
        throw new Error("Failed to update article");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Article updated successfully." });
      queryClient.invalidateQueries({ queryKey: ["kb-articles", kbId] });
      queryClient.invalidateQueries({ queryKey: ["article", articleId] });
      router.push(`/kbs/${kbId}`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update article. Please try again.",
        
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/articles/${articleId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete article");
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Article deleted successfully." });
      queryClient.invalidateQueries({ queryKey: ["kb-articles", kbId] });
      router.push(`/kbs/${kbId}`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete article. Please try again.",
        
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
    updateMutation.mutate();
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this article?")) {
      deleteMutation.mutate();
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center">Loading article...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Edit Article</h1>
        <div className="flex gap-2">
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? "Deleting..." : "Delete"}
          </Button>
          <Button variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Article title"
          />
        </div>

        <div className="space-y-2">
          <Label>Content</Label>
          {article && (
            <RichTextEditor
              content={content}
              onChange={setContent}
              placeholder="Start writing your article here..."
            />
          )}
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={updateMutation.isPending || !title || !content}
          >
            {updateMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
