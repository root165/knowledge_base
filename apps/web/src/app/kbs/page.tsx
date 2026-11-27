"use client"

import { useQuery } from "@tanstack/react-query"
import axios from "axios"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Plus, BookOpen, MoreHorizontal, Trash2, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/components/ui/use-toast"

interface KnowledgeBase {
  id: string
  name: string
  description: string | null
  category: string | null
  icon: string | null
  createdAt: string
  updatedAt: string
  _count: {
    articles: number
  }
}

export default function KnowledgeBaseListPage() {
  const router = useRouter()
  const { toast } = useToast()

  const { data: kbs, isLoading, refetch } = useQuery({
    queryKey: ["knowledge-bases"],
    queryFn: async () => {
      const { data } = await axios.get<KnowledgeBase[]>("/api/kbs")
      return data
    },
  })

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!confirm("确定要删除这个知识库吗？此操作不可撤销。")) return

    try {
      await axios.delete(`/api/kbs/${id}`)
      toast({ title: "删除成功" })
      refetch()
    } catch {
      toast({ title: "删除失败", description: "请稍后重试" })
    }
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">知识库</h1>
          <p className="text-muted-foreground mt-1">管理您的所有知识库</p>
        </div>
        <Link href="/kbs/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            新建知识库
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="h-24 bg-muted" />
              <CardContent className="h-16 bg-muted mt-2" />
            </Card>
          ))}
        </div>
      ) : kbs?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">暂无知识库</h3>
          <p className="text-muted-foreground mb-4">创建您的第一个知识库开始管理知识</p>
          <Link href="/kbs/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              新建知识库
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {kbs?.map((kb) => (
            <Link href={`/kbs/${kb.id}`} key={kb.id}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <BookOpen className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{kb.name}</CardTitle>
                        {kb.category && (
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                            {kb.category}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          router.push(`/kbs/${kb.id}`)
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:text-red-600"
                        onClick={(e) => handleDelete(kb.id, e)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="line-clamp-2">
                    {kb.description || "暂无描述"}
                  </CardDescription>
                  <div className="mt-4 flex items-center text-xs text-muted-foreground">
                    <span>{kb._count.articles} 篇文章</span>
                    <span className="mx-2">·</span>
                    <span>更新于 {new Date(kb.updatedAt).toLocaleDateString("zh-CN")}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
