"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Loader2, CheckCircle, XCircle, ExternalLink } from "lucide-react"
import { useAccount } from "wagmi"
import { CHAIN_NAMES } from "@/lib/web3/chains"

type TxState = "idle" | "pending" | "confirming" | "success" | "error"

interface TransactionStatusProps {
  state: TxState
  hash?: string
  error?: string
  onRetry?: () => void
}

const EXPLORERS: Record<number, string> = {
  114: "https://coston2-explorer.flare.network/tx",
  19: "https://songbird-explorer.flare.network/tx",
  14: "https://flare-explorer.flare.network/tx",
}

export function TransactionStatus({ state, hash, error, onRetry }: TransactionStatusProps) {
  const { chainId } = useAccount()
  if (state === "idle") return null

  const explorerUrl = chainId && hash ? `${EXPLORERS[chainId] ?? ""}/${hash}` : null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.97 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl p-4 space-y-3"
      >
        <div className="flex items-center gap-3">
          {state === "pending" && <Loader2 className="w-5 h-5 animate-spin text-purple-400" />}
          {state === "confirming" && <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />}
          {state === "success" && <CheckCircle className="w-5 h-5 text-green-400" />}
          {state === "error" && <XCircle className="w-5 h-5 text-red-400" />}
          <div className="flex-1 min-w-0">
            <p className="text-sm text-white font-medium">
              {state === "pending" && "Waiting for approval"}
              {state === "confirming" && "Confirming transaction"}
              {state === "success" && "Transaction confirmed"}
              {state === "error" && "Transaction failed"}
            </p>
            <p className="text-xs text-white/40 truncate">
              {state === "pending" && "Confirm the transaction in your wallet"}
              {state === "confirming" && "Waiting for block confirmation"}
              {state === "success" && "Your bridge transfer is being processed"}
              {state === "error" && (error || "An unexpected error occurred")}
            </p>
          </div>
        </div>

        {hash && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-white/30 font-mono">
              <span>Tx:</span>
              <span>{hash.slice(0, 10)}...{hash.slice(-6)}</span>
            </div>
            {explorerUrl && (
              <a
                href={explorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 transition-colors"
              >
                View on {chainId ? CHAIN_NAMES[chainId] : "explorer"}
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        )}

        {state === "success" && (
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 2, ease: "easeInOut" }}
            className="h-0.5 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full"
          />
        )}

        {state === "error" && onRetry && (
          <button
            onClick={onRetry}
            className="w-full text-xs text-purple-400 hover:text-purple-300 py-2 transition-colors"
          >
            Try again
          </button>
        )}
      </motion.div>
    </AnimatePresence>
  )
}
