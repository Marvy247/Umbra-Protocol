'use client'

import { useAccount } from "wagmi"
import { motion } from "framer-motion"
import { Shield, Wallet, TrendingUp, ArrowRightLeft, Lock, ArrowRight, Loader2 } from "lucide-react"
import Link from "next/link"
import { Skeleton, SkeletonCard } from "@/components/ui/skeleton"

export function DashboardOverview() {
  const { address, isConnected, chainId, isConnecting } = useAccount()

  if (isConnecting) return (
    <div className="space-y-8">
      <Skeleton className="h-8 w-48 rounded-xl" />
      <Skeleton className="h-6 w-64 rounded-xl" />
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        <div className="lg:col-span-2"><SkeletonCard /></div>
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </div>
  )

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-start justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Umbra Dashboard
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            {isConnected
              ? `Connected: ${address?.slice(0, 6)}...${address?.slice(-4)}`
              : "Connect your wallet to get started"}
          </p>
        </div>
        {chainId && (
          <span className="text-xs text-purple-400 bg-purple-500/10 px-3 py-1.5 rounded-full border border-purple-500/20">
            Chain ID: {chainId}
          </span>
        )}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-2 relative overflow-hidden rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/[0.12] via-purple-500/[0.06] to-transparent backdrop-blur-xl p-7"
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <Shield className="w-4 h-4 text-purple-400" />
              </div>
              <p className="text-xs text-purple-400/80 font-semibold uppercase tracking-wider">Privacy Savings</p>
            </div>
            <p className="text-5xl font-black text-white mt-2 tracking-tight">
              $12,400
            </p>
            <div className="flex items-center gap-2 mt-4">
              <span className="inline-flex items-center gap-1.5 text-xs text-purple-400/70 font-medium">
                <TrendingUp className="w-3.5 h-3.5" />
                Estimated MEV savings
              </span>
              <span className="w-1 h-1 rounded-full bg-purple-500/30" />
              <span className="text-xs text-purple-400/50">Per transaction</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl p-6 hover:border-purple-500/20 hover:bg-white/[0.06] transition-all duration-300"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Bridged</p>
          </div>
          <p className="text-3xl font-black text-white tracking-tight">$2.4M</p>
          <p className="text-xs text-slate-600 mt-2">Total volume bridged privately</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl p-6 hover:border-purple-500/20 hover:bg-white/[0.06] transition-all duration-300"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-purple-400" />
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">LPs</p>
          </div>
          <p className="text-3xl font-black text-white tracking-tight">8</p>
          <p className="text-xs text-slate-600 mt-2">Active liquidity providers</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-2 rounded-2xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-white">Quick Actions</h2>
              <p className="text-xs text-slate-500 mt-0.5">Get started with Umbra</p>
            </div>
          </div>

          <div className="space-y-2">
            {[
              { label: "Bridge Assets", detail: "Send tokens privately across chains", icon: ArrowRightLeft, href: "/bridge" },
              { label: "Provide Liquidity", detail: "Earn fees as a private LP", icon: Wallet, href: "/liquidity" },
              { label: "Privacy Overview", detail: "See your MEV protection stats", icon: Lock, href: "#" },
            ].map((item, idx) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Link
                  href={item.href}
                  className="flex items-center justify-between p-4 rounded-xl border border-white/[0.06] bg-white/[0.02] hover:border-purple-500/20 hover:bg-purple-500/[0.04] transition-all duration-200 group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/20 flex items-center justify-center backdrop-blur-xl">
                      <item.icon className="w-4 h-4 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-200">{item.label}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{item.detail}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-purple-400 transition-colors" />
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl p-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <Shield className="w-4 h-4 text-purple-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Privacy Status</h2>
              <p className="text-xs text-slate-500">Flare Confidential Compute</p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="relative overflow-hidden rounded-xl border border-purple-500/20 bg-gradient-to-br from-purple-500/[0.12] to-purple-500/[0.04] p-5">
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl" />
              <div className="relative z-10">
                <p className="text-xs text-purple-400/70 font-semibold uppercase tracking-wider mb-2">Protection</p>
                <p className="text-5xl font-black text-purple-400">100%</p>
                <p className="text-xs text-purple-400/60 mt-2">MEV-proof on every private tx</p>
              </div>
            </div>

            {[
              { label: "Encryption", value: "Active", color: "text-emerald-400" },
              { label: "Private Match", value: "Enabled", color: "text-emerald-400" },
              { label: "Network", value: !isConnected ? "Disconnected" : chainId ? `Chain ${chainId}` : "Switching...", color: isConnected && chainId ? "text-emerald-400" : "text-amber-400" },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between py-2">
                <span className="text-sm text-slate-400">{item.label}</span>
                <span className={`text-sm font-medium ${item.color} flex items-center gap-1.5`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-2xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl p-6"
      >
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
            <ArrowRightLeft className="w-4 h-4 text-purple-400" />
          </div>
          <h2 className="text-lg font-bold text-white">How Umbra Works</h2>
        </div>
        <p className="text-slate-400 text-sm mb-4">
          Umbra Protocol uses Flare Confidential Compute to encrypt bridge amounts, hide recipient addresses, 
          and protect against MEV attacks — making it the first truly private cross-chain bridge.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { step: 1, title: "Bridge", desc: "Initiate a private transfer with encrypted amounts" },
            { step: 2, title: "Match", desc: "LP matched privately via Confidential Compute" },
            { step: 3, title: "Settle", desc: "Assets released to destination — data stays hidden" },
          ].map(({ step, title, desc }) => (
            <div
              key={step}
              className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 transition-all hover:border-purple-500/20 hover:bg-white/[0.04]"
            >
              <span className="text-xs font-mono text-purple-400 mb-2 block">{`0${step}`}</span>
              <h3 className="font-semibold text-sm text-slate-300 mb-1">{title}</h3>
              <p className="text-xs text-slate-600">{desc}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
