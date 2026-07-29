"use client"

import { useAccount, useConnect, useDisconnect, useBalance } from "wagmi"
import { useCallback } from "react"

export function useWallet() {
  const { address, isConnected, chainId, connector } = useAccount()
  const { connect, connectors, isPending } = useConnect()
  const { disconnect } = useDisconnect()
  const { data: balance } = useBalance({ address })

  const connectWallet = useCallback(() => {
    const injected = connectors.find((c) => c.name === "Injected" || c.id === "injected")
    if (injected) connect({ connector: injected })
  }, [connectors, connect])

  const disconnectWallet = useCallback(() => {
    disconnect()
  }, [disconnect])

  return {
    address,
    isConnected,
    chainId,
    connector,
    balance,
    connectWallet,
    disconnectWallet,
    isConnecting: isPending,
  }
}
