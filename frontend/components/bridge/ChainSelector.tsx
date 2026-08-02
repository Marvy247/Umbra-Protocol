"use client"

import { useAccount, useSwitchChain } from "wagmi"
import { SUPPORTED_CHAINS, CHAIN_NAMES } from "@/lib/web3/chains"
import { cn } from "@/lib/utils"

const CHAIN_ICONS: Record<number, string> = {
  114: "✦",
  16: "♧",
  19: "♢",
  14: "◇",
}

const CHAIN_COLORS: Record<number, string> = {
  114: "from-yellow-500/20 to-yellow-600/10 border-yellow-500/30 text-yellow-400",
  16: "from-sky-500/20 to-sky-600/10 border-sky-500/30 text-sky-400",
  19: "from-green-500/20 to-green-600/10 border-green-500/30 text-green-400",
  14: "from-red-500/20 to-red-600/10 border-red-500/30 text-red-400",
}

interface ChainSelectorProps {
  label: string
  value: number
  onChange: (chainId: number) => void
  chains?: readonly number[]
}

export function ChainSelector({ label, value, onChange, chains }: ChainSelectorProps) {
  const { chainId } = useAccount()
  const { switchChain } = useSwitchChain()

  const available = chains ? SUPPORTED_CHAINS.filter((c) => chains.includes(c.id)) : SUPPORTED_CHAINS

  const handleChainSwitch = (id: number) => {
    onChange(id)
    if (switchChain) switchChain({ chainId: id })
  }

  return (
    <div className="space-y-2">
      <label className="text-xs text-white/50 font-medium">{label}</label>
      <div className="flex gap-2">
        {available.map((chain) => {
          const isActive = value === chain.id
          const isCurrent = chainId === chain.id
          return (
            <button
              key={chain.id}
              onClick={() => handleChainSwitch(chain.id)}
              className={cn(
                "flex-1 flex flex-col items-center gap-1.5 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 relative overflow-hidden group",
                isActive
                  ? "bg-purple-500/20 border border-purple-500/30 text-purple-300 shadow-lg shadow-purple-500/10"
                  : "bg-white/[0.04] border border-white/[0.08] text-white/50 hover:bg-white/[0.06] hover:text-white/70",
              )}
            >
              {isCurrent && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              )}
              <span className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold bg-gradient-to-br border",
                isActive ? CHAIN_COLORS[chain.id] ?? "from-purple-500/20 to-purple-600/10 border-purple-500/30 text-purple-400"
                         : "from-white/5 to-white/[0.02] border-white/[0.06] text-white/30",
              )}>
                {chain.nativeCurrency.symbol.slice(0, 2)}
              </span>
              <span className="text-[11px] font-semibold">{CHAIN_NAMES[chain.id] ?? chain.name}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
