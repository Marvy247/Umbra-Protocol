import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { formatUnits } from 'viem'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function fmtUnits(value: bigint, decimals = 6, maxFrac = 2): string {
  if (value === 0n) return "0"
  const num = Number(formatUnits(value, decimals))
  if (!isFinite(num)) return formatUnits(value, decimals)
  if (num >= 1e9) {
    return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(num)
  }
  if (num < 0.000001 && num > 0) return "<0.000001"
  const [int, frac = ""] = formatUnits(value, decimals).split(".")
  const trimmed = frac.slice(0, maxFrac).replace(/0+$/, "")
  return trimmed ? `${Number(int).toLocaleString("en-US")}.${trimmed}` : Number(int).toLocaleString("en-US")
}

