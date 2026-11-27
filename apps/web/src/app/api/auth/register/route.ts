import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { lucia } from "@/lib/auth"
import { Argon2id } from "oslo/password"
import { z } from "zod"

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, email, password } = registerSchema.parse(body)

    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json({ error: "该邮箱已被注册" }, { status: 400 })
    }

    const passwordHash = await new Argon2id().hash(password)

    const user = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash,
      },
    })

    const session = await lucia.createSession(user.id, {})
    const sessionCookie = lucia.createSessionCookie(session.id)

    const response = NextResponse.json({ success: true })
    response.headers.set("Set-Cookie", sessionCookie.serialize())

    return response
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "输入数据无效" }, { status: 400 })
    }
    return NextResponse.json({ error: "注册失败，请稍后重试" }, { status: 500 })
  }
}