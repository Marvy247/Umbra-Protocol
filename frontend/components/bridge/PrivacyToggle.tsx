"use client"

import { motion } from "framer-motion"
import { Shield, Eye, Lock } from "lucide-react"

interface PrivacyToggleProps {
  enabled: boolean
  onChange: (val: boolean) => void
}

export function PrivacyToggle({ enabled, onChange }: PrivacyToggleProps) {
  return (
    <div className="space-y-2">
      <label className="text-xs text-white/50 font-medium">Privacy Mode</label>
      <button
        onClick={() => onChange(!enabled)}
        className={`relative w-full flex items-center justify-between p-4 rounded-xl border transition-all duration-300 ${
          enabled
            ? "bg-purple-500/15 border-purple-500/30"
            : "bg-white/[0.04] border-white/[0.08] hover:bg-white/[0.06]"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
            enabled ? "bg-purple-500/20" : "bg-white/[0.06]"
          }`}>
            {enabled ? (
              <Lock className="w-5 h-5 text-purple-400" />
            ) : (
              <Eye className="w-5 h-5 text-white/30" />
            )}
          </div>
          <div className="text-left">
            <p className={`text-sm font-medium ${enabled ? "text-purple-300" : "text-white/60"}`}>
              {enabled ? "Private Transfer" : "Public Transfer"}
            </p>
            <p className="text-xs text-white/30 mt-0.5">
              {enabled
                ? "Amount & destination encrypted via Flare Confidential Compute"
                : "Amount visible on public explorer"}
            </p>
          </div>
        </div>

        <motion.div
          animate={{ backgroundColor: enabled ? "rgb(124,58,237)" : "rgba(255,255,255,0.1)" }}
          className="w-12 h-7 rounded-full flex items-center px-1 transition-colors"
          style={{ backgroundColor: enabled ? "rgb(124,58,237)" : "rgba(255,255,255,0.1)" }}
        >
          <motion.div
            animate={{ x: enabled ? 20 : 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="w-5 h-5 rounded-full bg-white shadow-sm"
          />
        </motion.div>

        {enabled && (
          <div className="absolute -top-2 -right-2">
            <Shield className="w-4 h-4 text-purple-400" />
          </div>
        )}
      </button>
      {enabled && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs text-purple-400/60 flex items-center gap-1.5"
        >
          <Lock className="w-3 h-3" />
          MEV protection active — your transaction is private
        </motion.p>
      )}
    </div>
  )
}
