"use client"

import Link from "next/link"
import { ArrowUp } from "lucide-react"
import { Logo } from "@/components/logo"

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <footer
      className="border-t border-white/8 py-10 px-8 relative"
      style={{ background: "#0d0820" }}
    >
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
        <Link href="/">
          <Logo size="sm" />
        </Link>

        <div className="flex items-center gap-8 text-xs text-white/30">
          <a href="#layers" className="hover:text-white/60 transition-colors">Architecture</a>
          <a href="#features" className="hover:text-white/60 transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-white/60 transition-colors">Demo</a>
          <Link href="/bridge" className="hover:text-white/60 transition-colors">Bridge</Link>
        </div>

        <div className="flex items-center gap-4">
          <p className="text-xs text-white/20">
            © {new Date().getFullYear()} Umbra Protocol
          </p>
          <button
            onClick={scrollToTop}
            className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-purple-500/20 border border-white/[0.08] hover:border-purple-500/30 flex items-center justify-center transition-all duration-200 group"
            aria-label="Back to top"
          >
            <ArrowUp className="w-3.5 h-3.5 text-white/30 group-hover:text-purple-400 transition-colors" />
          </button>
        </div>
      </div>
    </footer>
  )
}
