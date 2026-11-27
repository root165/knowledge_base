import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { validateRequest } from "@/lib/auth"
import { z } from "zod"

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  category: z.string().optional(),
  icon: z.string().optional(),
})

async function getKb(id: string, userId: string) {
  return await prisma.knowledgeBase.findFirst({
    where: { id, ownerId: userId },
  })
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { user } = await validateRequest()
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const kb = await prisma.knowledgeBase.findFirst({
      where: { id: params.id, ownerId: user.id },
      include: {
        articles: {
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: { articles: true, embeddings: true },
        },
      },
    })

    if (!kb) {
      return NextResponse.json({ error: "知识库不存在" }, { status: 404 })
    }

    return NextResponse.json(kb)
  } catch (error) {
    return NextResponse.json({ error: "获取知识库失败" }, { status: 500 })
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { user } = await validateRequest()
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const body = await req.json()
    const { name, description, category, icon } = updateSchema.parse(body)

    const existing = await getKb(params.id, user.id)
    if (!existing) {
      return NextResponse.json({ error: "知识库不存在" }, { status: 404 })
    }

    const kb = await prisma.knowledgeBase.update({
      where: { id: params.id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(category !== undefined && { category }),
        ...(icon !== undefined && { icon }),
      },
    })

    return NextResponse.json(kb)
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "输入数据无效" }, { status: 400 })
    }
    return NextResponse.json({ error: "更新知识库失败" }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { user } = await validateRequest()
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const existing = await getKb(params.id, user.id)
    if (!existing) {
      return NextResponse.json({ error: "知识库不存在" }, { status: 404 })
    }

    await prisma.knowledgeBase.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "删除知识库失败" }, { status: 500 })
  }
}
