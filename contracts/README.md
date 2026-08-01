# Umbra Protocol — Smart Contracts

Foundry-based Solidity contracts for the Umbra private cross-chain bridge.

## Contracts

| Contract | Purpose |
|----------|---------|
| `src/core/UmbraBridge.sol` | Core bridge: initiates/completes/cancels cross-chain transfers, privacy via Confidential Compute |
| `src/core/PrivacyPool.sol` | Private liquidity pool that matches transfers without exposing LP positions |
| `src/core/ConfidentialCompute.sol` | Flare Confidential Compute integration interface + mock encryption |
| `src/mock/MockToken.sol` | Mock USDC (18 decimals) for testing |
| `src/mock/MockConfidentialCompute.sol` | XOR-based mock encryption for hackathon demonstration |

## Build & Test

```shell
$ forge build
$ forge test
```

## Deploy

```shell
$ forge script scripts/DeployUmbra.s.sol --rpc-url <your_rpc_url> --broadcast
```

Deployed on **Coston2 Testnet (Chain ID: 114)**. To redeploy only the bridge (e.g. after parameter changes), use `scripts/RedeployBridge.s.sol` with `POOL_ADDRESS` and `CC_ADDRESS` env vars set. See `../README.md` for live addresses.
