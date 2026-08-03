"use client"

import { useEffect, useMemo, useState } from "react"
import { useAccount, useReadContract, useSwitchChain, useWaitForTransactionReceipt, useWriteContract } from "wagmi"
import { parseUnits, type Address } from "viem"
import { motion } from "framer-motion"
import { ArrowDown, Droplets, Wallet, Copy, Check, Lock, AlertTriangle } from "lucide-react"
import { ConnectWallet } from "@/components/wallet/ConnectWallet"
import { ChainSelector } from "./ChainSelector"
import { AmountInput } from "./AmountInput"
import { PrivacyToggle } from "./PrivacyToggle"
import { TransactionStatus } from "./TransactionStatus"
import { useUmbraBridge } from "@/hooks/useUmbraBridge"
import { CHAIN_NAMES } from "@/lib/web3/chains"
import { getContractAddress, getTokenAddress, getTokenInfo, TOKEN_SYMBOLS, type TokenSymbol } from "@/lib/contracts/addresses"
import { ERC20_ABI } from "@/lib/contracts"
import { toast } from "sonner"

const DEPLOYED_CHAINS = [114, 16] as const

export function BridgeForm() {
  const { address, isConnected, chainId } = useAccount()
  const { switchChain, isPending: isSwitching } = useSwitchChain()
  const { initiateBridge, initiateBridgePrivate, hash, isPending, isConfirming, receipt, error } = useUmbraBridge()
  const [token, setToken] = useState<TokenSymbol>("USDC")
  const [sourceChain, setSourceChain] = useState(114)
  const [destChain, setDestChain] = useState(16)
  const tokenInfo = getTokenInfo(sourceChain, token)
  const usdcAddress = getTokenAddress(sourceChain, token) as Address
  const sourceBridge = getContractAddress(sourceChain, "umbraBridge")
  const [amount, setAmount] = useState("")
  const [recipient, setRecipient] = useState("")
  const [privacyEnabled, setPrivacyEnabled] = useState(true)
  const [claimSecret, setClaimSecret] = useState<`0x${string}` | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setToken((t) => (getTokenAddress(sourceChain, t) === "0x" ? "USDC" : t))
  }, [sourceChain])

  const parsedAmount = useMemo(() => (amount ? parseUnits(amount, tokenInfo.decimals) : 0n), [amount, tokenInfo.decimals])

  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: usdcAddress,
    abi: ERC20_ABI,
    functionName: "allowance",
    args: address && sourceBridge !== "0x" ? [address, sourceBridge] : undefined,
    query: { enabled: !!address && sourceBridge !== "0x" && usdcAddress !== "0x" },
  })

  const { writeContract: approve, data: approveHash, isPending: isApproving } = useWriteContract()
  const { data: approveReceipt } = useWaitForTransactionReceipt({ hash: approveHash })

  useEffect(() => {
    if (approveReceipt) refetchAllowance()
  }, [approveReceipt, refetchAllowance])

  const needsApproval = parsedAmount > 0n && (allowance as bigint | undefined) !== undefined && (allowance as bigint) < parsedAmount
  const showApprove = needsApproval && approveReceipt === undefined

  const wrongNetwork = isConnected && chainId !== undefined && chainId !== sourceChain

  const txState = error ? "error" : isPending ? "pending" : isConfirming ? "confirming" : receipt ? "success" : "idle"

  const bridgeAddr = chainId ? getContractAddress(chainId, "umbraBridge") : "0x"
  const BRIDGE_INITIATED_TOPIC = "0x33ef7dadae8b7657ec8939bb3bbfd723c9b5de21a4a7a89c037dca8e60b045ca"
  const transferIdFromReceipt = receipt
    ? receipt.logs?.find(
        (l) =>
          l.address?.toLowerCase() === bridgeAddr.toLowerCase() &&
          l.topics?.[0]?.toLowerCase() === BRIDGE_INITIATED_TOPIC,
      )?.topics?.[1]
    : undefined
  const claimLink = claimSecret && receipt && transferIdFromReceipt
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/claim?transferId=${transferIdFromReceipt}&secret=${claimSecret}&chain=${sourceChain}`
    : null

  const handleBridge = async () => {
    if (!address || !amount || !recipient) return
    if (chainId !== sourceChain) {
      await switchChain({ chainId: sourceChain })
      return
    }
    if (needsApproval && approveReceipt === undefined) {
      await approve({ address: usdcAddress, abi: ERC20_ABI, functionName: "approve", args: [sourceBridge, parsedAmount] })
      toast.success(`${token} approval sent — confirm in wallet`)
      return
    }
    if (privacyEnabled) {
      const { secret } = await initiateBridgePrivate(usdcAddress, amount, destChain, recipient as Address, tokenInfo.decimals)
      setClaimSecret(secret)
    } else {
      await initiateBridge(usdcAddress, amount, destChain, recipient as Address, false, tokenInfo.decimals)
    }
  }

  const copyClaimLink = async () => {
    if (!claimLink) return
    try {
      await navigator.clipboard.writeText(claimLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  const handleRetry = () => handleBridge()

  const swapChains = () => {
    setSourceChain(destChain)
    setDestChain(sourceChain)
  }

  const sameChain = sourceChain === destChain

  return (
    <div className="w-full max-w-lg mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 space-y-5 backdrop-blur-xl"
      >
        {wrongNetwork && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3"
          >
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-amber-300 font-medium">
                Connected to {CHAIN_NAMES[chainId!] ?? `chain ${chainId}`} — switch to{" "}
                {CHAIN_NAMES[sourceChain]} to bridge
              </p>
            </div>
            <button
              onClick={() => switchChain({ chainId: sourceChain })}
              disabled={isSwitching}
              className="shrink-0 text-[11px] font-semibold px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30 transition-colors disabled:opacity-50"
            >
              {isSwitching ? "Switching…" : "Switch now"}
            </button>
          </motion.div>
        )}

        <ChainSelector label="Source Chain" value={sourceChain} onChange={setSourceChain} chains={DEPLOYED_CHAINS} />

        <div className="relative flex justify-center py-1">
          <button
            onClick={swapChains}
            className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.12] flex items-center justify-center hover:bg-white/[0.1] transition-all group"
          >
            <ArrowDown className="w-4 h-4 text-white/40 group-hover:text-white/70 transition-colors" />
          </button>
        </div>

        <ChainSelector label="Destination Chain" value={destChain} onChange={setDestChain} chains={DEPLOYED_CHAINS} />

        <AmountInput
          label="Amount"
          value={amount}
          onChange={setAmount}
          symbol={tokenInfo.symbol}
          placeholder="0.00"
        />

        <div className="space-y-2">
          <label className="text-xs text-white/50 font-medium">Token</label>
          <div className="grid grid-cols-3 gap-2">
            {TOKEN_SYMBOLS.map((t) => {
              const available = getTokenAddress(sourceChain, t) !== "0x"
              const selected = token === t
              return (
                <button
                  key={t}
                  onClick={() => available && setToken(t)}
                  disabled={!available}
                  title={available ? undefined : `${t} not available on ${CHAIN_NAMES[sourceChain]}`}
                  className={`px-3 py-2 rounded-xl border text-sm font-medium transition-all ${
                    !available
                      ? "bg-white/[0.02] border-white/[0.05] text-white/20 cursor-not-allowed"
                      : selected
                        ? "bg-purple-600/20 border-purple-500/50 text-purple-300"
                        : "bg-white/[0.04] border-white/[0.08] text-white/50 hover:border-white/[0.16]"
                  }`}
                >
                  {t}
                </button>
              )
            })}
          </div>
          <div className="flex items-center justify-between pt-1">
            <a
              href="https://faucet.flare.network"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-purple-400 hover:text-purple-300 font-medium flex items-center gap-1.5"
            >
              <Droplets className="w-3.5 h-3.5" />
              Claim free {sourceChain === 16 ? "CFLR" : "USDT0 / FXRP"} from faucet
            </a>
            {sourceChain === 114 && (
              <button
                onClick={() => {
                  if (!tokenInfo.address || tokenInfo.address === "0x") return
                  const eth = (window as any).ethereum
                  if (!eth) return
                  eth
                    .request({
                      method: "wallet_watchAsset",
                      params: {
                        type: "ERC20",
                        options: {
                          address: tokenInfo.address,
                          symbol: tokenInfo.symbol,
                          decimals: tokenInfo.decimals,
                          name: tokenInfo.name,
                        },
                      },
                    })
                    .catch(() => {})
                }}
                className="text-xs text-white/40 hover:text-white/70 font-medium"
              >
                Add {tokenInfo.symbol} to wallet
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs text-white/50 font-medium">Recipient Address</label>
          <input
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="0x..."
            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-white text-sm font-mono placeholder:text-white/20 focus:outline-none focus:border-purple-500/40 focus:bg-white/[0.06] focus:ring-1 focus:ring-purple-500/20 transition-all"
          />
        </div>

        <PrivacyToggle enabled={privacyEnabled} onChange={setPrivacyEnabled} />

        <TransactionStatus state={txState} hash={hash} error={error ?? undefined} onRetry={handleRetry} />

        {claimLink && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-3"
          >
            <div className="flex items-center gap-2 text-emerald-300 text-sm font-semibold">
              <Lock className="w-4 h-4" />
              Privacy transfer created — share the claim link with your recipient
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 bg-black/30 rounded-lg px-3 py-2 text-[11px] text-white/60 font-mono truncate">
                {claimLink}
              </code>
              <button
                onClick={copyClaimLink}
                className="shrink-0 w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center hover:bg-emerald-500/30 transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4 text-emerald-300" />}
              </button>
            </div>
            <p className="text-[11px] text-emerald-300/50">
              The recipient claims with this link + their wallet — the amount stays encrypted until then.
            </p>
          </motion.div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="space-y-3"
      >
        {isConnected ? (
          showApprove ? (
            <button
              onClick={handleBridge}
              disabled={!amount || !recipient || isApproving || sameChain}
              className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-semibold text-sm px-6 py-4 rounded-xl transition-all duration-200 shadow-lg shadow-amber-900/30 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isApproving ? "Confirm in Wallet..." : `Approve ${token} first`}
            </button>
          ) : (
            <button
              onClick={handleBridge}
              disabled={!amount || !recipient || isPending || sameChain}
              className="w-full bg-gradient-to-r from-purple-700 to-purple-600 hover:from-purple-600 hover:to-purple-500 text-white font-semibold text-sm px-6 py-4 rounded-xl transition-all duration-200 shadow-lg shadow-purple-900/30 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isPending ? "Confirm in Wallet..." : "Bridge Assets"}
            </button>
          )
        ) : (
          <ConnectWallet className="w-full justify-center py-4" />
        )}

        {privacyEnabled && (
          <p className="text-xs text-purple-400/50 text-center flex items-center justify-center gap-1.5">
            <Wallet className="w-3 h-3" />
            Privacy enabled — your transfer is protected by Flare Confidential Compute
          </p>
        )}
      </motion.div>
    </div>
  )
}
