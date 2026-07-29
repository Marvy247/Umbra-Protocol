"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { usePrivacyPool } from "@/hooks/usePrivacyPool"
import { getTokenAddress } from "@/lib/contracts/addresses"
import { AmountInput } from "@/components/bridge/AmountInput"
import { ConnectWallet } from "@/components/wallet/ConnectWallet"
import { useAccount } from "wagmi"

export function RemoveLiquidityForm() {
  const { isConnected, chainId } = useAccount()
  const { removeLiquidity, isPending, isConfirming, receipt } = usePrivacyPool()
  const usdcAddress = chainId ? getTokenAddress(chainId, "usdc") : "0x"
  const [shares, setShares] = useState("")

  const txState = isPending ? "pending" : isConfirming ? "confirming" : receipt ? "success" : "idle"

  const handleRemove = async () => {
    if (!shares) return
    try {
      await removeLiquidity(usdcAddress, shares)
      setShares("")
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="space-y-5">
      <AmountInput
        label="LP Shares to Remove"
        value={shares}
        onChange={setShares}
        symbol="Shares"
      />

      {isConnected ? (
        <button
          onClick={handleRemove}
          disabled={!shares || isPending}
          className="w-full bg-gradient-to-r from-red-700/80 to-red-600/80 hover:from-red-600 hover:to-red-500 text-white font-semibold text-sm px-6 py-3.5 rounded-xl transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isPending ? "Confirm..." : "Remove Liquidity"}
        </button>
      ) : (
        <ConnectWallet className="w-full justify-center py-3.5" />
      )}

      {txState === "success" && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-green-400/70 text-center">
          Liquidity removed successfully
        </motion.p>
      )}
    </div>
  )
}
