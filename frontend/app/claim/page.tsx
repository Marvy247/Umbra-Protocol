"use client"

import { Suspense, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useAccount, useSwitchChain } from "wagmi"
import { motion } from "framer-motion"
import { Lock, ShieldCheck, Wallet } from "lucide-react"
import { ConnectWallet } from "@/components/wallet/ConnectWallet"
import { useUmbraBridge, useBridgeTransfer } from "@/hooks/useUmbraBridge"
import { CHAIN_NAMES } from "@/lib/web3/chains"

export default function ClaimPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-white/40 text-sm">Loading…</div>}>
      <ClaimContent />
    </Suspense>
  )
}

function ClaimContent() {
  const params = useSearchParams()
  const transferId = (params.get("transferId") as `0x${string}`) || undefined
  const secret = (params.get("secret") as `0x${string}`) || undefined
  const chain = params.get("chain") ? Number(params.get("chain")) : undefined

  const { address, isConnected, chainId } = useAccount()
  const { switchChain } = useSwitchChain()
  const { claimTransfer, hash, isPending, isConfirming, receipt, error } = useUmbraBridge()
  const { transfer, isLoading: transferLoading } = useBridgeTransfer(transferId)
  const [claimed, setClaimed] = useState(false)

  const transferStatus = useMemo(() => {
    if (!transfer) return null
    return Number((transfer as { status?: bigint }).status ?? 0)
  }, [transfer])

  const statusLabel = {
    0: "Pending",
    1: "Processing",
    2: "Completed",
    3: "Cancelled",
    4: "Refunded",
  }[transferStatus ?? -1]

  const handleClaim = async () => {
    if (!address || !secret || !transferId) return
    if (chain && chainId !== chain) {
      await switchChain({ chainId: chain })
      return
    }
    await claimTransfer(transferId, secret, address)
    setClaimed(true)
  }

  const txState = error ? "error" : isPending ? "pending" : isConfirming ? "confirming" : receipt && claimed ? "success" : "idle"

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-6"
      >
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-purple-600/20 border border-purple-500/30 mb-3">
            <Lock className="w-6 h-6 text-purple-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">Claim Private Transfer</h1>
          <p className="text-sm text-white/50">
            Your funds are held confidentially by the Umbra bridge. Reveal them with your secret.
          </p>
        </div>

        <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 space-y-4 backdrop-blur-xl">
          {!transferId || !secret ? (
            <div className="text-center py-8 space-y-3">
              <p className="text-sm text-white/50">Missing claim parameters.</p>
              <p className="text-xs text-white/30">This link should include a transferId and secret.</p>
              <p className="text-xs text-white/20 bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2 font-mono break-all">
                /claim?transferId=0x…&secret=0x…
              </p>
              <p className="text-xs text-white/20">
                Initiate a private transfer on the Bridge page and copy its claim link to claim here.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white/40">Transfer ID</span>
                  <code className="text-white/60 font-mono text-[10px] truncate ml-3">{transferId.slice(0, 18)}…</code>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white/40">Chain</span>
                  <span className="text-white/60">{chain ? CHAIN_NAMES[chain] ?? `Chain ${chain}` : "—"}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white/40">Status</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      transferStatus === 2
                        ? "bg-emerald-500/20 text-emerald-300"
                        : transferStatus === 0
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-white/10 text-white/50"
                    }`}
                  >
                    {transferLoading ? "Loading…" : statusLabel ?? "Unknown"}
                  </span>
                </div>
                {transferStatus === 2 && (
                  <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 text-xs text-emerald-300">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    This transfer has already been completed.
                  </div>
                )}
                {transferStatus === 0 && chain && chainId !== chain && (
                  <div className="flex items-center gap-2 rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-2 text-xs text-amber-300">
                    <Wallet className="w-4 h-4 shrink-0" />
                    Switch to {CHAIN_NAMES[chain] ?? `chain ${chain}`} to claim.
                  </div>
                )}
              </div>

              {!isConnected ? (
                <ConnectWallet className="w-full justify-center py-3" />
              ) : (
                <>
                  {transferStatus === 0 && (
                    <button
                      onClick={handleClaim}
                      disabled={isPending || (chain !== undefined && chainId !== chain)}
                      className="w-full bg-gradient-to-r from-purple-700 to-purple-600 hover:from-purple-600 hover:to-purple-500 text-white font-semibold text-sm px-6 py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-purple-900/30 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {isPending
                        ? "Confirm in Wallet…"
                        : chain && chainId !== chain
                          ? `Switch to ${CHAIN_NAMES[chain] ?? "Correct Chain"}`
                          : "Claim to My Wallet"}
                    </button>
                  )}
                  {(txState === "success" || transferStatus === 2) && (
                    <div className="text-center py-2">
                      <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                      <p className="text-sm font-semibold text-emerald-300">Claimed!</p>
                      <p className="text-xs text-white/40 mt-1">Funds sent confidentially to your wallet.</p>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>

        <p className="text-center text-[11px] text-white/30">
          Powered by Flare Confidential Compute — the amount is decrypted only at claim time.
        </p>
      </motion.div>
    </div>
  )
}
