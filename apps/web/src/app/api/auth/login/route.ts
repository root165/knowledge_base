import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { lucia } from "@/lib/auth"
import { Argon2id } from "oslo/password"
import { z } from "zod"

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password } = loginSchema.parse(body)

    const user = await prisma.user.findUnique({
      where: { email },
    })

    if (!user) {
      return NextResponse.json({ error: "邮箱或密码错误" }, { status: 400 })
    }

    const validPassword = await new Argon2id().verify(user.passwordHash, password)
    if (!validPassword) {
      return NextResponse.json({ error: "邮箱或密码错误" }, { status: 400 })
    }

    const session = await lucia.createSession(user.id, {})
    const sessionCookie = lucia.createSessionCookie(session.id)

    const response = NextResponse.json({ success: true })
    response.headers.set("Set-Cookie", sessionCookie.serialize())

    return response
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "输入数据无效" }, { status: 400 })
    }
    return NextResponse.json({ error: "登录失败，请稍后重试" }, { status: 500 })
  }
}