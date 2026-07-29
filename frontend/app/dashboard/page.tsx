'use client'

import { Suspense } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard-layout"
import { DashboardOverview } from "@/components/dashboard-overview"
import { ArrowRightLeft, Droplets, LayoutDashboard, Shield, Settings } from "lucide-react"

const navItems = [
  { id: "overview", name: "Overview", icon: LayoutDashboard },
  { id: "bridge", name: "Bridge", icon: ArrowRightLeft },
  { id: "liquidity", name: "Liquidity", icon: Droplets },
  { id: "privacy", name: "Privacy", icon: Shield },
  { id: "settings", name: "Settings", icon: Settings },
]

function DashboardContent() {
  const router = useRouter()

  const handleNavigate = (tab: string) => {
    if (tab === "bridge") router.push("/bridge")
    else if (tab === "liquidity") router.push("/liquidity")
    else if (tab === "privacy" || tab === "settings") {
      // Future pages — stay on dashboard for now
    }
  }

  return (
    <DashboardLayout sidebarItems={navItems} onNavigate={handleNavigate}>
      <DashboardOverview />
    </DashboardLayout>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="dark min-h-screen bg-dashboard flex items-center justify-center">
        <div className="animate-pulse text-slate-400">Loading dashboard...</div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  )
}