"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence, useInView } from "framer-motion"
import { CheckCircle, Shield, Eye, Lock, ArrowRight } from "lucide-react"

const steps = [
  {
    id: 0,
    label: "Public Bridge",
    icon: Eye,
    content: {
      title: "Public Bridge — Everything Visible",
      body: (
        <div className="space-y-4">
          {[
            { label: "Sender", value: "0x7a3f...4e9c" },
            { label: "Amount", value: "$5,000,000.00", highlight: true },
            { label: "Destination", value: "0x1b2e...8f3a" },
            { label: "Token", value: "USDC" },
          ].map((row, i) => (
            <motion.div
              key={row.label}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.12, ease: "easeOut" }}
              className="flex items-center justify-between py-2.5 border-b border-white/8 last:border-0"
            >
              <span className="text-white/50 text-sm">{row.label}</span>
              <span className={`text-sm font-medium ${row.highlight ? "text-red-400 font-mono" : "text-white"}`}>
                {row.value}
              </span>
            </motion.div>
          ))}
          <div className="mt-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
            <p className="text-red-400 text-xs flex items-center gap-2">
              <Eye className="w-3.5 h-3.5" />
              Exposed to MEV bots — $12,400 at risk of front-running
            </p>
          </div>
        </div>
      ),
    },
  },
  {
    id: 1,
    label: "Umbra Bridge",
    icon: Shield,
    content: {
      title: "Umbra Bridge — Fully Private",
      body: (
        <div className="space-y-4">
          {[
            { label: "Sender", value: "0x7a3f...4e9c" },
            { label: "Amount", value: "••••••••••", highlight: true },
            { label: "Destination", value: "••••••••••" },
            { label: "Token", value: "USDC" },
          ].map((row, i) => (
            <motion.div
              key={row.label}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.12, ease: "easeOut" }}
              className="flex items-center justify-between py-2.5 border-b border-white/8 last:border-0"
            >
              <span className="text-white/50 text-sm">{row.label}</span>
              <span className={`text-sm font-medium ${row.highlight ? "text-purple-400 font-mono" : "text-white"}`}>
                {row.value}
              </span>
            </motion.div>
          ))}
          <div className="mt-2 p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
            <p className="text-purple-400 text-xs flex items-center gap-2">
              <Lock className="w-3.5 h-3.5" />
              Encrypted via Flare Confidential Compute — MEV protection active
            </p>
          </div>
        </div>
      ),
    },
  },
  {
    id: 2,
    label: "Savings",
    icon: CheckCircle,
    content: {
      title: "Privacy Savings Counter",
      body: (
        <div className="flex flex-col items-center justify-center py-4 gap-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="w-16 h-16 rounded-full bg-purple-500/20 flex items-center justify-center"
          >
            <Shield className="w-8 h-8 text-purple-400" />
          </motion.div>
          <div className="text-center">
            <p className="text-3xl font-light text-white mb-1">
              $12,400
            </p>
            <p className="text-white/40 text-sm">Estimated MEV savings per transaction</p>
          </div>
          <div className="w-full rounded-xl bg-white/[0.03] border border-white/8 px-4 py-3 mt-2">
            <p className="text-xs font-mono text-purple-400/60 text-center">
              Protected by Flare Confidential Compute
            </p>
          </div>
        </div>
      ),
    },
  },
  {
    id: 3,
    label: "Summary",
    icon: Lock,
    content: {
      title: "Why Umbra Wins",
      body: (
        <div className="space-y-3">
          {[
            { label: "Transaction Visibility", public: "Fully Exposed", private: "Encrypted" },
            { label: "MEV Protection", public: "None", private: "Active" },
            { label: "Amount Privacy", public: "Public", private: "Hidden" },
            { label: "Destination Privacy", public: "Visible", private: "Hidden" },
            { label: "LP Privacy", public: "Public", private: "Encrypted" },
          ].map((row, i) => (
            <motion.div
              key={row.label}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.12, ease: "easeOut" }}
              className="flex items-center justify-between py-2.5 border-b border-white/8 last:border-0 gap-4"
            >
              <span className="text-white/50 text-sm min-w-[120px]">{row.label}</span>
              <div className="flex items-center gap-3">
                <span className="text-red-400 text-xs">{row.public}</span>
                <ArrowRight className="w-3 h-3 text-white/30" />
                <span className="text-purple-400 text-xs font-medium">{row.private}</span>
              </div>
            </motion.div>
          ))}
        </div>
      ),
    },
  },
]

export function DemoSection() {
  const [activeStep, setActiveStep] = useState(0)
  const sectionRef = useRef<HTMLDivElement>(null)
  const inView = useInView(sectionRef, { once: true, margin: "-200px" })
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!inView) return
    timerRef.current = setTimeout(() => {
      setActiveStep((s) => (s + 1) % steps.length)
    }, 3500)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [activeStep, inView])

  const step = steps[activeStep]

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative py-32 overflow-hidden"
      style={{
        background: "linear-gradient(180deg, #3b2082 0%, #2d1b69 50%, #1a0f3a 100%)",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 50% 40% at 50% 80%, rgba(124,58,237,0.07) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 container mx-auto px-8 max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="text-center mb-16"
        >
          <p className="text-xs font-mono text-purple-400/70 tracking-[0.2em] uppercase mb-5">
            / Side-by-Side Comparison
          </p>
          <h2 className="text-4xl md:text-5xl font-light text-white tracking-tight">
            Public vs Private
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="max-w-lg mx-auto"
        >
          <div className="flex gap-2 mb-6 p-1.5 bg-black/20 rounded-2xl border border-white/8">
            {steps.map((s, i) => (
              <button
                key={s.id}
                onClick={() => {
                  if (timerRef.current) clearTimeout(timerRef.current)
                  setActiveStep(i)
                }}
                className={`relative flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-medium transition-all duration-300 ${
                  activeStep === i
                    ? "bg-white/10 text-white shadow-sm"
                    : "text-white/30 hover:text-white/60"
                }`}
              >
                {i < activeStep && (
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0" />
                )}
                <span className="hidden sm:inline">{s.label}</span>
                <span className="sm:hidden">{i + 1}</span>
              </button>
            ))}
          </div>

          <div className="h-0.5 bg-white/8 rounded-full mb-8 overflow-hidden">
            <motion.div
              className="h-full bg-purple-400 rounded-full"
              animate={{ width: `${((activeStep + 1) / steps.length) * 100}%` }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            />
          </div>

          <div className="bg-black/30 border border-white/10 rounded-2xl p-6 backdrop-blur-sm min-h-[280px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    step.id === 0 ? "bg-red-500/15" : "bg-purple-500/15"
                  }`}>
                    <step.icon className={`w-4 h-4 ${
                      step.id === 0 ? "text-red-400" : "text-purple-400"
                    }`} />
                  </div>
                  <h3 className="text-white font-medium">{step.content.title}</h3>
                </div>
                {step.content.body}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-between mt-6">
            <button
              onClick={() => {
                if (timerRef.current) clearTimeout(timerRef.current)
                setActiveStep((s) => Math.max(0, s - 1))
              }}
              disabled={activeStep === 0}
              className="text-xs text-white/30 hover:text-white/60 disabled:opacity-0 transition-all duration-200"
            >
              ← Previous
            </button>
            <div className="flex gap-1.5">
              {steps.map((_, i) => (
                <button
                  key={i}
                  onClick={() => {
                    if (timerRef.current) clearTimeout(timerRef.current)
                    setActiveStep(i)
                  }}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === activeStep ? "bg-purple-400 w-4" : "bg-white/20 w-1.5"
                  }`}
                />
              ))}
            </div>
            <button
              onClick={() => {
                if (timerRef.current) clearTimeout(timerRef.current)
                setActiveStep((s) => Math.min(steps.length - 1, s + 1))
              }}
              disabled={activeStep === steps.length - 1}
              className="text-xs text-white/30 hover:text-white/60 disabled:opacity-0 transition-all duration-200 flex items-center gap-1"
            >
              Next <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
