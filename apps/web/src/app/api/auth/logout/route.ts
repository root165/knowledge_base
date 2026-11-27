import { NextRequest, NextResponse } from "next/server"
import { lucia } from "@/lib/auth"
import { cookies } from "next/headers"

export async function POST(req: NextRequest) {
  try {
    const sessionId = cookies().get(lucia.sessionCookieName)?.value ?? null

    if (sessionId) {
      await lucia.invalidateSession(sessionId)
    }

    const sessionCookie = lucia.createBlankSessionCookie()
    const response = NextResponse.json({ success: true })
    response.headers.set("Set-Cookie", sessionCookie.serialize())

    return response
  } catch (error) {
    return NextResponse.json({ error: "退出登录失败" }, { status: 500 })
  }
}