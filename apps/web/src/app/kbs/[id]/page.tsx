"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import axios from "axios"
import Link from "next/link"
import { ArrowLeft, BookOpen, FileText, Pencil, Save, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/components/ui/use-toast"

interface Article {
  id: string
  title: string
  content: string
  type: string
  createdAt: string
  updatedAt: string
}

interface KnowledgeBase {
  id: string
  name: string
  description: string | null
  category: string | null
  createdAt: string
  updatedAt: string
  articles: Article[]
  _count: {
    articles: number
    embeddings: number
  }
}

export default function KnowledgeBaseDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [editForm, setEditForm] = useState({ name: "", description: "", category: "" })

  const { data: kb, isLoading, refetch } = useQuery({
    queryKey: ["knowledge-base", params.id],
    queryFn: async () => {
      const { data } = await axios.get<KnowledgeBase>(`/api/kbs/${params.id}`)
      setEditForm({
        name: data.name,
        description: data.description || "",
        category: data.category || "",
      })
      return data
    },
  })

  const handleSave = async () => {
    if (!kb) return
    try {
      setIsSaving(true)
      await axios.put(`/api/kbs/${kb.id}`, {
        name: editForm.name || undefined,
        description: editForm.description || undefined,
        category: editForm.category || undefined,
      })
      toast({ title: "保存成功" })
      setIsEditing(false)
      refetch()
    } catch {
      toast({ title: "保存失败", description: "请稍后重试" })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!kb) return
    if (!confirm("确定要删除这个知识库吗？此操作不可撤销。")) return

    try {
      await axios.delete(`/api/kbs/${kb.id}`)
      toast({ title: "删除成功" })
      router.push("/kbs")
    } catch {
      toast({ title: "删除失败", description: "请稍后重试" })
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-1/3 bg-muted rounded" />
          <div className="h-32 bg-muted rounded" />
        </div>
      </div>
    )
  }

  if (!kb) {
    return (
      <div className="container mx-auto py-8 px-4">
        <p>知识库不存在或已被删除</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/kbs">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回知识库列表
          </Button>
        </Link>
        <div className="flex space-x-2">
          {isEditing ? (
            <>
              <Button variant="outline" size="sm" onClick={() => setIsEditing(false)}>
                <X className="mr-2 h-4 w-4" />
                取消
              </Button>
              <Button size="sm" onClick={handleSave} disabled={isSaving}>
                <Save className="mr-2 h-4 w-4" />
                {isSaving ? "保存中..." : "保存"}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                <Pencil className="mr-2 h-4 w-4" />
                编辑
              </Button>
              <Button variant="destructive" size="sm" onClick={handleDelete}>
                <Trash2 className="mr-2 h-4 w-4" />
                删除
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              {isEditing ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>名称</Label>
                    <Input
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>分类</Label>
                    <Input
                      value={editForm.category}
                      onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>描述</Label>
                    <Input
                      value={editForm.description}
                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center space-x-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <BookOpen className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl">{kb.name}</CardTitle>
                      {kb.category && (
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                          {kb.category}
                        </span>
                      )}
                    </div>
                  </div>
                  {kb.description && (
                    <CardDescription className="mt-2">{kb.description}</CardDescription>
                  )}
                </>
              )}
            </CardHeader>
          </Card>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">文章列表</h2>
              <Link href={`/kbs/${kb.id}/articles/new`}>
                <Button size="sm">
                  <FileText className="mr-2 h-4 w-4" />
                  新建文章
                </Button>
              </Link>
            </div>

            {kb.articles.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <FileText className="h-10 w-10 text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">暂无文章</p>
                  <Link href={`/kbs/${kb.id}/articles/new`}>
                    <Button variant="outline" size="sm" className="mt-4">
                      添加第一篇文章
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {kb.articles.map((article) => (
                  <Card key={article.id} className="hover:shadow-sm transition-shadow">
                    <CardContent className="py-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium">{article.title}</h3>
                          <p className="text-sm text-muted-foreground mt-1">
                            更新于 {new Date(article.updatedAt).toLocaleDateString("zh-CN")}
                          </p>
                        </div>
                        <Link href={`/kbs/${kb.id}/articles/${article.id}`}>
                          <Button variant="ghost" size="sm">
                            查看/编辑
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">统计信息</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">文章数量</span>
                <span className="font-medium">{kb._count.articles}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">向量索引</span>
                <span className="font-medium">{kb._count.embeddings}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">创建时间</span>
                <span className="font-medium">{new Date(kb.createdAt).toLocaleDateString("zh-CN")}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
