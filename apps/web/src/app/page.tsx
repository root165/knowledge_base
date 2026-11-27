import { redirect } from "next/navigation"
import { validateRequest } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function HomePage() {
  const { user } = await validateRequest()

  if (!user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-24">
        <div className="text-center space-y-6">
          <h1 className="text-4xl font-bold tracking-tight">
            Knowledge Agent Platform
          </h1>
          <p className="text-lg text-muted-foreground max-w-md">
            Build your personal knowledge base and AI agent platform
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/login">
              <Button size="lg">Login</Button>
            </Link>
            <Link href="/register">
              <Button variant="outline" size="lg">Register</Button>
            </Link>
          </div>
        </div>
      </main>
    )
  }

  redirect("/kbs")
}
