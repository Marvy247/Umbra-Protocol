"use client"

import { useAccount, useBalance, useReadContract } from "wagmi"
import { formatEther, type Address } from "viem"

const ERC20_ABI = [
  { type: "function", name: "balanceOf", inputs: [{ type: "address" }], outputs: [{ type: "uint256" }], stateMutability: "view" },
  { type: "function", name: "decimals", inputs: [], outputs: [{ type: "uint8" }], stateMutability: "view" },
  { type: "function", name: "symbol", inputs: [], outputs: [{ type: "string" }], stateMutability: "view" },
] as const

export function useTokenBalance(token: Address) {
  const { address, chainId } = useAccount()

  const isNative = token === "0x" || !token
  const native = useBalance({ address, query: { enabled: isNative && !!address } })

  const { data: rawBalance, isLoading: tokenLoading } = useReadContract({
    abi: ERC20_ABI,
    address: isNative ? undefined : (token as `0x${string}`),
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !isNative && !!address },
  })

  const { data: decimals } = useReadContract({
    abi: ERC20_ABI,
    address: isNative ? undefined : (token as `0x${string}`),
    functionName: "decimals",
    query: { enabled: !isNative },
  })

  const { data: symbol } = useReadContract({
    abi: ERC20_ABI,
    address: isNative ? undefined : (token as `0x${string}`),
    functionName: "symbol",
    query: { enabled: !isNative },
  })

  const isLoading = isNative ? native.isLoading : tokenLoading
  const displayBalance = isNative
    ? native.data ? formatEther(native.data.value) : "0"
    : rawBalance && decimals !== undefined
      ? formatEther(rawBalance as bigint)
      : "0"

  return {
    balance: displayBalance,
    raw: isNative ? native.data?.value : rawBalance,
    isLoading,
    symbol: isNative ? native.data?.symbol ?? "FLR" : (symbol as string) ?? "TOKEN",
  }
}
