import { type Chain } from "viem"

export const coston2 = {
  id: 114,
  name: "Flare Coston2",
  nativeCurrency: { name: "Coston2 Flare", symbol: "C2FLR", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://coston2-api.flare.network/ext/C/rpc"] },
    public: { http: ["https://coston2-api.flare.network/ext/C/rpc"] },
  },
  blockExplorers: {
    default: { name: "Coston2 Explorer", url: "https://coston2-explorer.flare.network" },
  },
  testnet: true,
} as const satisfies Chain

export const coston = {
  id: 16,
  name: "Flare Coston",
  nativeCurrency: { name: "Coston Flare", symbol: "CFLR", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://coston-api.flare.network/ext/C/rpc"] },
    public: { http: ["https://coston-api.flare.network/ext/C/rpc"] },
  },
  blockExplorers: {
    default: { name: "Coston Explorer", url: "https://coston-explorer.flare.network" },
  },
  testnet: true,
} as const satisfies Chain

export const songbird = {
  id: 19,
  name: "Songbird",
  nativeCurrency: { name: "Songbird", symbol: "SGB", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://songbird-api.flare.network/ext/C/rpc"] },
    public: { http: ["https://songbird-api.flare.network/ext/C/rpc"] },
  },
  blockExplorers: {
    default: { name: "Songbird Explorer", url: "https://songbird-explorer.flare.network" },
  },
} as const satisfies Chain

export const flare = {
  id: 14,
  name: "Flare",
  nativeCurrency: { name: "Flare", symbol: "FLR", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://flare-api.flare.network/ext/C/rpc"] },
    public: { http: ["https://flare-api.flare.network/ext/C/rpc"] },
  },
  blockExplorers: {
    default: { name: "Flare Explorer", url: "https://flare-explorer.flare.network" },
  },
} as const satisfies Chain

export const SUPPORTED_CHAINS = [coston2, coston, songbird, flare] as const

export const CHAIN_NAMES: Record<number, string> = {
  114: "Coston2",
  16: "Coston",
  19: "Songbird",
  14: "Flare",
}
