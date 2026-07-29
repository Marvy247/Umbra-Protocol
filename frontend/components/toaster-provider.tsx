"use client"

import { Toaster as SonnerToaster } from "sonner"

export function ToasterProvider() {
  return (
    <SonnerToaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: "rgba(15, 23, 42, 0.95)",
          border: "1px solid rgba(124, 58, 237, 0.2)",
          color: "#e2e8f0",
          backdropFilter: "blur(16px)",
        },
      }}
    />
  )
}
