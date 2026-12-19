# VERDICT: plan and roadmap

> Goal: show that a developer with no capital and no audience can earn money
> using skill, hard work and AI tools. Budget: $0 (plus about $5 of ETH for gas). Timeline: 20 days.

## 1. The concept

**Enter any wallet and get an AI-made Trader Archetype card, delivered as a courtroom verdict.**

Theme: the wallet is on trial. Each card shows **Charges** (roast lines from the stats), **Evidence** (the stats) and a **Sentence**. Tone: savage but classy.

The app reads a wallet's on-chain history (hold times, wins and losses, memecoin
exposure, how often it trades, airdrops claimed, gas burned) and gives it one of
about 16 archetypes, for example *The Diamond Hand Monk*, *The Exit-Liquidity Philanthropist*
or *The Airdrop Locust*. Each card shows premium AI art, the wallet's stats and a witty
AI-written profile. The card is designed to be shared on X and Farcaster.

It combines all three original ideas:

| Layer | What it is | Revenue |
|---|---|---|
| **Free card** (the viral hook) | Anyone can generate a card for any wallet and share it | $0. It's the marketing |
| **Mint your card** | Open-edition NFT on Base for about $1–3 a mint | Per-mint revenue |
| **Jury Pass** (777 seats, 0.0077 ETH) | Membership NFT that unlocks Pro tools: wallet-tracker alerts, token risk scanner, "smart wallets like yours" feed, monthly re-trial, votes on new archetypes | Mint plus 5% resale fee |
| **Holder circle** | Private Telegram for Pass holders, run mostly by the product (bot alerts) | Keeps holders around |

### Why this suits our situation
- **No audience needed:** every shared card advertises us. The product does the marketing.
- **Not social:** the content generates itself. Run the tool on famous public wallets and post the results.
- **$0 budget:** free tiers for everything (see stack). AI art is made once, not per user.
- **We know the customer:** crypto traders. You are one.
- **Uses your skills:** this is a developer's product, not an influencer's.

### Rules (legal and reputation)
- Never promise returns, profit share or "alpha that makes money". We sell **tools and access**, not an investment.
- Add a "Not financial advice. Entertainment and analytics only" footer everywhere.
- Only read public on-chain data. Don't store anything personal. Wallet roasts stay playful, never abusive.

## 2. Free stack

| Need | Tool (free tier) |
|---|---|
| Frontend and API | Next.js on Vercel |
| Wallet data | Alchemy (Base + Ethereum) and Blockscout PRO (Ethereum), free tiers |
| Archetype logic | Our own scoring algorithm (deterministic, no AI cost) |
| AI profile text | Gemini / Groq / OpenRouter free models, cached per wallet |
| Card images | `@vercel/og` (Satori) templates layered over pre-made AI art |
| Art | ChatGPT image generation: 16 archetypes, plus Pass art and brand assets |
| Contracts | Solidity + Foundry, ERC-1155 (cards) and ERC-721 (Pass), on Base |
| Database | Supabase free (waitlist, cache, Pass holders) |
| Distribution | X, Farcaster mini app, Telegram, Reddit, Base ecosystem listings |

## 3. Twenty-day build plan

| Days | Work |
|---|---|
| 1–2 | Final name and brand. Define the 16 archetypes and the scoring formula. Check which data APIs work |
| 3–5 | Generate all AI art (16 archetype cards, Pass art, hero visuals). Lock the visual style |
| 4–9 | Build the analyzer: wallet to stats to archetype to AI profile to shareable card image |
| 8–11 | Contracts: card open edition plus Pass. Foundry tests. Base Sepolia testnet |
| 10–13 | **Website**: WebGL holographic card hero, 16-character collection, Jury Pass, mint flow, waitlist |
| 12–14 | Farcaster mini app version. Pre-generate cards for about 100 famous wallets. Prepare launch content |
| 15 | Deploy to Base mainnet. Soft launch |
| 16–20 | Full launch and the daily distribution routine (below). Ship the first Pro tool to Pass holders |

## 4. Sales plan for someone who isn't social

You won't be "selling". You'll be **posting proof**. Daily routine (about 2 hours a day from day 12):

1. **Five famous-wallet cards a day.** Post archetype cards for well-known public wallets
   (VCs, influencers, famous traders) and tag them. If they reply or quote, you reach their audience.
2. **Twenty replies.** Under big crypto posts, reply with the poster's own card ("ran your wallet, you're a Diamond Hand Monk 💎"). It gets people curious without any pitching.
3. **Ten DMs to small crypto creators** (2K–30K followers): "Made you a card. Free Pass if you want to try Pro." Short and personal.
4. **One Farcaster post plus the mini app.** The Base and Farcaster crowd mints cheap NFTs easily.
5. **Weekly:** post on Reddit (r/CryptoCurrency, r/ethtrader, r/base), list on Base ecosystem directories,
   and apply for builder grants and rewards (free money for building on Base).

Templates for every message will be written before launch.

### Metrics to watch
Cards generated, then cards shared, then card mints, then Pass mints. If people share but don't mint, fix the
mint offer. If nobody shares, fix the card (make it funnier and prettier).

## 5. Realistic outcomes
Nothing is guaranteed. The cold start is the real risk. Rough scenarios:
- **Slow:** a few hundred cards, under $500. Still a portfolio piece and proof of skill.
- **Decent:** 2,000 card mints × $2 plus 200 Passes × about $25 = **about $9K**.
- **Viral:** a card trend goes viral on crypto X. Pass sells out, and resale fees keep coming in.

## 6. Decisions
- [x] Tone: savage but classy
- [x] Working name: VERDICT (rename in `web/src/lib/brand.ts`)
- [x] Chain: Base
- [ ] Final name check: X handle and domain

## 7. Where things live
- `web/`: the website (Next.js). `/admin` holds your password-protected checklist; follow that day by day.
- `contracts/`: VerdictCards (ERC-1155) and JuryPass (ERC-721) for Base.
- `docs/ART_PROMPTS.md`: AI art prompts.
- `docs/LAUNCH_KIT.md`: every post, reply and DM template.
- `docs/DEPLOY.md`: Vercel and contract deployment.
