"use client"

import { useEffect, useMemo, useState } from "react"
import { useAccount, useReadContract, useWaitForTransactionReceipt, useWriteContract } from "wagmi"
import { parseUnits, parseAbiItem, decodeEventLog, type Address } from "viem"
import { motion } from "framer-motion"
import { Lock, Eye, Check, Coins, Layers, ShieldCheck, CalendarClock } from "lucide-react"
import { ConnectWallet } from "@/components/wallet/ConnectWallet"
import { AmountInput } from "@/components/bridge/AmountInput"
import { usePrivacyPool } from "@/hooks/usePrivacyPool"
import { useTokenBalance } from "@/hooks/useTokenBalance"
import { getContractAddress, getTokenAddress } from "@/lib/contracts/addresses"
import { ERC20_ABI } from "@/lib/contracts"
import { toast } from "sonner"
import { cn, fmtUnits } from "@/lib/utils"

export function AddLiquidityForm() {
  const { address, isConnected, chainId } = useAccount()
  const { addLiquidity, isPending, isConfirming, receipt } = usePrivacyPool()
  const usdcAddress = chainId ? getTokenAddress(chainId, "usdc") : "0x"
  const poolAddress = chainId ? getContractAddress(chainId, "privacyPool") : "0x"
  const { balance } = useTokenBalance(usdcAddress)

  const [amount, setAmount] = useState("")
  const [isPrivate, setIsPrivate] = useState(false)

  const parsed = useMemo(() => (amount ? parseUnits(amount, 6) : 0n), [amount])

  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: usdcAddress,
    abi: ERC20_ABI,
    functionName: "allowance",
    args: address && poolAddress ? [address, poolAddress] : undefined,
    query: { enabled: !!address && !!poolAddress && usdcAddress !== "0x" },
  })

  const needsApproval = parsed > 0n && (allowance as bigint | undefined) !== undefined && (allowance as bigint) < parsed
  const { writeContract: approve, data: approveHash, isPending: isApproving } = useWriteContract()
  const { data: approveReceipt } = useWaitForTransactionReceipt({ hash: approveHash })

  useEffect(() => {
    if (approveReceipt) refetchAllowance()
  }, [approveReceipt, refetchAllowance])

  const txState = isPending ? "pending" : isConfirming ? "confirming" : receipt ? "success" : "idle"
  const showApprove = needsApproval && approveReceipt === undefined

  const depositResult = useMemo(() => {
    if (!receipt || receipt.status !== "success") return null
    const poolLog = [...receipt.logs].reverse().find((l) => l.address?.toLowerCase() === poolAddress.toLowerCase())
    if (!poolLog) return null
    try {
      const item = parseAbiItem(
        "event LiquidityAdded(address provider, address token, uint256 amount, uint256 shares, bool isPrivate, uint256 timestamp)",
      )
      const { args } = decodeEventLog({ abi: [item], data: poolLog.data, topics: poolLog.topics })
      return {
        amount: args.amount as bigint,
        shares: args.shares as bigint,
        isPrivate: args.isPrivate as boolean,
        timestamp: args.timestamp as bigint,
      }
    } catch {
      return null
    }
  }, [receipt, poolAddress])

  const handleAdd = async () => {
    if (!amount) return
    try {
      if (needsApproval && approveReceipt === undefined) {
        await approve({ address: usdcAddress, abi: ERC20_ABI, functionName: "approve", args: [poolAddress, parsed] })
        toast.success("Approval sent — confirm in wallet")
        return
      }
      await addLiquidity(usdcAddress, amount, isPrivate)
      setAmount("")
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="space-y-5">
      <AmountInput
        label="Deposit Amount"
        value={amount}
        onChange={setAmount}
        symbol="USDC"
        max={balance}
      />

      <div className="space-y-2">
        <label className="text-xs text-white/50 font-medium">LP Visibility</label>
        <div className="flex gap-2">
          <button
            onClick={() => setIsPrivate(false)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 border",
              !isPrivate
                ? "bg-white/[0.06] border-white/15 text-white"
                : "bg-white/[0.03] border-white/[0.06] text-white/40 hover:bg-white/[0.05]",
            )}
          >
            <Eye className="w-4 h-4" />
            Public LP
          </button>
          <button
            onClick={() => setIsPrivate(true)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 border",
              isPrivate
                ? "bg-purple-500/15 border-purple-500/30 text-purple-300"
                : "bg-white/[0.03] border-white/[0.06] text-white/40 hover:bg-white/[0.05]",
            )}
          >
            <Lock className="w-4 h-4" />
            Private LP
          </button>
        </div>
      </div>

      {isConnected ? (
        showApprove ? (
          <button
            onClick={handleAdd}
            disabled={!amount || isApproving}
            className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-semibold text-sm px-6 py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-amber-900/30 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isApproving ? "Confirm..." : <><Check className="w-4 h-4" /> Approve USDC first</>}
          </button>
        ) : (
          <button
            onClick={handleAdd}
            disabled={!amount || isPending}
            className="w-full bg-gradient-to-r from-purple-700 to-purple-600 hover:from-purple-600 hover:to-purple-500 text-white font-semibold text-sm px-6 py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-purple-900/30 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isPending ? "Confirm..." : "Add Liquidity"}
          </button>
        )
      ) : (
        <ConnectWallet className="w-full justify-center py-3.5" />
      )}

      {depositResult && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-green-500/[0.06] border border-green-500/25 rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-green-400" />
            <p className="text-sm font-semibold text-green-300">Liquidity added successfully</p>
          </div>
          <div className="grid grid-cols-2 gap-3 min-w-0">
            <div className="bg-white/[0.04] rounded-xl p-3.5 min-w-0">
              <p className="text-[11px] text-white/40 mb-1 flex items-center gap-1"><Coins className="w-3 h-3" /> Deposited</p>
              <p className="text-base font-semibold text-white truncate" title={fmtUnits(depositResult.amount, 6, 6)}>{fmtUnits(depositResult.amount, 6)} USDC</p>
            </div>
            <div className="bg-white/[0.04] rounded-xl p-3.5 min-w-0">
              <p className="text-[11px] text-white/40 mb-1 flex items-center gap-1"><Layers className="w-3 h-3" /> Shares Received</p>
              <p className="text-base font-semibold text-white truncate" title={fmtUnits(depositResult.shares, 6, 6)}>{fmtUnits(depositResult.shares, 6)}</p>
            </div>
            <div className="bg-white/[0.04] rounded-xl p-3.5 min-w-0">
              <p className="text-[11px] text-white/40 mb-1">Visibility</p>
              <p className="text-base font-semibold text-white flex items-center gap-1.5 truncate">
                {depositResult.isPrivate ? <><Lock className="w-3.5 h-3.5 text-purple-400" /> Private</> : <><Eye className="w-3.5 h-3.5 text-cyan-400" /> Public</>}
              </p>
            </div>
            <div className="bg-white/[0.04] rounded-xl p-3.5 min-w-0">
              <p className="text-[11px] text-white/40 mb-1 flex items-center gap-1"><CalendarClock className="w-3 h-3" /> Deposited On</p>
              <p className="text-base font-semibold text-white truncate">{new Date(Number(depositResult.timestamp) * 1000).toLocaleDateString()}</p>
            </div>
          </div>
          <p className="text-[11px] text-green-400/60 text-center">Your updated position is shown in the "Your LP Position" card</p>
        </motion.div>
      )}

      {txState === "success" && !depositResult && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-green-400/70 text-center">
          Liquidity added successfully
        </motion.p>
      )}
    </div>
  )
}
