"use client"

import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { ConnectWallet } from "@/components/wallet/ConnectWallet"
import { Logo } from "@/components/logo"
import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/bridge", label: "Bridge" },
  { href: "/claim", label: "Claim" },
  { href: "/liquidity", label: "Liquidity" },
  { href: "/dashboard", label: "Dashboard" },
]

interface AppLayoutProps {
  children: React.ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const router = useRouter()
  const pathname = usePathname()

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0d0820] via-[#140b2e] to-[#1a0f3a] flex flex-col">
      <header className="sticky top-0 z-50 flex items-center justify-between px-5 sm:px-8 py-4 bg-[#1a1035]/95 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="w-9 h-9 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] flex items-center justify-center transition-all duration-200 group"
            aria-label="Go back"
          >
            <ArrowLeft className="w-4 h-4 text-white/40 group-hover:text-white/70 transition-colors" />
          </button>
<Link href="/" className="flex items-center gap-2.5 group">
          <Logo size="sm" />
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ href, label }) => {
            const isActive = pathname === href
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  isActive
                    ? "text-purple-300 bg-purple-500/15"
                    : "text-white/50 hover:text-white/70 hover:bg-white/[0.06]",
                )}
              >
                {label}
              </Link>
            )
          })}
        </nav>

        <ConnectWallet />
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="border-t border-white/[0.06] py-6 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/">
            <Logo size="sm" />
          </Link>
          <p className="text-xs text-white/20">© {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  )
}
