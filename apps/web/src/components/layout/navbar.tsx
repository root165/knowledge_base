"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Search, Bot, Settings, LogOut, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/kbs", label: "知识库", icon: BookOpen },
  { href: "/search", label: "搜索", icon: Search },
  { href: "/chat", label: "对话", icon: Bot },
  { href: "/agents", label: "Agent", icon: FileText },
  { href: "/settings", label: "设置", icon: Settings },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="border-b bg-background">
      <div className="container mx-auto px-4">
        <div className="flex h-14 items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/kbs" className="font-semibold text-lg">
              知识库平台
            </Link>
            <div className="flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = pathname.startsWith(item.href);
                return (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant={isActive ? "secondary" : "ghost"}
                      size="sm"
                      className="gap-2"
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Button>
                  </Link>
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={async () => {
                await fetch("/api/auth/logout", { method: "POST" });
                window.location.href = "/login";
              }}
            >
              <LogOut className="h-4 w-4 mr-2" />
              登出
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}