"use client"

import { useCallback, useState } from "react"
import { useWriteContract, useReadContract, useWaitForTransactionReceipt, useAccount } from "wagmi"
import { parseUnits, type Address } from "viem"
import { POOL_ABI, getContractAddress } from "@/lib/contracts"
import { toast } from "sonner"

export function usePrivacyPool() {
  const { chainId } = useAccount()
  const { writeContract, data: hash, isPending, error: writeError } = useWriteContract()
  const [txError, setTxError] = useState<string | null>(null)
  const poolAddress = chainId ? getContractAddress(chainId, "privacyPool") : "0x"

  const addLiquidity = useCallback(
    async (token: Address, amount: string, isPrivate: boolean) => {
      setTxError(null)
      try {
        const result = await writeContract({
          address: poolAddress,
          abi: POOL_ABI,
          functionName: "addLiquidity",
          args: [token, parseUnits(amount, 6), isPrivate],
        })
        toast.success("Liquidity added — confirm in wallet")
        return result
      } catch (e: any) {
        const msg = e?.shortMessage ?? e?.message ?? "Transaction rejected"
        setTxError(msg)
        toast.error(msg)
        throw e
      }
    },
    [poolAddress, writeContract],
  )

  const removeLiquidity = useCallback(
    async (token: Address, shares: string) => {
      setTxError(null)
      try {
        const result = await writeContract({
          address: poolAddress,
          abi: POOL_ABI,
          functionName: "removeLiquidity",
          args: [token, parseUnits(shares, 6)],
        })
        toast.success("Liquidity removed")
        return result
      } catch (e: any) {
        const msg = e?.shortMessage ?? e?.message ?? "Removal failed"
        setTxError(msg)
        toast.error(msg)
        throw e
      }
    },
    [poolAddress, writeContract],
  )

  const claimFees = useCallback(async () => {
    setTxError(null)
    try {
      const result = await writeContract({
        address: poolAddress,
        abi: POOL_ABI,
        functionName: "claimFees",
      })
      toast.success("Fees claimed")
      return result
    } catch (e: any) {
      const msg = e?.shortMessage ?? e?.message ?? "Claim failed"
      setTxError(msg)
      toast.error(msg)
      throw e
    }
  }, [poolAddress, writeContract])

  const { data: receipt, isLoading: isConfirming } = useWaitForTransactionReceipt({ hash })

  return { addLiquidity, removeLiquidity, claimFees, hash, isPending, isConfirming, receipt, error: txError ?? writeError?.message ?? null }
}

export function usePoolLiquidity(token: Address | undefined) {
  const { chainId } = useAccount()
  const poolAddress = chainId ? getContractAddress(chainId, "privacyPool") : "0x"

  const { data: available, isLoading: availLoading } = useReadContract({
    address: poolAddress,
    abi: POOL_ABI,
    functionName: "getAvailableLiquidity",
    args: token ? [token] : undefined,
    query: { enabled: !!token },
  })

  const { data: total, isLoading: totalLoading } = useReadContract({
    address: poolAddress,
    abi: POOL_ABI,
    functionName: "getTotalLiquidity",
    args: token ? [token] : undefined,
    query: { enabled: !!token },
  })

  return { available: available as bigint | undefined, total: total as bigint | undefined, isLoading: availLoading || totalLoading }
}
