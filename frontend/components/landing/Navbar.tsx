"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { X, Menu } from "lucide-react"
import { ConnectWallet } from "@/components/wallet/ConnectWallet"
import { Logo } from "@/components/logo"

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    setMounted(true)
    const handleScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 sm:px-8 py-4 transition-all duration-500 ${
          scrolled || menuOpen
            ? "bg-[#1a1035]/95 backdrop-blur-md border-b border-white/10"
            : "bg-transparent"
        } ${mounted ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3"}`}
        style={{ transitionProperty: "background-color, border-color, opacity, transform" }}
      >
        <Link href="/" className="shrink-0 group" onClick={closeMenu}>
          <Logo size="sm" />
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm text-white/60">
          {["Home", "Layers", "Features", "About"].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              className="hover:text-white transition-colors duration-200 relative group"
            >
              {item}
              <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-purple-400 group-hover:w-full transition-all duration-300" />
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <ConnectWallet />
        </div>

        <button
          className="md:hidden p-2 text-white/70 hover:text-white transition-colors"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-40 flex flex-col pt-[64px] bg-[#1a1035]/97 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col px-6 py-8 gap-1">
            {["Home", "Layers", "Features", "About"].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                onClick={closeMenu}
                className="py-4 text-xl font-light text-white/80 hover:text-white border-b border-white/8 last:border-0 transition-colors"
              >
                {item}
              </a>
            ))}
          </nav>
          <div className="px-6 mt-4 flex flex-col gap-3">
            <ConnectWallet className="w-full" />
          </div>
        </div>
      )}
    </>
  )
}
