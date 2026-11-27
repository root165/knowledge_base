"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import axios from "axios"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/components/ui/use-toast"

const createSchema = z.object({
  name: z.string().min(1, "名称不能为空"),
  description: z.string().optional(),
  category: z.string().optional(),
})

type CreateForm = z.infer<typeof createSchema>

export default function NewKnowledgeBasePage() {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateForm>({
    resolver: zodResolver(createSchema),
  })

  const onSubmit = async (data: CreateForm) => {
    try {
      setIsLoading(true)
      const { data: kb } = await axios.post("/api/kbs", data)
      toast({ title: "创建成功", description: "知识库已创建" })
      router.push(`/kbs/${kb.id}`)
    } catch (error: any) {
      toast({
        title: "创建失败",
        description: error.response?.data?.error || "请稍后重试",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <div className="mb-6">
        <Link href="/kbs">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回知识库列表
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>新建知识库</CardTitle>
          <CardDescription>创建一个新的知识库来组织和管理您的知识</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">名称 *</Label>
              <Input id="name" placeholder="例如：产品文档" {...register("name")} />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">分类</Label>
              <Input id="category" placeholder="例如：技术文档" {...register("category")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">描述</Label>
              <Input id="description" placeholder="简要描述这个知识库的用途" {...register("description")} />
            </div>

            <div className="flex justify-end space-x-4 pt-4">
              <Link href="/kbs">
                <Button variant="outline" type="button">取消</Button>
              </Link>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "创建中..." : "创建知识库"}
              </Button>
            </div>
          </CardContent>
        </form>
      </Card>
    </div>
  )
}
