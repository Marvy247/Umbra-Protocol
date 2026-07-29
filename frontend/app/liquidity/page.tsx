"use client"

import { motion } from "framer-motion"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { AddLiquidityForm } from "@/components/liquidity/AddLiquidityForm"
import { RemoveLiquidityForm } from "@/components/liquidity/RemoveLiquidityForm"
import { LPPositionCard } from "@/components/liquidity/LPPositionCard"
import { AppLayout } from "@/components/app-layout"
import { ErrorBoundary } from "@/components/error-boundary"
import { Droplets, Users } from "lucide-react"

export default function LiquidityPage() {
  return (
    <AppLayout>
      <div className="container mx-auto px-5 py-16 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 bg-white/[0.08] border border-white/15 rounded-full px-3.5 py-1.5 text-xs text-white/70 mb-6">
            <Droplets className="w-3.5 h-3.5 text-cyan-400" />
            Liquidity Pool
          </div>
          <h1 className="text-4xl md:text-5xl font-light text-white tracking-tight mb-4">
            Privacy Pool
          </h1>
          <p className="text-white/40 text-sm max-w-md mx-auto">
            Provide liquidity privately. Your position size and earnings are encrypted.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 backdrop-blur-xl"
            >
              <ErrorBoundary>
              <Tabs defaultValue="add" className="w-full">
                <TabsList className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl p-1 mb-6">
                  <TabsTrigger
                    value="add"
                    className="flex-1 data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-300 text-white/50 text-sm rounded-lg py-2"
                  >
                    Add Liquidity
                  </TabsTrigger>
                  <TabsTrigger
                    value="remove"
                    className="flex-1 data-[state=active]:bg-red-500/20 data-[state=active]:text-red-300 text-white/50 text-sm rounded-lg py-2"
                  >
                    Remove Liquidity
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="add">
                  <AddLiquidityForm />
                </TabsContent>
                <TabsContent value="remove">
                  <RemoveLiquidityForm />
                </TabsContent>
              </Tabs>
              </ErrorBoundary>
            </motion.div>
          </div>

          <div className="space-y-4">
            <LPPositionCard />

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-5 backdrop-blur-xl"
            >
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-cyan-400" />
                LP Benefits
              </h3>
              <ul className="space-y-2.5 text-xs text-white/40">
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-0.5">•</span>
                  Earn fees from every bridge transfer
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-0.5">•</span>
                  Private LP positions — size hidden from competitors
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-0.5">•</span>
                  Full control — withdraw anytime
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
