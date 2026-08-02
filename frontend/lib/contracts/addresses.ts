export interface TokenInfo {
  symbol: string
  name: string
  decimals: number
  address: `0x${string}`
}

const ZERO = "0x0000000000000000000000000000000000000000"

export const CONTRACT_ADDRESSES: Record<number, {
  umbraBridge: string;
  privacyPool: string;
  confidentialCompute: string;
  usdc?: string;
  usdt0?: string;
  fxrp?: string;
}> = {
  114: {
    umbraBridge: process.env.NEXT_PUBLIC_BRIDGE_114 ?? "0x3aa78d46c03be6a0e58ff0d3e83a6d8ff0a56903",
    privacyPool: process.env.NEXT_PUBLIC_POOL_114 ?? "0xaA5685419dBd36d93dD4627da89B8f94c39399C4",
    confidentialCompute: process.env.NEXT_PUBLIC_CC_114 ?? "0x391926D40EF9d7e94f5656c4d0A8698714ff20Af",
    usdc: process.env.NEXT_PUBLIC_USDC_114 ?? "0xe377Cb5aAB782315eF5bDa4ABA1be953a7156925",
    usdt0: process.env.NEXT_PUBLIC_USDT0_114 ?? "0xC1A5B41512496B80903D1f32d6dEa3a73212E71F",
    fxrp: process.env.NEXT_PUBLIC_FXRP_114 ?? "0x0b6A3645c240605887a5532109323A3E12273dc7",
  },
  16: {
    umbraBridge: process.env.NEXT_PUBLIC_BRIDGE_16 ?? "0x696dcc6e2b95d57f954d9fe78ebf0e8b75ecea65",
    privacyPool: process.env.NEXT_PUBLIC_POOL_16 ?? "0xaA5685419dBd36d93dD4627da89B8f94c39399C4",
    confidentialCompute: process.env.NEXT_PUBLIC_CC_16 ?? "0x391926D40EF9d7e94f5656c4d0A8698714ff20Af",
    usdc: process.env.NEXT_PUBLIC_USDC_16 ?? "0xe377Cb5aAB782315eF5bDa4ABA1be953a7156925",
  },
  14: {
    umbraBridge: process.env.NEXT_PUBLIC_BRIDGE_14 ?? ZERO,
    privacyPool: process.env.NEXT_PUBLIC_POOL_14 ?? ZERO,
    confidentialCompute: process.env.NEXT_PUBLIC_CC_14 ?? ZERO,
    usdc: process.env.NEXT_PUBLIC_USDC_14 ?? ZERO,
  },
}

const isUnset = (addr: string) => !addr || addr === "0x" || /^0x0+$/.test(addr)

export function getContractAddress(chainId: number, contract: "umbraBridge" | "privacyPool" | "confidentialCompute"): `0x${string}` {
  const addr = CONTRACT_ADDRESSES[chainId]?.[contract]
  if (!addr || isUnset(addr)) return "0x"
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
  if (!addr || isUnset(addr)) return "0x"
  return addr as `0x${string}`
}

export function getTokenInfo(chainId: number, token: TokenSymbol): TokenInfo {
  const meta = TOKEN_META[token]
  return { symbol: token, name: meta.name, decimals: meta.decimals, address: getTokenAddress(chainId, token) }
}
