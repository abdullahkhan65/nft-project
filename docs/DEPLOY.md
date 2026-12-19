# VERDICT: deploy guide

## A. Website on Vercel (free)

1. Push this repo to a **private** GitHub repo.
2. In Vercel: **Add New → Project → import the repo**.
3. Set **Root Directory** to `web`.
4. Add the environment variables from `web/.env.example`:
   - `ADMIN_PASSWORD`: a long random string, only you know it
   - `NEXT_PUBLIC_SITE_URL`: e.g. `https://verdict-xyz.vercel.app` (update it if you add a domain)
   - `ALCHEMY_API_KEY`, `BLOCKSCOUT_API_KEY`: on-chain data
   - `LLM_API_KEY` (plus `LLM_BASE_URL` / `LLM_MODEL` if you don't use Groq)
   - `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`: waitlist
5. Deploy. Open `/admin` and log in.
6. Test a share link: DM yourself a `/v/<address>` URL on X or Telegram. The card preview should appear.

> Without data keys the site still works, using Blockscout's public API, but that API rate-limits after about 10 requests and then the site shows simulated verdicts. **Add the free keys before launch.**

## B. Contracts on Base

Prerequisites: install Foundry, and create a **brand-new deployer wallet** (not your trading wallet).

```bash
curl -L https://foundry.paradigm.xyz | bash && foundryup
cd contracts
forge install foundry-rs/forge-std OpenZeppelin/openzeppelin-contracts@v5.1.0
forge test -vv
```

Import your deployer key into Foundry's encrypted keystore. Never put private keys in files:

```bash
cast wallet import deployer --interactive
```

### 1. Testnet first (Base Sepolia)

Get free test ETH from a Base Sepolia faucet. Then:

```bash
export SITE_URL=https://your-site.vercel.app
export ROYALTY_RECEIVER=0xYourPayoutWallet
forge script script/Deploy.s.sol --rpc-url base_sepolia --account deployer --broadcast
```

Mint on testnet using `cast send` or Basescan's "Write contract" tab:
- `setMintOpen(true)` on VerdictCards, then `mint(1, 1)` with value = price
- `setPhase(2)` on JuryPass, then `publicMint(1)`

### 2. Mainnet

Bridge about $5 of ETH to Base, then run the same command with `--rpc-url base --verify` (verification needs `ETHERSCAN_API_KEY`; verification works on the free plan).

Copy the two addresses into Vercel:
- `NEXT_PUBLIC_CARDS_CONTRACT`
- `NEXT_PUBLIC_PASS_CONTRACT`

Then ask Claude: *"Connect the mint button to the deployed contracts with wallet connect."*

### 3. Jury Pass founding list

1. Export waitlist wallets from Supabase.
2. Build a Merkle tree (ask Claude for a small script using `@openzeppelin/merkle-tree`, leaf = `[address]`).
3. `setMerkleRoot(root)`, then `setPhase(1)` (Founding). Later `setPhase(2)` (Public).

### Contract cheat sheet

| Contract | Owner functions |
|---|---|
| VerdictCards (ERC-1155) | `setMintOpen`, `setPrice`, `setMaxId` (add archetypes), `setBaseURI`, `setRoyalty`, `withdraw` |
| JuryPass (ERC-721, 777) | `setPhase` (0 Closed / 1 Founding / 2 Public), `setMerkleRoot`, `setPrice`, `setMaxPerWallet`, `reserveMint` (50 reserved), `withdraw` |

Both pay 5% royalties to `ROYALTY_RECEIVER` (ERC-2981) on marketplaces that honour them.
