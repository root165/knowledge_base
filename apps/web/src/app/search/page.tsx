"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Loader2 } from "lucide-react";

interface SearchResult {
  id: string;
  sourceId: string;
  sourceType: string;
  content: string;
  metadata: Record<string, unknown>;
  knowledgeBaseId: string;
  similarity: number;
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setSearched(true);

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, limit: 20, mode: "semantic" }),
      });
      const data = await res.json();
      setResults(data.results || []);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">语义搜索</h1>
      
      <form onSubmit={handleSearch} className="flex gap-2 mb-8">
        <Input
          type="text"
          placeholder="输入关键词搜索知识库..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="text-lg py-6"
        />
        <Button type="submit" size="lg" disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
          搜索
        </Button>
      </form>

      {searched && !loading && results.length === 0 && (
        <div className="text-center text-muted-foreground py-12">
          未找到相关结果
        </div>
      )}

      <div className="space-y-4">
        {results.map((result) => (
          <Card key={result.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <Badge variant="outline">{result.sourceType}</Badge>
                <span className="text-sm text-muted-foreground">
                  相似度: {((result.similarity || 0) * 100).toFixed(1)}%
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm line-clamp-4">{result.content}</p>
              {result.metadata?.title ? (
                <p className="text-xs text-muted-foreground mt-2">
                  来源: {String(result.metadata.title)}
                </p>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}