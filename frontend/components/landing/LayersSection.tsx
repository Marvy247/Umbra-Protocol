"use client"

import { useEffect, useRef } from "react"

const layers = [
  {
    num: "01",
    title: "Bridge Contract",
    subtitle: "Cross-Chain Transfer Layer",
    tag: "Live",
    tagStyle: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    live: true,
    dim: false,
    desc: "Core bridge logic for initiating, completing, and cancelling cross-chain transfers. Supports both public and private modes with encrypted amount storage via Confidential Compute.",
  },
  {
    num: "02",
    title: "Privacy Pool",
    subtitle: "Private Liquidity Management",
    tag: "Live",
    tagStyle: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    live: true,
    dim: false,
    desc: "Liquidity providers deposit into encrypted pools. LP positions, sizes, and yields are hidden. The pool privately matches bridge transfers with liquidity while keeping all parties anonymous.",
  },
  {
    num: "03",
    title: "Confidential Compute",
    subtitle: "Flare Privacy Integration",
    tag: "Core",
    tagStyle: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
    live: true,
    dim: false,
    desc: "Deep integration with Flare's Confidential Compute. Encrypts/decrypts amounts, executes private LP matching, and verifies proofs — all impossible without Flare's unique privacy layer.",
  },
]

export function LayersSection() {
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view")
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 }
    )

    const items = sectionRef.current?.querySelectorAll(".reveal-item")
    items?.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <section id="layers" className="bg-black py-24 md:py-32">
      <style>{`
        .reveal-item {
          opacity: 0;
          transform: translateY(24px);
          transition: opacity 0.6s ease-out, transform 0.6s ease-out;
        }
        .reveal-item.in-view {
          opacity: 1;
          transform: translateY(0);
        }
        .reveal-item:nth-child(2) { transition-delay: 0.08s; }
        .reveal-item:nth-child(3) { transition-delay: 0.16s; }
        .reveal-item:nth-child(4) { transition-delay: 0.24s; }
      `}</style>

      <div ref={sectionRef} className="container mx-auto px-8 max-w-5xl">
        <div className="reveal-item mb-16">
          <p className="text-xs font-mono text-purple-400/70 tracking-[0.2em] uppercase mb-5">
            / Architecture
          </p>
          <h2 className="text-5xl md:text-6xl font-light text-white tracking-tight">
            Three Layers of Privacy
          </h2>
        </div>

        <div className="divide-y divide-white/[0.08]">
          {layers.map((layer) => (
            <div
              key={layer.num}
              className={`reveal-item group py-10 flex items-start gap-8 transition-opacity duration-300 ${
                layer.dim ? "opacity-60 hover:opacity-100" : ""
              }`}
            >
              <span className="text-xs font-mono text-purple-400 mt-1.5 w-8 shrink-0">
                {layer.num}
              </span>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap mb-2">
                  <h3 className="text-2xl md:text-3xl font-light text-white">
                    {layer.title}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full border ${layer.tagStyle}`}
                  >
                    {layer.live && (
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                    )}
                    {layer.tag}
                  </span>
                </div>
                <p className="text-white/40 text-sm font-medium tracking-wide mb-3">
                  {layer.subtitle}
                </p>
                <p className="text-white/30 text-sm leading-relaxed max-w-2xl">
                  {layer.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
