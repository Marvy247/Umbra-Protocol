export { getContractAddress, CONTRACT_ADDRESSES } from "./addresses"

export const BRIDGE_ABI = require("./UmbraBridge.abi.json") as readonly unknown[]
export const POOL_ABI = require("./PrivacyPool.abi.json") as readonly unknown[]
export const CC_ABI = require("./ConfidentialCompute.abi.json") as readonly unknown[]

export const ERC20_ABI = [
  {
    type: "function",
    name: "allowance",
    stateMutability: "view",
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "approve",
    stateMutability: "nonpayable",
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
] as const
