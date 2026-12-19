/**
 * Character art lives in public/art/<archetype-id>.webp (square, 1024×1024).
 * Add an id here once its file exists; archetypes without art show a placeholder.
 */
export const ART_READY = new Set<string>([
  "jpeg-sommelier",
  "whale-in-a-bathrobe",
  "diamond-hand-monk",
  "exit-liquidity-philanthropist",
  "airdrop-locust",
  "gas-aristocrat",
  "three-am-oracle",
  "ghost",
]);

export const artSrc = (id: string) => (ART_READY.has(id) ? `/art/${id}.webp` : null);
