import { http, createConfig, injected } from "wagmi"
import { walletConnect } from "@wagmi/connectors"
import { coston2, songbird, flare } from "./chains"

const projectId = process.env.NEXT_PUBLIC_WC_PROJECT_ID ?? ""

export const wagmiConfig = createConfig({
  chains: [coston2, songbird, flare],
  connectors: [
    injected(),
    ...(projectId ? [walletConnect({ projectId })] : []),
  ],
  transports: {
    [coston2.id]: http(),
    [songbird.id]: http(),
    [flare.id]: http(),
  },
})
