export interface Task {
  id: string;
  title: string;
  how?: string;
  link?: { label: string; href: string };
  day?: string;
}

export interface Phase {
  id: string;
  title: string;
  days: string;
  goal: string;
  tasks: Task[];
}

export const PHASES: Phase[] = [
  {
    id: "setup",
    title: "Set up accounts",
    days: "Day 1",
    goal: "All free accounts created and the site running locally with real data.",
    tasks: [
      { id: "s1", title: "Read ROADMAP.md end to end", how: "It's the plan. Everything below comes from it." },
      { id: "s2", title: "Decide the final name", how: "VERDICT is the working name. Check the X handle and a .xyz/.app domain. If you change it, edit web/src/lib/brand.ts only." },
      { id: "s3", title: "Create a project Gmail", how: "Use it for every signup below. Keep it separate from your personal accounts." },
      { id: "s4", title: "Get a free Alchemy key (Base + Ethereum data)", how: "Create an app with Base Mainnet and Ethereum Mainnet enabled. Put the key in ALCHEMY_API_KEY.", link: { label: "alchemy.com", href: "https://dashboard.alchemy.com/" } },
      { id: "s5", title: "Get a free Blockscout PRO key (Ethereum gas and failed-tx detail)", how: "Free plan, no card. Put it in BLOCKSCOUT_API_KEY.", link: { label: "dev.blockscout.com", href: "https://dev.blockscout.com/" } },
      { id: "s6", title: "Get a free LLM key for the 'Opinion of the Court'", how: "Groq is free and fast. Set LLM_API_KEY. The base URL and model defaults are already set for Groq.", link: { label: "console.groq.com", href: "https://console.groq.com/keys" } },
      { id: "s7", title: "Set a strong ADMIN_PASSWORD", how: "In web/.env.local. 16+ random characters. Never commit it." },
      { id: "s8", title: "Run locally and judge 5 wallets", how: "cd web && npm run dev, then open localhost:3000. Make sure the yellow 'simulated' note does NOT appear." },
      { id: "s9", title: "Create a private GitHub repo and push", how: "Vercel deploys straight from GitHub." },
    ],
  },
  {
    id: "product",
    title: "Polish the product",
    days: "Days 2–9",
    goal: "Verdicts that are accurate, funny and beautiful enough that people share them without being asked.",
    tasks: [
      { id: "p1", title: "Judge 30 real wallets and record the archetype each one gets", how: "Use friends, your own, famous ones (vitalik.eth and the like). If one archetype wins more than 25% of the time, tune its score in lib/archetypes.ts." },
      { id: "p2", title: "Rewrite the charges in your own voice", how: "Two or three extra lines per archetype. Savage but classy: mock behaviour, never people." },
      { id: "p3", title: "Review 20 AI opinions for tone", how: "Change the SYSTEM prompt in lib/llm.ts until you'd be proud to have them screenshotted." },
      { id: "p4", title: "Generate art for all 16 archetypes", how: "Use the prompts in docs/ART_PROMPTS.md with ChatGPT. Save to web/public/art/<id>.webp and add each id to lib/art.ts.", day: "Days 3–5" },
      { id: "p5", title: "Generate Jury Pass art and an X banner", how: "Same doc, 'Brand assets' section." },
      { id: "p6", title: "Test on mobile (iPhone and Android)", how: "Most traffic from X is mobile. Check the hero, the result page and the share buttons." },
      { id: "p7", title: "Check the share preview", how: "Paste a /v/<address> link into a DM to yourself on X and Telegram. The card image should appear." },
      { id: "p8", title: "Ask 3 crypto friends for brutal feedback", how: "Ask one question: 'Would you post this?' If not, ask why." },
    ],
  },
  {
    id: "contracts",
    title: "Smart contracts",
    days: "Days 8–11",
    goal: "Card and Pass contracts deployed and verified on Base, for about $1 in gas.",
    tasks: [
      { id: "c1", title: "Install Foundry and run the tests", how: "curl -L https://foundry.paradigm.xyz | bash && foundryup, then cd contracts && forge install && forge test", link: { label: "Foundry book", href: "https://book.getfoundry.sh/" } },
      { id: "c2", title: "Create a NEW deployer wallet just for this project", how: "Never deploy from your trading wallet. Write the seed phrase on paper and keep it offline." },
      { id: "c3", title: "Deploy to Base Sepolia (testnet)", how: "Get free test ETH from a Base Sepolia faucet. Follow docs/DEPLOY.md." },
      { id: "c4", title: "Test-mint a card and a Pass on testnet", how: "Check the price, the max supply, withdrawals and royalty info." },
      { id: "c5", title: "Upload metadata and art", how: "Easiest: serve metadata from the website (/api/metadata). Or pin to IPFS with Pinata's free tier." },
      { id: "c6", title: "Deploy to Base mainnet", how: "Bridge about $5 of ETH to Base. Deployment costs cents. Verify on Basescan." },
      { id: "c7", title: "Set NEXT_PUBLIC_CARDS_CONTRACT and connect the mint button", how: "Ask Claude to add wallet connect plus the mint transaction once you have the address." },
    ],
  },
  {
    id: "prep",
    title: "Prepare the launch",
    days: "Days 12–14",
    goal: "Live site, a loaded content calendar, and 100 people to reach out to.",
    tasks: [
      { id: "l1", title: "Deploy to Vercel (free)", how: "Import the GitHub repo, set Root Directory to web, and add every env var. Set NEXT_PUBLIC_SITE_URL to the live URL.", link: { label: "vercel.com", href: "https://vercel.com/new" } },
      { id: "l2", title: "Create the waitlist table in Supabase (free)", how: "SQL is in app/api/waitlist/route.ts. Set SUPABASE_URL and SUPABASE_SERVICE_KEY.", link: { label: "supabase.com", href: "https://supabase.com/dashboard" } },
      { id: "l3", title: "Set up the X profile", how: "Banner, a bio in the court voice, a link to the site, and a pinned 'All rise' launch thread (drafted in docs/LAUNCH_KIT.md)." },
      { id: "l4", title: "Create a Farcaster account and a Telegram channel", how: "Farcaster = the Base crowd, who mint cheaply. Telegram = the future Jury chamber." },
      { id: "l5", title: "Build the 'Famous Defendants' list: 100 public wallets", how: "Use public ENS names of founders, VCs and influencers. Judge them all and save the best 30 cards as images." },
      { id: "l6", title: "Schedule 14 days of posts", how: "Use the templates in docs/LAUNCH_KIT.md. Two posts a day: one famous verdict, one community verdict." },
      { id: "l7", title: "List 100 small creators (2K–30K followers) for DMs", how: "Crypto traders, Base builders, NFT people. Keep a sheet with handle, wallet and status." },
    ],
  },
  {
    id: "launch",
    title: "Launch day",
    days: "Day 15",
    goal: "Get the first 1,000 verdicts.",
    tasks: [
      { id: "d1", title: "Post the launch thread at 14:00–16:00 UTC (US morning)", how: "Hook, 3 famous verdicts, the link, then 'reply with your wallet and I'll judge you'." },
      { id: "d2", title: "Reply to every reply with their verdict card, for 6 hours", how: "This is the whole strategy. Each reply is a free ad seen by their followers." },
      { id: "d3", title: "Post on Farcaster with the site link", how: "Tag Base-ecosystem accounts politely. No spam." },
      { id: "d4", title: "Post on Reddit", how: "r/ethtrader, r/CryptoCurrency (read the self-promo rules first) and r/BASE. Lead with funny famous verdicts, not the link." },
      { id: "d5", title: "Submit to directories", how: "Base ecosystem apps page, and Product Hunt later when the art is final." },
    ],
  },
  {
    id: "money",
    title: "Earn the first revenue",
    days: "Days 16–20",
    goal: "Turn attention into card mints, Pass waitlist sign-ups and the first revenue.",
    tasks: [
      { id: "m1", title: "Open card minting (~$2)", how: "Announce it as 'Make your verdict permanent.' Mint your own first and post it." },
      { id: "m2", title: "Open the Jury Pass founding list", how: "Don't mint the Pass until the waitlist reaches 300 or more. A sold-out 777 beats a half-minted 777." },
      { id: "m3", title: "Run a 'Trial of the Week'", how: "Followers nominate a famous wallet and you post the verdict. This drives recurring engagement." },
      { id: "m4", title: "Apply for Base builder grants and rewards", how: "Free money for shipping on Base. Search 'Base Builder Grants' and 'Builder Rewards' for the current programs." },
      { id: "m5", title: "Ship the first Pass tool: wallet-watch alerts via a Telegram bot", how: "Ask Claude to build it. It gives the Pass immediate utility." },
      { id: "m6", title: "Write a 'How I made $X with $0 and AI' thread", how: "Your story is marketing too. Share real numbers, wins and failures." },
    ],
  },
];

export interface RitualItem {
  id: string;
  title: string;
  target: string;
}

/** Resets every day. This is the sales engine. */
export const RITUAL: RitualItem[] = [
  { id: "r1", title: "Post verdicts for 5 famous wallets (tag them)", target: "5" },
  { id: "r2", title: "Reply to 20 big crypto posts with the poster's verdict", target: "20" },
  { id: "r3", title: "DM 10 small creators: 'Made you a card, free Pass seat if you want one'", target: "10" },
  { id: "r4", title: "One Farcaster post", target: "1" },
  { id: "r5", title: "Reply to every mention and DM", target: "all" },
  { id: "r6", title: "Log today's numbers below", target: "1" },
];
