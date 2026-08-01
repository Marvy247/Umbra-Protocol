export interface TokenInfo {
  symbol: string
  name: string
  decimals: number
  address: `0x${string}`
}

export const CONTRACT_ADDRESSES: Record<number, {
  umbraBridge: string;
  privacyPool: string;
  confidentialCompute: string;
  usdc?: string;
  usdt0?: string;
  fxrp?: string;
}> = {
  114: {
    umbraBridge: process.env.NEXT_PUBLIC_BRIDGE_114 ?? "",
    privacyPool: process.env.NEXT_PUBLIC_POOL_114 ?? "",
    confidentialCompute: process.env.NEXT_PUBLIC_CC_114 ?? "",
    usdc: process.env.NEXT_PUBLIC_USDC_114 ?? "",
    usdt0: process.env.NEXT_PUBLIC_USDT0_114 ?? "",
    fxrp: process.env.NEXT_PUBLIC_FXRP_114 ?? "",
  },
  16: {
    umbraBridge: process.env.NEXT_PUBLIC_BRIDGE_16 ?? "",
    privacyPool: process.env.NEXT_PUBLIC_POOL_16 ?? "",
    confidentialCompute: process.env.NEXT_PUBLIC_CC_16 ?? "",
    usdc: process.env.NEXT_PUBLIC_USDC_16 ?? "",
  },
  14: {
    umbraBridge: process.env.NEXT_PUBLIC_BRIDGE_14 ?? "",
    privacyPool: process.env.NEXT_PUBLIC_POOL_14 ?? "",
    confidentialCompute: process.env.NEXT_PUBLIC_CC_14 ?? "",
    usdc: process.env.NEXT_PUBLIC_USDC_14 ?? "",
  },
}

export function getContractAddress(chainId: number, contract: "umbraBridge" | "privacyPool" | "confidentialCompute"): `0x${string}` {
  const addr = CONTRACT_ADDRESSES[chainId]?.[contract]
  if (!addr) return "0x"
  return addr as `0x${string}`
}

export const TOKEN_SYMBOLS = ["USDC", "USDT0", "FXRP"] as const
export type TokenSymbol = (typeof TOKEN_SYMBOLS)[number]

const TOKEN_META: Record<TokenSymbol, { name: string; decimals: number }> = {
  USDC: { name: "USD Coin", decimals: 6 },
  USDT0: { name: "Tether USD 0", decimals: 6 },
  FXRP: { name: "Flare XRP", decimals: 6 },
}

export function getTokenAddress(chainId: number, token: TokenSymbol | Lowercase<TokenSymbol> = "USDC"): `0x${string}` {
  const key = (token.toUpperCase() as TokenSymbol).toLowerCase() as "usdc" | "usdt0" | "fxrp"
  const addr = CONTRACT_ADDRESSES[chainId]?.[key]
  if (!addr) return "0x"
  return addr as `0x${string}`
}

export function getTokenInfo(chainId: number, token: TokenSymbol): TokenInfo {
  const meta = TOKEN_META[token]
  return { symbol: token, name: meta.name, decimals: meta.decimals, address: getTokenAddress(chainId, token) }
}
