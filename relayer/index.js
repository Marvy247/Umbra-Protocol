import "dotenv/config";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import {
  createPublicClient,
  createWalletClient,
  http,
  parseAbi,
  toHex,
  pad,
} from "viem";
import { localhost } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";

const CLIENT_CHAIN = { ...localhost, id: 999_999, name: "relayer" };

const __dirname = dirname(fileURLToPath(import.meta.url));
const bridgeAbi = JSON.parse(
  readFileSync(
    join(__dirname, "../contracts/out/UmbraBridge.sol/UmbraBridge.json"),
    "utf8",
  ),
).abi;

const BRIDGE_ABI = bridgeAbi;
const INITIATED_EVENT = parseAbi([
  "event BridgeInitiated(bytes32 indexed transferId, address indexed sender, address token, uint256 destChainId, bool isPrivate, uint256 timestamp)",
])[0];

const CHAINS = [
  {
    name: "Coston2",
    id: 114,
    rpc: "https://coston2-api.flare.network/ext/C/rpc",
    bridge: process.env.BRIDGE_114 || "0x3aa78d46c03be6a0e58ff0d3e83a6d8ff0a56903",
    startBlock: process.env.START_BLOCK_114
      ? Number(process.env.START_BLOCK_114)
      : 33_517_000,
  },
  {
    name: "Coston",
    id: 16,
    rpc: "https://coston-api.flare.network/ext/C/rpc",
    bridge: process.env.BRIDGE_16 || "0x696dcc6e2b95d57f954d9fe78ebf0e8b75ecea65",
    startBlock: process.env.START_BLOCK_16
      ? Number(process.env.START_BLOCK_16)
      : 53_058_434,
  },
];

const PRIVATE_KEY = process.env.RELAYER_PRIVATE_KEY;
if (!PRIVATE_KEY) {
  console.error("Missing RELAYER_PRIVATE_KEY env var");
  process.exit(1);
}

const account = privateKeyToAccount(PRIVATE_KEY.startsWith("0x") ? PRIVATE_KEY : `0x${PRIVATE_KEY}`);
const mode = process.argv.includes("--once") ? "once" : "watch";
const backfillOnly = process.argv.includes("--backfill-only");
const DRY_RUN = process.env.DRY_RUN === "1";

const log = (...args) => console.log(new Date().toISOString(), ...args);

async function completeTransfer(chain, transferId) {
  if (DRY_RUN) {
    log(`[${chain.name}] (dry-run) would complete ${transferId}`);
    return { hash: "0xdryrun" };
  }
  const wallet = createWalletClient({
    account,
    chain: CLIENT_CHAIN,
    transport: http(chain.rpc, { timeout: 60_000 }),
  });
  const hash = await wallet.writeContract({
    address: chain.bridge,
    abi: BRIDGE_ABI,
    functionName: "completeTransfer",
    args: [transferId, "0x"],
    gas: 500_000n,
  });
  log(`[${chain.name}] completeTransfer tx: ${hash} (transfer ${transferId})`);
  return { hash };
}

async function handleTransfer(chain, publicClient, transferId) {
  try {
    const t = await publicClient.readContract({
      address: chain.bridge,
      abi: BRIDGE_ABI,
      functionName: "getTransfer",
      args: [transferId],
    });
    const { isPrivate, status, recipientCommitment } = t;
    if (status !== 0) return "skipped";
    const isCommitment = recipientCommitment !== undefined && recipientCommitment !== pad(toHex(0, { size: 32 }), { size: 32 });
    if (isCommitment) {
      log(`[${chain.name}] ${transferId} is a commitment (private) transfer — waiting for claim, skipping`);
      return "commitment";
    }
    if (!isPrivate) {
      log(`[${chain.name}] completing public transfer ${transferId}`);
      const { hash } = await completeTransfer(chain, transferId);
      log(`[${chain.name}] completed ${transferId} in tx ${hash}`);
      return "completed";
    }
    log(`[${chain.name}] private transfer ${transferId} — manual proof required, skipping`);
    return "skipped";
  } catch (e) {
    log(`[${chain.name}] error handling ${transferId}: ${e.shortMessage || e.message}`);
    return "error";
  }
}

async function processEvents(chain, fromBlock) {
  const publicClient = createPublicClient({
    chain: CLIENT_CHAIN,
    transport: http(chain.rpc, { timeout: 60_000 }),
  });
  const toBlock = await publicClient.getBlockNumber();
  if (toBlock < fromBlock) return { processed: 0, cursor: toBlock };

  const CHUNK = 30n;
  let cursor = fromBlock;
  let processed = 0;
  while (cursor <= toBlock) {
    const end = cursor + CHUNK - 1n > toBlock ? toBlock : cursor + CHUNK - 1n;
    log(`[${chain.name}] scanning blocks ${cursor}..${end} for BridgeInitiated`);
    const logs = await publicClient.getLogs({
      address: chain.bridge,
      event: INITIATED_EVENT,
      fromBlock: cursor,
      toBlock: end,
    });
    for (const l of logs) {
      const transferId = l.args.transferId ?? l.args[0];
      await handleTransfer(chain, publicClient, transferId);
      processed++;
    }
    cursor = end + 1n;
  }
  return { processed, cursor };
}

const CURSOR_FILE = join(__dirname, ".cursors.json");

function loadCursors() {
  try {
    if (existsSync(CURSOR_FILE)) {
      return JSON.parse(readFileSync(CURSOR_FILE, "utf8"));
    }
  } catch {}
  return {};
}

function saveCursor(chainId, cursor) {
  const cursors = loadCursors();
  cursors[chainId] = cursor.toString();
  writeFileSync(CURSOR_FILE, JSON.stringify(cursors, null, 2));
}

async function main() {
  log(`Umbra relayer starting (mode=${mode}, dryRun=${DRY_RUN}, relayer=${account.address})`);
  const saved = loadCursors();
  const cursors = new Map();
  for (const chain of CHAINS) {
    const publicClient = createPublicClient({
      chain: CLIENT_CHAIN,
      transport: http(chain.rpc, { timeout: 60_000 }),
    });
    const head = await publicClient.getBlockNumber();
    const start = saved[chain.id] ? BigInt(saved[chain.id]) : BigInt(chain.startBlock);
    cursors.set(chain.id, start);
    log(`[${chain.name}] bridge=${chain.bridge} head=${head} start=${start}`);
  }

  if (backfillOnly) {
    for (const chain of CHAINS) {
      await processEvents(chain, cursors.get(chain.id));
    }
    log("Backfill complete.");
    process.exit(0);
  }

  while (true) {
    for (const chain of CHAINS) {
      try {
        const { cursor } = await processEvents(chain, cursors.get(chain.id));
        cursors.set(chain.id, cursor);
        saveCursor(chain.id, cursor);
      } catch (e) {
        log(`[${chain.name}] poll error: ${e.shortMessage || e.message}`);
      }
    }
    if (mode === "once") {
      log("Once mode complete.");
      process.exit(0);
    }
    await new Promise((r) => setTimeout(r, Number(process.env.POLL_MS || 10_000)));
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
