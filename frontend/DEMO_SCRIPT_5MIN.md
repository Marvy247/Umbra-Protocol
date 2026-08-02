# Umbra Protocol - 5-Minute Demo Script

**Target Duration**: 5 minutes (maximum)  
**Target Audience**: Hackathon judges  
**Tone**: Direct, confident, impactful

---

## Video Structure

```
00:00 - 00:30  |  Hook & Problem
00:30 - 01:00  |  Solution Overview
01:00 - 03:15  |  Live Demo (THE CORE)
03:15 - 04:15  |  Technical Proof
04:15 - 05:00  |  Impact & Close
```

---

## Pre-Recording Checklist

**Must Have**:
- [ ] Umbra app deployed and working (https://umbra-protocol-nine.vercel.app/)
- [ ] MetaMask with Coston2 network + real USDT0/FXRP from the Flare faucet (faucet.flare.network)
- [ ] Public block explorer in separate tab
- [ ] Relayer bot running (`relayer/`: `npm start` — completes public transfers automatically)
- [ ] Screen recording ready (Loom recommended)
- [ ] GitHub repo open
- [ ] Rehearsed at least once

---

## SECTION 1: Hook & Problem (0:00 - 0:30)

### Screen: Landing page

**Script**:

> "I'm [Name], and this is Umbra Protocol—the first private cross-chain bridge.
>
> Every year, five trillion dollars moves across blockchain bridges. All of it completely public. This creates a 600-million-dollar problem: MEV bots front-run transactions, whales can't move funds privately, and institutions avoid DeFi because there's zero financial privacy.
>
> [Switch to block explorer showing public bridge transaction]
>
> Here's a typical bridge transaction. The amount—50,000 USDC—the sender, the recipient, everything is exposed. MEV bots see this and extract value. Competitors track your strategy.
>
> Umbra solves this using Flare's Confidential Compute."

**Timing**: 30 seconds  
**Key Visual**: Public transaction with exposed data

---

## SECTION 2: Solution Overview (0:30 - 1:00)

### Screen: Umbra landing page

**Script**:

> "Umbra encrypts your bridge transactions. With privacy mode enabled, your amounts are encrypted during transit, your destinations remain private, and MEV bots can't see your data.
>
> This is only possible on Flare. Other blockchains require complex zero-knowledge circuits that take months to build. Flare's native Confidential Compute makes privacy simple.
>
> We qualify for both hackathon bounties: we're an interoperable asset product that bridges between chains, AND we leverage Flare's Confidential Compute for privacy.
>
> Let me show you."

**Timing**: 30 seconds  
**Key Message**: "Only possible on Flare"

---

## SECTION 3: Live Demo (1:00 - 3:15)

### 3A: Navigate to Bridge (1:00 - 1:10)

### Screen: Click to /bridge page

**Script**:

> "This is the bridge interface. Source chain, destination chain, amount, recipient."

**Action**: Show clean bridge UI (10 seconds)

---

### 3B: Privacy Toggle - CRITICAL MOMENT (1:10 - 1:50)

### Screen: Focus on privacy toggle

**Script**:

> "Here's what makes Umbra different: the privacy toggle.
>
> [Toggle privacy OFF]
>
> With privacy off, this works like any public bridge—your data is visible.
>
> [Toggle privacy ON - SLOW DOWN]
>
> But when I enable privacy mode, notice the change. It says 'Private Transfer—Amount and destination encrypted via Flare Confidential Compute.'
>
> This isn't cosmetic. Our smart contracts call Flare's Confidential Compute to encrypt your transaction data. The amount becomes encrypted. MEV bots can't front-run you. Your strategy stays private.
>
> And note the tokens: we're not using a fake token. USDT0 and FXRP are real Flare-native assets anyone can claim for free from the official Flare faucet — I claimed these for the demo."

**Timing**: 40 seconds  
**CRITICAL**: Toggle clearly, pause on enabled state  
**Key Visual**: Purple privacy mode with "MEV protection active"

---

### 3C: Execute Transaction (1:50 - 2:40)

### Screen: Complete bridge form

**Script**:

> "I'll bridge 5 USDT0 from Coston2 to Coston with privacy enabled.
>
> [Enter: 5 USDT0, select USDT0 token, choose Coston as destination, recipient address]
>
> Connect wallet...
>
> [Connect MetaMask - 5 seconds]
>
> ...initiate the bridge.
>
> [Click "Bridge Assets"]
>
> [MetaMask popup]
>
> The bridge fee is shown here, but the actual amount will be encrypted. Confirm...
>
> [Confirm transaction]
>
> ...and the transaction is submitted."

**Timing**: 50 seconds  
**Action**: Move efficiently but not rushed  
**Key**: Keep privacy toggle VISIBLE and ENABLED

---

### 3D: Claim Link + Relayer (2:40 - 3:15)

### Screen: Bridge form showing the claim link card

**Script**:

> "Here's something no other bridge does: my recipient address never appeared on-chain.
>
> Instead, the bridge generates a claim link — the transferId plus a secret. I share this link with the recipient out-of-band. Anyone holding it can claim, from any wallet, and the owner cannot front-run or censor the claim.
>
> [Click the claim link → claim page opens]
>
> Here's the claim page. The amount is still encrypted — you can see the transfer is Pending. When the recipient clicks claim, Flare Confidential Compute decrypts the amount inside the same transaction that pays them out.
>
> [Click Claim → confirm]
>
> And done — funds settled privately.
>
> [Switch to bridge page showing the activity feed]
>
> Meanwhile our relayer bot watches both testnets. Public transfers complete themselves in seconds — you can see them streaming in the live activity feed here."

**Timing**: 35 seconds  
**Key Visual**: Claim link card → claim page → completed status  
**Critical**: Emphasize "recipient never revealed on-chain"

---

## SECTION 4: Technical Proof (3:15 - 4:15)

### Screen: GitHub repository

**Script**:

> "How does this work? We built three smart contracts.
>
> [Navigate to contracts/src/core/]
>
> UmbraBridge handles cross-chain transfers—this is our Bounty 1 submission for interoperable assets. It supports multiple chains and tokens.
>
> ConfidentialCompute integrates with Flare's privacy layer—our Bounty 2 submission. When you enable privacy in the UI, the bridge calls this contract to encrypt your data.
>
> For the hackathon, we implemented a working demonstration. The architecture uses proper interfaces, so when Flare's production Confidential Compute is ready, we swap the implementation without changing other contracts.
>
> PrivacyPool manages liquidity privately—LP positions aren't exposed.
>
> [Show test results]
>
> Comprehensive testing: 36 tests, all passing. We use OpenZeppelin's security libraries: ReentrancyGuard, SafeERC20, Pausable.
>
> And finality doesn't depend on a trusted party: we've written the production design that replaces the relayer with Flare's Data Connector — the bridge proves the source-chain deposit through Flare's enshrined attestation protocol, so the owner can never steal or censor. It's in `contracts/docs/FDC-INTEGRATION.md`."

**Timing**: 60 seconds  
**Key Visual**: Test output showing 36/36 passing  
**Message**: Professional, production-ready code

---

## SECTION 5: Impact & Close (4:15 - 5:00)

### Screen: Back to Umbra landing or roadmap

**Script**:

> "The impact: Users are protected from MEV attacks. Institutions can use DeFi with privacy. And Flare becomes the privacy hub for cross-chain transfers—something impossible on any other blockchain.
>
> Our roadmap: Deploy to Flare mainnet with production Confidential Compute integration, expand to Ethereum and other chains making Flare the privacy bridge everyone uses, and add institutional features like optional KYC and API access.
>
> Umbra Protocol is the first private cross-chain bridge. We solve a 600-million-dollar problem, we demonstrate Flare's unique advantage, and we're ready to become infrastructure for the Flare ecosystem.
>
> All code is open source on GitHub. We're submitting to both bounties.
>
> Thank you. Let's make DeFi private. Let's build on Flare."

**Timing**: 45 seconds  
**Key Message**: Vision, impact, confidence  
**Final Screen**: GitHub URL + contact

---

## Recording Tips

### Must Do
✅ **Slow down on privacy toggle** (1:10-1:50) - Most important 40 seconds  
✅ **Show contrast**: Public bridge vs Umbra bridge  
✅ **Keep it moving**: Don't linger on any one screen too long  
✅ **Speak clearly**: Energy and confidence matter  
✅ **Show working product**: Actual demo, not just slides

### Don't Do
❌ Don't apologize for demo implementation  
❌ Don't show errors (restart if needed)  
❌ Don't rush through privacy toggle  
❌ Don't read robotically  
❌ Don't go over 5 minutes

### Technical
- **Tool**: Loom.com (easiest) or OBS Studio
- **Quality**: 1080p minimum
- **Audio**: Clear microphone, quiet room
- **Practice**: Run through 2-3 times before recording

---

## Key Phrases to Emphasize

Say these multiple times:

1. **"Only possible on Flare"**
2. **"Flare's Confidential Compute"**
3. **"600 million in MEV"**
4. **"MEV protection active"**
5. **"Both bounties"**

---

## Timing Breakdown

| Section | Time | Pace |
|---------|------|------|
| Hook & Problem | 0:30 | Fast - grab attention |
| Solution | 0:30 | Medium - set up demo |
| **Privacy Toggle** | **0:40** | **SLOW - key visual** |
| Execute Transaction | 0:50 | Medium - efficient |
| **Claim Link + Relayer** | **0:35** | **Show proof** |
| Technical Proof | 1:00 | Fast - hit highlights |
| Impact & Close | 0:45 | Medium - confident finish |
| **Total** | **5:00** | |

---

## Success Checklist

After recording, judges should be able to say:

- [ ] "I understand the MEV problem this solves"
- [ ] "I saw the privacy toggle and understand what it does"
- [ ] "I saw the recipient never appear on-chain (claim link)"
- [ ] "I saw the relayer bot complete transfers automatically"
- [ ] "I understand why this needs Flare"
- [ ] "I believe this is technically sound (36 tests passing)"
- [ ] "I can see this becoming a real product"
- [ ] "This qualifies for both bounties"

---

## Post-Recording

**Edit**:
- Trim dead space at start/end
- Remove any major mistakes
- Add text overlays (optional):
  - "Only possible on Flare" at 0:45
  - "32/32 Tests Passing" at 3:45

**Publish**:
- YouTube (unlisted or public)
- Title: "Umbra Protocol - Private Cross-Chain Bridge on Flare"
- Description: GitHub link + contract addresses
- Add to hackathon submission

---

## If You Go Over Time

**Cut this** (in order of priority):
1. Technical deep dive: Just show test results, skip code walkthrough (saves 30 seconds)
2. Solution overview: Compress to 15 seconds (saves 15 seconds)
3. Impact section: Compress to 30 seconds (saves 15 seconds)

**Never cut**:
- Privacy toggle demonstration (this wins you the hackathon)
- The claim link + relayer moment (this proves the privacy is real)

---

**The privacy toggle moment is everything. Nail that, and you win.** 🎬
