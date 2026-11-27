import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { validateRequest } from "@/lib/auth"
import { z } from "zod"

const createSchema = z.object({
  name: z.string().min(1, "名称不能为空"),
  description: z.string().optional(),
  category: z.string().optional(),
  icon: z.string().optional(),
})

export async function GET(req: NextRequest) {
  try {
    const { user } = await validateRequest()
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const kbs = await prisma.knowledgeBase.findMany({
      where: { ownerId: user.id },
      orderBy: { updatedAt: "desc" },
      include: {
        _count: {
          select: { articles: true },
        },
      },
    })

    return NextResponse.json(kbs)
  } catch (error) {
    return NextResponse.json({ error: "获取知识库失败" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { user } = await validateRequest()
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const body = await req.json()
    const { name, description, category, icon } = createSchema.parse(body)

    const kb = await prisma.knowledgeBase.create({
      data: {
        name,
        description,
        category,
        icon,
        ownerId: user.id,
      },
    })

    return NextResponse.json(kb, { status: 201 })
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "输入数据无效", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "创建知识库失败" }, { status: 500 })
  }
}
