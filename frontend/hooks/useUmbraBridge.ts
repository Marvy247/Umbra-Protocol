"use client"

import { useCallback, useState } from "react"
import { useWriteContract, useReadContract, useWaitForTransactionReceipt, useAccount } from "wagmi"
import { parseUnits, keccak256, encodePacked, type Address } from "viem"
import { BRIDGE_ABI, getContractAddress } from "@/lib/contracts"
import { toast } from "sonner"

export function useUmbraBridge() {
  const { chainId } = useAccount()
  const { writeContract, data: hash, isPending, error: writeError } = useWriteContract()
  const [txError, setTxError] = useState<string | null>(null)

  const bridgeAddress: Address = chainId ? getContractAddress(chainId, "umbraBridge") : "0x"

  const initiateBridge = useCallback(
    async (token: Address, amount: string, destChainId: number, recipient: Address, isPrivate: boolean, decimals = 18) => {
      setTxError(null)
      if (!chainId) { const e = "No chain connected"; setTxError(e); toast.error(e); throw new Error(e) }
      const invalid = (addr: Address) => !addr || addr === "0x"
      if (invalid(bridgeAddress)) { const e = `Bridge not deployed on this network (wallet chainId: ${chainId})`; setTxError(e); toast.error(e); throw new Error(e) }
      if (invalid(token)) { const e = "Token not available on the selected source chain"; setTxError(e); toast.error(e); throw new Error(e) }
      if (!recipient || recipient === "0x") { const e = "Invalid recipient address"; setTxError(e); toast.error(e); throw new Error(e) }
      const parsed = parseUnits(amount, decimals)
      const fee = (parsed * BigInt(30)) / BigInt(10000)
      try {
        const result = await writeContract({
          address: bridgeAddress,
          abi: BRIDGE_ABI,
          functionName: "initiateBridge",
          args: [token, parsed, BigInt(destChainId), recipient, isPrivate],
          value: fee as any,
        })
        toast.success("Bridge initiated — confirm in wallet")
        return result
      } catch (e: any) {
        const msg = e?.shortMessage ?? e?.message ?? "Transaction rejected"
        setTxError(msg)
        toast.error(msg)
        throw e
      }
    },
    [chainId, bridgeAddress, writeContract],
  )

  const initiateBridgePrivate = useCallback(
    async (token: Address, amount: string, destChainId: number, recipient: Address, decimals = 18) => {
      setTxError(null)
      if (!chainId) { const e = "No chain connected"; setTxError(e); toast.error(e); throw new Error(e) }
      const invalid = (addr: Address) => !addr || addr === "0x"
      if (invalid(bridgeAddress)) { const e = `Bridge not deployed on this network (wallet chainId: ${chainId})`; setTxError(e); toast.error(e); throw new Error(e) }
      if (invalid(token)) { const e = "Token not available on the selected source chain"; setTxError(e); toast.error(e); throw new Error(e) }
      if (!recipient || recipient === "0x") { const e = "Invalid recipient address"; setTxError(e); toast.error(e); throw new Error(e) }
      const secret = `0x${Array.from(crypto.getRandomValues(new Uint8Array(32)))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")}` as `0x${string}`
      const commitment = keccak256(encodePacked(["bytes32", "address"], [secret, recipient]))
      const parsed = parseUnits(amount, decimals)
      const fee = (parsed * BigInt(30)) / BigInt(10000)
      try {
        const result = await writeContract({
          address: bridgeAddress,
          abi: BRIDGE_ABI,
          functionName: "initiateBridgePrivate",
          args: [token, parsed, BigInt(destChainId), commitment],
          value: fee as any,
        })
        toast.success("Bridge initiated — confirm in wallet")
        return { result, secret, commitment }
      } catch (e: any) {
        const msg = e?.shortMessage ?? e?.message ?? "Transaction rejected"
        setTxError(msg)
        toast.error(msg)
        throw e
      }
    },
    [chainId, bridgeAddress, writeContract],
  )

  const claimTransfer = useCallback(
    async (transferId: `0x${string}`, secret: `0x${string}`, recipient: Address) => {
      setTxError(null)
      try {
        return await writeContract({
          address: bridgeAddress,
          abi: BRIDGE_ABI,
          functionName: "claimTransfer",
          args: [transferId, secret, recipient],
        })
      } catch (e: any) {
        const msg = e?.shortMessage ?? e?.message ?? "Claim failed"
        setTxError(msg)
        toast.error(msg)
        throw e
      }
    },
    [bridgeAddress, writeContract],
  )

  const completeTransfer = useCallback(
    async (transferId: `0x${string}`, proof: `0x${string}`) => {
      setTxError(null)
      try {
        return await writeContract({
          address: bridgeAddress,
          abi: BRIDGE_ABI,
          functionName: "completeTransfer",
          args: [transferId, proof],
        })
      } catch (e: any) {
        const msg = e?.shortMessage ?? e?.message ?? "Transaction failed"
        setTxError(msg)
        toast.error(msg)
        throw e
      }
    },
    [bridgeAddress, writeContract],
  )

  const cancelTransfer = useCallback(
    async (transferId: `0x${string}`) => {
      setTxError(null)
      try {
        return await writeContract({
          address: bridgeAddress,
          abi: BRIDGE_ABI,
          functionName: "cancelTransfer",
          args: [transferId],
        })
      } catch (e: any) {
        const msg = e?.shortMessage ?? e?.message ?? "Cancellation failed"
        setTxError(msg)
        toast.error(msg)
        throw e
      }
    },
    [bridgeAddress, writeContract],
  )

  const { data: receipt, isLoading: isConfirming } = useWaitForTransactionReceipt({ hash })

  return {
    initiateBridge,
    initiateBridgePrivate,
    claimTransfer,
    completeTransfer,
    cancelTransfer,
    hash,
    isPending,
    isConfirming,
    receipt,
    error: txError ?? writeError?.message ?? null,
  }
}

export function useBridgeTransfer(transferId: `0x${string}` | undefined) {
  const { chainId } = useAccount()
  const bridgeAddress: Address = chainId ? getContractAddress(chainId, "umbraBridge") : "0x"

  const { data: transfer, isLoading, error } = useReadContract({
    address: bridgeAddress,
    abi: BRIDGE_ABI,
    functionName: "getTransfer",
    args: transferId ? [transferId] : undefined,
    query: { enabled: !!transferId },
  })

  return { transfer, isLoading, error }
}
