export const CONTRACT_ADDRESSES: Record<number, {
  umbraBridge: string;
  privacyPool: string;
  confidentialCompute: string;
  usdc?: string;
}> = {
  114: {
    umbraBridge: process.env.NEXT_PUBLIC_BRIDGE_114 ?? "",
    privacyPool: process.env.NEXT_PUBLIC_POOL_114 ?? "",
    confidentialCompute: process.env.NEXT_PUBLIC_CC_114 ?? "",
    usdc: process.env.NEXT_PUBLIC_USDC_114 ?? "",
  },
  19: {
    umbraBridge: process.env.NEXT_PUBLIC_BRIDGE_19 ?? "",
    privacyPool: process.env.NEXT_PUBLIC_POOL_19 ?? "",
    confidentialCompute: process.env.NEXT_PUBLIC_CC_19 ?? "",
    usdc: process.env.NEXT_PUBLIC_USDC_19 ?? "",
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

export function getTokenAddress(chainId: number, token: "usdc" = "usdc"): `0x${string}` {
  const addr = CONTRACT_ADDRESSES[chainId]?.[token]
  if (!addr) return "0x"
  return addr as `0x${string}`
}
