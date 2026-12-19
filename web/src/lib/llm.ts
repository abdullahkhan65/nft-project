import type { Archetype } from "./archetypes";
import type { Verdict } from "./types";

/**
 * Optional AI-written "Opinion of the Court". Works with any OpenAI-compatible endpoint
 * that has a free tier: Groq, OpenRouter (":free" models) or Google Gemini's OpenAI endpoint.
 *
 *   LLM_BASE_URL=https://api.groq.com/openai/v1
 *   LLM_API_KEY=...
 *   LLM_MODEL=llama-3.3-70b-versatile
 *
 * With no key set, the deterministic template in analyze.ts is used instead.
 */
const SYSTEM = `You are the presiding judge of VERDICT, a luxurious, deadpan crypto tribunal.
Write the "Opinion of the Court" about a wallet's on-chain behaviour.
Tone: savage but classy. Think a dry British judge or a Michelin critic. Witty, never crude.
Rules: 55-75 words. One paragraph. No profanity. No slurs. Mock only the wallet's behaviour, never identity, appearance or real-world life.
Never give financial advice and never predict prices. Use at most one emoji, and only if it's funny. Refer to the wallet as "the defendant".`;

export async function writeOpinion({
  verdict,
  archetype,
}: {
  verdict: Omit<Verdict, "opinion">;
  archetype: Archetype;
}): Promise<string | null> {
  const key = process.env.LLM_API_KEY;
  if (!key || verdict.stats.sampleData || verdict.stats.txCount === 0) return null;
  const base = process.env.LLM_BASE_URL ?? "https://api.groq.com/openai/v1";
  const model = process.env.LLM_MODEL ?? "llama-3.3-70b-versatile";

  const facts = {
    archetype: archetype.name,
    tagline: archetype.tagline,
    charges: verdict.charges,
    evidence: verdict.evidence,
    chains: verdict.stats.chainsActive,
    nightShare: Math.round(verdict.stats.nightShare * 100) + "%",
    balanceEth: verdict.stats.balanceEth.toFixed(3),
  };

  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 9000);
  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        temperature: 0.9,
        max_tokens: 220,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: `Case facts (JSON):\n${JSON.stringify(facts)}\n\nWrite the opinion.` },
        ],
      }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = json.choices?.[0]?.message?.content?.trim();
    return text && text.length > 40 ? text.replace(/^["“]|["”]$/g, "") : null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}
