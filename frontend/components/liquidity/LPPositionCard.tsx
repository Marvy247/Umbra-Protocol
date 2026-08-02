"use client"

import { useAccount } from "wagmi"
import type { Address } from "viem"
import { motion } from "framer-motion"
import { Wallet, Lock, TrendingUp, Gift } from "lucide-react"
import { useReadContract } from "wagmi"
import { POOL_ABI, getContractAddress } from "@/lib/contracts"
import { getTokenAddress } from "@/lib/contracts/addresses"
import { usePrivacyPool } from "@/hooks/usePrivacyPool"
import { cn, fmtUnits } from "@/lib/utils"
import { SkeletonCard } from "@/components/ui/skeleton"

const USDC_DECIMALS = 6

export function LPPositionCard() {
  const { address, chainId, isConnected } = useAccount()
  const poolAddress = chainId ? getContractAddress(chainId, "privacyPool") : "0x"
  const usdcAddress = chainId ? getTokenAddress(chainId, "usdc") : "0x"
  const { claimFees, isPending } = usePrivacyPool()

  const { data: position, isLoading: posLoading } = useReadContract({
    address: poolAddress,
    abi: POOL_ABI,
    functionName: "getLPPosition",
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 8000 },
  })

  const { data: available, isLoading: liqLoading } = useReadContract({
    address: poolAddress,
    abi: POOL_ABI,
    functionName: "getAvailableLiquidity",
    args: [usdcAddress],
    query: { refetchInterval: 8000 },
  })

  if (!isConnected) {
    return (
      <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 backdrop-blur-xl text-center">
        <Wallet className="w-8 h-8 text-white/20 mx-auto mb-3" />
        <p className="text-sm text-white/40">Connect wallet to view your LP position</p>
      </div>
    )
  }

  if (posLoading || liqLoading) return <SkeletonCard />

  const pos = position as { shares: bigint; amountDeposited: bigint; feesEarned: bigint; depositTimestamp: bigint; isPrivate: boolean } | undefined
  const availableLiq = available as bigint | undefined

  if (!pos || pos.shares === 0n) {
    return (
      <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 backdrop-blur-xl text-center">
        <Wallet className="w-8 h-8 text-purple-400/30 mx-auto mb-3" />
        <p className="text-sm text-white/40">No LP position yet</p>
        <p className="text-xs text-white/20 mt-1">Add liquidity above to start earning fees</p>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 backdrop-blur-xl space-y-5"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Wallet className="w-4 h-4 text-purple-400" />
          Your LP Position
        </h3>
        {pos.isPrivate && (
          <span className="inline-flex items-center gap-1 text-xs text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20">
            <Lock className="w-3 h-3" />
            Private
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 min-w-0">
        <div className="bg-white/[0.04] rounded-xl p-4 min-w-0">
          <p className="text-xs text-white/40 mb-1">Shares</p>
          <p className="text-lg font-semibold text-white truncate" title={fmtUnits(pos.shares, USDC_DECIMALS, 6)}>{fmtUnits(pos.shares, USDC_DECIMALS)}</p>
        </div>
        <div className="bg-white/[0.04] rounded-xl p-4 min-w-0">
          <p className="text-xs text-white/40 mb-1">Deposited</p>
          <p className="text-lg font-semibold text-white truncate" title={fmtUnits(pos.amountDeposited, USDC_DECIMALS, 6)}>{fmtUnits(pos.amountDeposited, USDC_DECIMALS)} USDC</p>
        </div>
        <div className="bg-white/[0.04] rounded-xl p-4 min-w-0">
          <p className="text-xs text-white/40 mb-1">Fees Earned</p>
          <p className="text-lg font-semibold text-white truncate" title={fmtUnits(pos.feesEarned, USDC_DECIMALS, 6)}>{fmtUnits(pos.feesEarned, USDC_DECIMALS)} USDC</p>
        </div>
        <div className="bg-white/[0.04] rounded-xl p-4 min-w-0">
          <p className="text-xs text-white/40 mb-1">Pool Liquidity</p>
          <p className="text-lg font-semibold text-white truncate" title={availableLiq ? fmtUnits(availableLiq, USDC_DECIMALS, 6) : "0"}>{availableLiq ? fmtUnits(availableLiq, USDC_DECIMALS) : "0"} USDC</p>
        </div>
      </div>

      {pos.feesEarned > 0n && (
        <button
          onClick={claimFees}
          disabled={isPending}
          className="w-full flex items-center justify-center gap-2 text-sm font-medium text-purple-400 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 rounded-xl py-3 transition-all duration-200 disabled:opacity-40"
        >
          <Gift className="w-4 h-4" />
          {isPending ? "Claiming..." : "Claim Fees"}
        </button>
      )}

      {pos.shares > 0n && (
        <div className="pt-1">
          <p className="text-xs text-white/30 flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3 text-purple-400" />
            Deposited {new Date(Number(pos.depositTimestamp) * 1000).toLocaleDateString()}
          </p>
        </div>
      )}
    </motion.div>
  )
}
