"use client"

import { useState, useRef, useEffect } from "react"
import { useWallet } from "@/hooks/useWallet"
import { CHAIN_NAMES } from "@/lib/web3/chains"
import { cn } from "@/lib/utils"
import { formatEther } from "viem"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, Copy, LogOut, Check } from "lucide-react"

function truncateAddress(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`
}

export function ConnectWallet({ className }: { className?: string }) {
  const { address, isConnected, chainId, balance, connectWallet, disconnectWallet, isConnecting } = useWallet()
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleCopy = async () => {
    if (!address) return
    await navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (isConnected && address) {
    return (
      <div ref={ref} className={cn("relative", className)}>
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.12] hover:border-purple-500/30 text-white text-sm font-medium px-3.5 py-2 rounded-xl transition-all duration-200"
        >
          <span className="w-2 h-2 rounded-full bg-green-400" />
          <span className="hidden sm:inline">{truncateAddress(address)}</span>
          <span className="sm:hidden">{address.slice(0, 4)}</span>
          <ChevronDown className={`w-3.5 h-3.5 text-white/40 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-0 top-full mt-2 w-72 rounded-2xl border border-white/[0.08] bg-[#1a1035]/95 backdrop-blur-xl p-3 shadow-xl shadow-black/40 z-50"
            >
              <div className="flex items-center gap-3 mb-3 pb-3 border-b border-white/[0.06]">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                  {address.slice(2, 4).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{truncateAddress(address)}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${chainId ? "bg-green-400" : "bg-amber-400"}`} />
                    <span className="text-xs text-white/40">{chainId ? CHAIN_NAMES[chainId] ?? `Chain ${chainId}` : "Disconnected"}</span>
                  </div>
                </div>
              </div>

              {balance && (
                <div className="flex items-center justify-between px-1 py-1.5 mb-2">
                  <span className="text-xs text-white/40">Balance</span>
                  <span className="text-sm font-medium text-white">{Number(formatEther(balance.value)).toFixed(4)} {balance.symbol}</span>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={handleCopy}
                  className="flex-1 flex items-center justify-center gap-1.5 text-xs text-white/50 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] rounded-lg py-2 transition-all"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied" : "Copy Address"}
                </button>
                <button
                  onClick={disconnectWallet}
                  className="flex-1 flex items-center justify-center gap-1.5 text-xs text-red-400/70 hover:text-red-400 bg-red-500/[0.06] hover:bg-red-500/[0.12] rounded-lg py-2 transition-all"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Disconnect
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }

  return (
    <button
      onClick={connectWallet}
      disabled={isConnecting}
      className={cn(
        "inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 text-white text-sm font-medium px-5 py-2 rounded-full transition-all duration-200 disabled:opacity-50",
        className,
      )}
    >
      {isConnecting ? "Connecting..." : "Connect Wallet"}
    </button>
  )
}
