import Image from "next/image"
import { cn } from "@/lib/utils"

interface LogoProps {
  size?: "sm" | "md" | "lg"
  showText?: boolean
  className?: string
}

const sizes = {
  sm: { img: 32, text: "text-sm", sub: "text-[10px]" },
  md: { img: 44, text: "text-base", sub: "text-xs" },
  lg: { img: 52, text: "text-lg", sub: "text-sm" },
}

export function Logo({ size = "sm", showText = true, className }: LogoProps) {
  const s = sizes[size]
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <Image src="/umbra-logo.svg" alt="Umbra" width={s.img} height={s.img} className="rounded-lg shrink-0" />
      {showText && (
        <div className="leading-tight">
          <div className={cn("font-bold text-white tracking-tight", s.text)}>Umbra</div>
          <div className={cn("font-medium text-white/35 tracking-wider", s.sub)}>PROTOCOL</div>
        </div>
      )}
    </div>
  )
}
