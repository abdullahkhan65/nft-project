export type ChainKey = "ethereum" | "base";

export interface WalletStats {
  address: string;
  chainsActive: ChainKey[];
  txCount: number; // outgoing + incoming normal txs analysed
  outgoingTx: number;
  walletAgeDays: number;
  daysSinceLastTx: number;
  activeDays: number;
  gasSpentEth: number;
  failedTxRate: number; // 0..1
  distinctTokens: number;
  tokenTransfers: number;
  stableShare: number; // 0..1 of token transfers that are stablecoins
  spamTokens: number; // tokens received, never interacted with
  medianHoldHours: number | null;
  quickFlips: number; // tokens sold < 24h after receipt
  nftTransfers: number;
  contractsDeployed: number;
  nightShare: number; // 0..1 of outgoing tx between 00:00–05:00 UTC
  weekendShare: number;
  baseShare: number; // 0..1 of activity on Base
  balanceEth: number;
  sampleData: boolean; // true when we fell back to simulated data
  partial: boolean; // true when one chain failed to load
}

export interface Verdict {
  address: string;
  short: string;
  caseNo: string;
  archetypeId: string;
  runnerUpId: string;
  charges: string[];
  evidence: { label: string; value: string }[];
  opinion: string;
  sentence: string;
  redeemingQuality: string;
  severity: number; // 1..10 "savagery" score
  stats: WalletStats;
  generatedAt: string;
}
