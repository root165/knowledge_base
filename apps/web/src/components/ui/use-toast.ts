"use client"

import { useState, useCallback } from "react"
import { ToastProps } from "@radix-ui/react-toast"

type Toast = ToastProps & {
  id: string
  title?: string
  description?: string
  action?: React.ReactNode
}

let toastListeners: Array<(toasts: Toast[]) => void> = []
let toasts: Toast[] = []

function notify() {
  toastListeners.forEach((listener) => listener([...toasts]))
}

function addToast(toast: Omit<Toast, "id">) {
  const id = Math.random().toString(36).slice(2, 9)
  toasts = [...toasts, { ...toast, id }]
  notify()

  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id)
    notify()
  }, 5000)
}

export function useToast() {
  const [, setLocalToasts] = useState<Toast[]>(toasts)

  const subscribe = useCallback((listener: (toasts: Toast[]) => void) => {
    toastListeners.push(listener)
    return () => {
      toastListeners = toastListeners.filter((l) => l !== listener)
    }
  }, [])

  // Keep local state in sync
  useState(() => {
    const unsubscribe = subscribe((updated) => setLocalToasts(updated))
    return unsubscribe
  })

  const toast = useCallback((props: Omit<Toast, "id">) => {
    addToast(props)
  }, [])

  return { toast, toasts }
}