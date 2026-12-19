# VERDICT

> The chain has reached a verdict.

Submit any wallet and receive a savage-but-classy courtroom verdict: one of 16 archetypes, with charges, evidence and a sentence. Share it, or mint it on Base. Holders of the 777-seat **Jury Pass** get Pro wallet tools.

| Folder | What |
|---|---|
| [`web/`](web/) | Next.js website, verdict engine, share images, admin checklist (`/admin`) |
| [`contracts/`](contracts/) | Solidity: `VerdictCards` (ERC-1155) and `JuryPass` (ERC-721) |
| [`docs/`](docs/) | Art prompts, launch kit, deploy guide |
| [`ROADMAP.md`](ROADMAP.md) | The business plan |

## Run locally

```bash
cd web
cp .env.example .env.local   # then fill in the free keys (see docs/DEPLOY.md)
npm install
npm run dev                  # http://localhost:3000, admin at /admin
```

Not financial advice. Entertainment and analytics only.
