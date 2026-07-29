"use client"

import { useRef } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { Shield, Eye, Ship, BarChart3 } from "lucide-react"

const features = [
  {
    num: "01",
    icon: Shield,
    title: "Encrypted Amounts",
    desc: "Transfer amounts are encrypted using Flare's Confidential Compute — only the intended recipient can see the value. MEV bots and front-runners are completely blind to your transaction.",
  },
  {
    num: "02",
    icon: Eye,
    title: "Private Destinations",
    desc: "Recipient addresses remain hidden until settlement. No more exposing your wallet on public explorers. Your counterparty is known only to the protocol.",
  },
  {
    num: "03",
    icon: Ship,
    title: "Hidden Liquidity Pools",
    desc: "Liquidity providers can deposit privately. LP positions, sizes, and yields are encrypted — protecting institutional and whale strategies from competitors.",
  },
  {
    num: "04",
    icon: BarChart3,
    title: "MEV-Resistant Bridging",
    desc: "Front-running, sandwich attacks, and mempool snooping are impossible. With encrypted intents and private matching, your bridge transactions are truly protected.",
  },
]

export function FeaturesSection() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  })

  const headerY = useTransform(scrollYProgress, [0, 0.1], [30, 0])
  const headerOp = useTransform(scrollYProgress, [0, 0.1], [0, 1])

  const y0 = useTransform(scrollYProgress, [0.04, 0.18], [45, 0])
  const op0 = useTransform(scrollYProgress, [0.04, 0.18], [0, 1])

  const y1 = useTransform(scrollYProgress, [0.22, 0.36], [45, 0])
  const op1 = useTransform(scrollYProgress, [0.22, 0.36], [0, 1])

  const y2 = useTransform(scrollYProgress, [0.42, 0.56], [45, 0])
  const op2 = useTransform(scrollYProgress, [0.42, 0.56], [0, 1])

  const y3 = useTransform(scrollYProgress, [0.62, 0.76], [45, 0])
  const op3 = useTransform(scrollYProgress, [0.62, 0.76], [0, 1])

  const itemStyles = [
    { y: y0, opacity: op0 },
    { y: y1, opacity: op1 },
    { y: y2, opacity: op2 },
    { y: y3, opacity: op3 },
  ]

  return (
    <div ref={containerRef} id="features" className="relative h-[450vh] bg-[#08050e]">
      <div className="sticky top-0 h-screen flex flex-col justify-center px-8 md:px-16 lg:px-24 overflow-hidden">
        <div className="max-w-5xl w-full mx-auto">
          <motion.div style={{ y: headerY, opacity: headerOp }} className="mb-12">
            <p className="text-xs font-mono text-purple-400/70 tracking-[0.2em] uppercase mb-5">
              / Privacy Features
            </p>
            <h2 className="text-5xl md:text-6xl font-light text-white tracking-tight">
              Beyond Transparent Bridges
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {features.map((feature, i) => (
              <motion.div
                key={feature.num}
                style={itemStyles[i]}
                className="group relative"
              >
                <div className="flex items-start gap-6 p-8 rounded-2xl border border-white/8 hover:border-purple-500/30 bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-500">
                  <div className="shrink-0">
                    <span className="text-xs font-mono text-white/20 block mb-4">{feature.num}</span>
                    <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center group-hover:bg-purple-500/20 transition-colors duration-300">
                      <feature.icon className="w-5 h-5 text-purple-400" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-light text-white mb-3">{feature.title}</h3>
                    <p className="text-white/35 text-sm leading-relaxed">{feature.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
