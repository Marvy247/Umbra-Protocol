"use client"

import { useEffect, useRef, useState } from "react"
import { useAccount } from "wagmi"
import { createPublicClient, http, parseAbi, type Address } from "viem"
import { Activity, ExternalLink } from "lucide-react"
import { getContractAddress } from "@/lib/contracts"
import { CHAIN_NAMES } from "@/lib/web3/chains"

const RPC_URLS: Record<number, string> = {
  114: "https://coston2-api.flare.network/ext/C/rpc",
  16: "https://coston-api.flare.network/ext/C/rpc",
}

const EXPLORERS: Record<number, string> = {
  114: "https://coston2-explorer.flare.network/tx/",
  16: "https://coston-explorer.flare.network/tx/",
}

const INITIATED_ABI = parseAbi([
  "event BridgeInitiated(bytes32 indexed transferId, address indexed sender, address token, uint256 destChainId, bool isPrivate, uint256 timestamp)",
])

const CURSOR_KEY = "umbra_feed_cursor"
const MAX_SCAN = 1500n
const CHUNK = 30n
const POLL_MS = 10_000

interface FeedItem {
  transferId: `0x${string}`
  sender: Address
  isPrivate: boolean
  destChainId: number
  timestamp: number
  chainId: number
  hash: `0x${string}`
}

export function ActivityFeed({ limit = 8 }: { limit?: number }) {
  const { chainId } = useAccount()
  const [items, setItems] = useState<FeedItem[]>([])
  const [loading, setLoading] = useState(true)
  const seen = useRef<Set<string>>(new Set())

  useEffect(() => {
    let cancelled = false
    const chains = [114, 16]

    const loadCursor = (c: number) => {
      try {
        return BigInt(localStorage.getItem(`${CURSOR_KEY}_${c}`) ?? "0")
      } catch {
        return 0n
      }
    }
    const saveCursor = (c: number, block: bigint) => {
      try {
        localStorage.setItem(`${CURSOR_KEY}_${c}`, block.toString())
      } catch {}
    }

    const fetchAll = async () => {
      const fresh: FeedItem[] = []
      await Promise.all(
        chains.map(async (c) => {
          const bridge = getContractAddress(c, "umbraBridge")
          if (bridge === "0x") return
          try {
            const pc = createPublicClient({
              transport: http(RPC_URLS[c], { timeout: 20_000 }),
            })
            const head = await pc.getBlockNumber()
            const cursor = loadCursor(c)
            let from = cursor > 0n ? cursor + 1n : head - MAX_SCAN
            if (from > head) return
            if (head - from > MAX_SCAN) from = head - MAX_SCAN

            const chunks: bigint[] = []
            for (let s = from; s <= head; s += CHUNK) chunks.push(s)
            const batches = await Promise.all(
              chunks.map(async (s) => {
                const e = s + CHUNK - 1n > head ? head : s + CHUNK - 1n
                return pc.getLogs({
                  address: bridge,
                  event: INITIATED_ABI[0],
                  fromBlock: s,
                  toBlock: e,
                })
              }),
            )
            for (const logs of batches) {
              for (const l of logs) {
                const { transferId, sender, isPrivate, destChainId } = l.args
                if (!transferId || !sender) continue
                const key = `${c}-${transferId}`
                if (seen.current.has(key)) continue
                seen.current.add(key)
                fresh.push({
                  transferId,
                  sender,
                  isPrivate: !!isPrivate,
                  destChainId: Number(destChainId),
                  timestamp: Number(l.args.timestamp ?? 0),
                  chainId: c,
                  hash: l.transactionHash,
                })
              }
            }
            saveCursor(c, head)
          } catch {
            // RPC hiccup — skip this chain
          }
        }),
      )
      if (fresh.length > 0) {
        setItems((prev) => {
          const merged = [...fresh, ...prev].sort((a, b) => b.timestamp - a.timestamp)
          return merged.slice(0, limit)
        })
      }
      if (!cancelled) setLoading(false)
    }

    fetchAll()
    const interval = setInterval(fetchAll, POLL_MS)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [limit, chainId])

  return (
    <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-5 backdrop-blur-xl">
      <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
        <Activity className="w-4 h-4 text-cyan-400" />
        Live Bridge Activity
        <span className="ml-auto flex items-center gap-1.5 text-[10px] text-emerald-400 font-normal">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          LIVE
        </span>
      </h3>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-10 rounded-xl bg-white/[0.04] animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="text-xs text-white/30 text-center py-6">No transfers yet — be the first!</p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => (
            <a
              key={`${item.chainId}-${item.transferId}`}
              href={`${EXPLORERS[item.chainId]}${item.hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-xl bg-white/[0.03] border border-white/[0.06] px-3.5 py-2.5 hover:border-purple-500/30 hover:bg-white/[0.05] transition-all group"
            >
              <div
                className={`shrink-0 w-2 h-2 rounded-full ${
                  item.isPrivate ? "bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.8)]" : "bg-cyan-400"
                }`}
                title={item.isPrivate ? "Private transfer" : "Public transfer"}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-white/80">
                    {item.isPrivate ? "Private" : "Public"} transfer
                  </span>
                  <span className="text-[10px] text-white/30">·</span>
                  <span className="text-[10px] text-white/40">{CHAIN_NAMES[item.chainId] ?? item.chainId}</span>
                  <span className="text-[10px] text-white/30">→</span>
                  <span className="text-[10px] text-white/40">{CHAIN_NAMES[item.destChainId] ?? item.destChainId}</span>
                </div>
                <div className="text-[10px] text-white/30 font-mono mt-0.5 truncate">
                  {item.isPrivate ? (
                    <>
                      sender {item.sender.slice(0, 8)}…{item.sender.slice(-4)} · amount encrypted
                    </>
                  ) : (
                    <>
                      {item.sender.slice(0, 8)}…{item.sender.slice(-4)} → relayed by Umbra bot
                    </>
                  )}
                </div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-white/20 group-hover:text-white/50 shrink-0" />
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
