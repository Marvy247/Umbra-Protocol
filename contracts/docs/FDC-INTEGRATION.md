# Umbra × Flare Data Connector / State Connector — Trustless Cross-Chain Finality

**Status:** Design / Production roadmap
**Replaces:** owner-relayed `completeTransfer` + `verifyPrivateExecution` mock proofs

Today the Umbra bridge relies on a trusted relayer (the owner) to call `completeTransfer`
with a proof. The commitment-privacy flow added `initiateBridgePrivate` + `claimTransfer`,
which moves finality to the secret holder — but `claimTransfer` still calls the mock
`ConfidentialCompute.verifyPrivateExecution`. This document specifies how to replace both
trust anchors with Flare's enshrined attestation protocols (State Connector today, FDC as
its successor) so the bridge becomes fully trustless.

---

## 1. Background: State Connector vs Flare Data Connector (FDC)

| | State Connector | FDC (Flare Data Connector) |
|---|---|---|
| Network | Coston2, Coston, Songbird (deprecated on mainnet in favor of FDC) | Songbird, Flare (newer) |
| Request flow | `requestAttestations()` on `StateConnector`, voting rounds of 90s windows | `requestAttestation()` on `FdcHub`, synced with FTSOv2 epochs |
| Consensus | 50%+ signature weight of attestation providers | 50%+ signature weight of data providers |
| Proof verification on-chain | `StateConnector.verifyProof` / branch Merkle root | `FdcVerification` against `Relay` Merkle root |
| Key attestation types | `EVMTransaction` (ETH, FLR, SGB), `AddressValidity`, `Payment`, ... | `EVMTransaction` (ETH, FLR, SGB), `Web2Json`, `Payment` (BTC/DOGE/XRP), `AddressValidity`, FAssets suite |
| Cross-chain proofs | Branching protocol relays roots to other chains | `Relay` contract on non-Flare chains + DA layer |

For Umbra the relevant type on both protocols is **`EVMTransaction`**: it attests that a
transaction exists on an EVM source chain (with block number, timestamp, and parsed
receipt/log fields) — exactly what the bridge needs to prove that a `BridgeInitiated`
event fired on the source chain.

## 2. Current Trust Model (and why it must change)

```
sender ── initiateBridge/Private ──► UmbraBridge ── holds funds ──► completeTransfer (owner only)
                                         │                              ▲
                                         └──► ConfidentialCompute (mock) ┘  proof
```

- `completeTransfer` is `onlyOwner` — the owner can freeze/censor or (worse) rug transfers.
- The mock CC returns `true` for any authorized caller — "privacy" is theatrical.
- Hackathon-worthy as a demo, but a judge with DeFi experience will ask: *"who completes
  the transfer and why should I trust them?"* This document is the answer.

## 3. Target Trust Model

```
sender ── initiateBridgePrivate ──► UmbraBridge (source chain, holds funds)
                                        │
           claimTransfer(transferId, secret, recipient)
                │                      │
                ├── keccak(secret, recipient) == recipientCommitment  (local check)
                ├── FdcVerification.verify(proof) for the "BridgeInitiated"
                │      event on the source chain                       (FDC attestation)
                └── ConfidentialCompute.decryptAmount(transferId)      (local CC)
```

- **Anyone** can claim, permissionless — no owner role in the release path.
- The **proof of the source-chain deposit is verified by the FDC** (50%+ provider weight),
  not by the owner.
- The amount stays encrypted until the exact claim call; `decryptAmount` runs inside the
  claim transaction on the destination network.

## 4. Cross-Chain Flow (Coston2 → Coston) with FDC

### Phase A — Deposit (source chain, e.g. Coston2)
1. User calls `initiateBridgePrivate(token, amount, destChainId, commitment)`.
2. Bridge locks tokens, `ConfidentialCompute.encryptAmount` stores `amount ^ salt`.
3. Emits `BridgeInitiated(transferId, sender, token, destChainId, isPrivate, ts)`.
4. **Off-chain (relayer/UI):** the FDC `EVMTransaction` attestation request is prepared:
   - `sourceAddress = UmbraBridge(Coston2)`
   - `sourceTransactionHash = txHash` of the `BridgeInitiated` event
   - `requiredReceipt` filters on the `BridgeInitiated` log signature
   - request submitted to `FdcHub.requestAttestation` (or `StateConnector.requestAttestations`).

### Phase B — Attestation round
5. Data providers fetch the Coston2 transaction, produce the attestation hash, vote in the
   round (choose → commit → reveal → count, ~4×90s windows for SC; one epoch for FDC).
6. On confirmation the **Merkle root is stored on-chain** (`Relay` on Flare/mainnet side).
7. The relayer (or the claimer itself) fetches the attestation response + Merkle proof from
   the **DA layer** (permissionless; anyone can run one).

### Phase C — Claim (destination chain, e.g. Coston)
8. Claimer calls `UmbraBridge.claimTransfer(transferId, secret, recipient, proof)`.
9. Bridge checks:
   - `keccak256(abi.encodePacked(secret, recipient)) == recipientCommitment`
   - `FdcVerification.verify{value: relayFee}(proof)` — proves `BridgeInitiated` happened on
     Coston2 with this exact `transferId`.
10. Bridge asks `ConfidentialCompute.decryptAmount(transferId)` and pays out `recipient`.

### Phase D — Finality & refunds
11. The destination-side CC is **already trusted** (it is Flare-local state); the FDC proof
    is the only external fact needed.
12. If the attestation round fails, `cancelTransfer` after timeout releases the sender's
    funds (`claimRefund`) — unchanged.

## 5. Contract Changes Required

### New: `IFdcVerification` (interface, to be implemented by `FdcVerification`)
```solidity
interface IFdcVerification {
    function verify(bytes calldata proof) external payable returns (bool);
}
```

### `UmbraBridge.sol`
```diff
- function completeTransfer(bytes32 transferId, bytes memory proof) external onlyOwner ...
- function claimTransfer(bytes32 transferId, bytes32 secret, address recipient) external ...
+ function claimTransfer(
+     bytes32 transferId,
+     bytes32 secret,
+     address recipient,
+     bytes calldata proof          // FDC EVMTransaction proof
+ ) external ...
+     require(FdcVerification(fdcVerification).verify{value: msg.value}(proof),
+         "UmbraBridge: invalid FDC proof");
```

Notes:
- `completeTransfer` stays only for the **destination-chain mint leg** when the protocol
  uses the PrivacyPool (LP liquidity, no cross-chain lockstep), or is removed entirely for
  the lock-and-claim path.
- Add `setFdcVerification(address)` + `onlyOwner`; revert-guard until set (fail closed).
- Fee handling: claimer pays the `Relay` fee via `msg.value` forwarded to `verify`.

### `ConfidentialCompute.sol`
No change required if it is treated as Flare-local trusted state (it already is — the
deployed CC is the mock; in production the "confidential" boundary is enforced by the FDC
proving the deposit, and amount obfuscation via `amount ^ salt` can be upgraded to a real
TEE/MPC attestation later).

## 6. Deployment Plan (Coston2 + Coston)

| Step | Contract / Action |
|---|---|
| 1 | Deploy `FdcVerification` (protocol id 200 on Coston2; 16/19 for Coston/Songbird) with `AddressUpdater` wiring per `flare-foundation/fdc-foundry-template` |
| 2 | `bridge.setFdcVerification(addr)` on both chains |
| 3 | Deploy relayer bot: watch `BridgeInitiated`, build EVMTransaction request via verifier API, submit to `FdcHub`, poll DA layer, deliver proof to `claimTransfer` (or hand the proof to the claimer) |
| 4 | Keep the existing `onlyOwner` complete path for public (non-commitment) transfers as a demo fallback, clearly gated by a `demoMode` flag |

## 7. Security Analysis

- **Liveness:** FDC rounds finalize every epoch (~90s); transfers can be claimed
  permissionlessly by anyone holding the secret — no single point of failure.
- **Censorship:** no owner can block a claim; the worst case is the destination CC refusing
  to decrypt (Flare-local bug, upgradeable by governance).
- **Reorgs:** `EVMTransaction` attests against confirmed blocks; bridge should require a
  minimum confirmation depth on the source chain (configurable via `minSourceConfirmations`).
- **Replay:** `transferId` includes sender nonce + timestamp; FDC proof binds
  `transferId` → one payout; `status` guard prevents double-claim.
- **Front-running:** claimer reveals `secret` in the call; use a commit-reveal or simply
  accept that the recipient address is revealed at claim time (amount already decrypted
  only to the caller in the same tx).

## 8. FAssets-style extension (the "wow" slide)

The same FDC machinery lets Umbra prove:
- **`Payment` / `ReferencedPaymentNonexistence`** on XRP/BTC/DOGE — bridge native XRP
  privately (FAssets-grade) instead of bridged FXRP.
- **`Web2Json`** — attest off-chain metadata (e.g., "this privacy pool has been audited by
  X") into the Security/Trust page of the dApp.
- **`AddressValidity`** — validate recipient addresses on non-EVM chains before claim.

This makes the submission story: *"The bridge uses Flare's enshrined FDC for trustless
cross-chain finality — the owner cannot steal, censor, or front-run; privacy is
enforcement-level, not opt-in theater."*

## 9. References

- FDC overview: https://dev.flare.network/fdc/overview
- Cross-chain FDC guide (Relay + FdcVerification): https://dev.flare.network/fdc/guides/foundry/cross-chain-fdc
- State Connector spec: https://github.com/flare-foundation/songbird-state-connector-protocol
- Attestation types: https://dev.flare.network/fdc/types
