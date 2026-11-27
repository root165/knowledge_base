"use client";

import { Loader2 } from "lucide-react";
import { cn } from "../utils";

interface LoadingProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  text?: string;
}

const sizeClasses = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-8 w-8",
};

export function Loading({ size = "md", className, text }: LoadingProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Loader2 className={cn("animate-spin", sizeClasses[size])} />
      {text && <span className="text-sm text-muted-foreground">{text}</span>}
    </div>
  );
}

export function PageLoading({ text = "加载中..." }: { text?: string }) {
  return (
    <div className="flex min-h-[200px] items-center justify-center">
      <Loading size="lg" text={text} />
    </div>
  );
}

export function CardLoading() {
  return (
    <div className="rounded-lg border p-4 space-y-3">
      <div className="h-4 w-1/3 bg-muted rounded animate-pulse" />
      <div className="h-3 w-2/3 bg-muted rounded animate-pulse" />
      <div className="h-3 w-1/2 bg-muted rounded animate-pulse" />
    </div>
  );
}