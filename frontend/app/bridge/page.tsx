"use client"

import { motion } from "framer-motion"
import { BridgeForm } from "@/components/bridge/BridgeForm"
import { ActivityFeed } from "@/components/bridge/ActivityFeed"
import { AppLayout } from "@/components/app-layout"
import { ErrorBoundary } from "@/components/error-boundary"
import { Shield, ArrowRightLeft, Lock } from "lucide-react"

export default function BridgePage() {
  return (
    <AppLayout>
      <div className="container mx-auto px-5 py-16 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 bg-white/[0.08] border border-white/15 rounded-full px-3.5 py-1.5 text-xs text-white/70 mb-6">
            <Shield className="w-3.5 h-3.5 text-purple-400" />
            Umbra Bridge
          </div>
          <h1 className="text-4xl md:text-5xl font-light text-white tracking-tight mb-4">
            Private Cross-Chain Bridge
          </h1>
          <p className="text-white/40 text-sm max-w-md mx-auto">
            Bridge assets with encrypted amounts, private destinations, and built-in MEV protection.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2">
            <ErrorBoundary>
              <BridgeForm />
            </ErrorBoundary>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-5 backdrop-blur-xl">
              <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-purple-400" />
                Privacy Stats
              </h3>
              <div className="space-y-3">
                {[
                  { label: "Amount", public: "Visible", private: "Encrypted" },
                  { label: "Recipient", public: "Public", private: "Hidden" },
                  { label: "LP Position", public: "Exposed", private: "Private" },
                  { label: "MEV Risk", public: "High", private: "None" },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between py-1.5 text-xs">
                    <span className="text-white/40">{row.label}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-red-400/60">{row.public}</span>
                      <span className="text-white/20">→</span>
                      <span className="text-purple-400">{row.private}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-5 backdrop-blur-xl">
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <Lock className="w-4 h-4 text-cyan-400" />
                Security
              </h3>
              <ul className="space-y-2 text-xs text-white/40">
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-0.5">•</span>
                  Powered by Flare Confidential Compute
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-0.5">•</span>
                  OpenZeppelin audited patterns
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-0.5">•</span>
                  Non-custodial — you control your assets
                </li>
              </ul>
            </div>

            <ActivityFeed />
          </motion.div>
        </div>
      </div>
    </AppLayout>
  )
}
