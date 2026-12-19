"use client";

import { useMemo, useRef, useSyncExternalStore } from "react";
import { BRAND } from "@/lib/brand";
import { PHASES, RITUAL } from "@/lib/checklist";
import { logout } from "./actions";

// ---------------- local persistence (localStorage) ----------------
interface Metric {
  date: string;
  verdicts: number;
  waitlist: number;
  mints: number;
  revenue: number;
  followers: number;
}
interface State {
  done: Record<string, boolean>;
  notes: Record<string, string>;
  startDate: string | null;
  ritual: { date: string; done: Record<string, boolean> };
  metrics: Metric[];
}
const KEY = "verdict-admin-v1";
const today = () => {
  const d = new Date(); // local date, not UTC
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const EMPTY: State = { done: {}, notes: {}, startDate: null, ritual: { date: "", done: {} }, metrics: [] };

const listeners = new Set<() => void>();
let cacheRaw: string | null = null;
let cacheVal: State = EMPTY;

function read(): State {
  const raw = localStorage.getItem(KEY);
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    try {
      cacheVal = raw ? { ...EMPTY, ...(JSON.parse(raw) as State) } : EMPTY;
    } catch {
      cacheVal = EMPTY;
    }
  }
  return cacheVal;
}
function write(next: State) {
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => e.key === KEY && l();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
};

function useStore() {
  const s = useSyncExternalStore(subscribe, read, () => null);
  const update = (fn: (s: State) => State) => write(fn(read()));
  return [s, update] as const;
}

// ---------------- UI ----------------
export function Dashboard() {
  const [s, update] = useStore();
  const fileRef = useRef<HTMLInputElement>(null);

  const allTasks = useMemo(() => PHASES.flatMap((p) => p.tasks), []);
  if (!s) return <p className="pt-40 text-center font-mono text-xs tracking-[0.3em] text-mute uppercase">Loading the docket…</p>;

  const doneCount = allTasks.filter((t) => s.done[t.id]).length;
  const pct = Math.round((doneCount / allTasks.length) * 100);
  const ritualDone = s.ritual.date === today() ? s.ritual.done : {};
  const ritualCount = RITUAL.filter((r) => ritualDone[r.id]).length;
  const dayNo = s.startDate ? Math.floor((Date.parse(today()) - Date.parse(s.startDate)) / 86400000) + 1 : null;
  const totals = s.metrics.reduce((a, m) => ({ revenue: a.revenue + m.revenue, mints: a.mints + m.mints }), { revenue: 0, mints: 0 });
  const latest = s.metrics[s.metrics.length - 1];

  const toggle = (id: string) => update((st) => ({ ...st, done: { ...st.done, [id]: !st.done[id] } }));
  const toggleRitual = (id: string) =>
    update((st) => {
      const base = st.ritual.date === today() ? st.ritual.done : {};
      return { ...st, ritual: { date: today(), done: { ...base, [id]: !base[id] } } };
    });

  return (
    <div className="mx-auto max-w-6xl">
      {/* header */}
      <header className="flex flex-col gap-6 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">{BRAND.name} · Judge&apos;s chambers</p>
          <h1 className="mt-3 font-serif text-5xl sm:text-6xl">
            The road to <span className="text-gold-gradient italic">revenue.</span>
          </h1>
          <p className="mt-2 text-sm text-ivory/60">Your private launch checklist. Progress is saved in this browser. Use Export to back it up.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              const blob = new Blob([JSON.stringify(read(), null, 2)], { type: "application/json" });
              const a = document.createElement("a");
              a.href = URL.createObjectURL(blob);
              a.download = `verdict-progress-${today()}.json`;
              a.click();
            }}
            className="rounded-lg border border-line px-3 py-2 text-xs text-ivory/70 hover:border-gold/50 hover:text-gold-2"
          >
            Export
          </button>
          <button onClick={() => fileRef.current?.click()} className="rounded-lg border border-line px-3 py-2 text-xs text-ivory/70 hover:border-gold/50 hover:text-gold-2">
            Import
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                write({ ...EMPTY, ...(JSON.parse(await f.text()) as State) });
              } catch {
                alert("That file isn't a valid export.");
              }
            }}
          />
          <form action={logout}>
            <button className="rounded-lg border border-line px-3 py-2 text-xs text-ivory/70 hover:border-[#e48a7f]/60 hover:text-[#e48a7f]">Log out</button>
          </form>
        </div>
      </header>

      {/* stats */}
      <section className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
        <Stat label="Overall progress" value={`${pct}%`} sub={`${doneCount} / ${allTasks.length} tasks`}>
          <div className="mt-3 h-1 overflow-hidden rounded bg-ivory/10">
            <div className="h-full bg-gradient-to-r from-gold-3 to-gold-2 transition-all duration-700" style={{ width: `${pct}%` }} />
          </div>
        </Stat>
        <Stat label="Day" value={dayNo ? `${dayNo} / 20` : "Not started"} sub={s.startDate ? `Started ${s.startDate}` : ""}>
          {!s.startDate ? (
            <button onClick={() => update((st) => ({ ...st, startDate: today() }))} className="mt-3 rounded-md bg-gold px-3 py-1.5 text-xs font-medium text-ink">
              Start the clock
            </button>
          ) : (
            <button onClick={() => confirm("Reset the start date?") && update((st) => ({ ...st, startDate: null }))} className="mt-3 text-xs text-mute hover:text-ivory">
              reset
            </button>
          )}
        </Stat>
        <Stat label="Today's routine" value={`${ritualCount} / ${RITUAL.length}`} sub={ritualCount === RITUAL.length ? "Done. Rest, judge." : "This is the sales engine"} />
        <Stat label="Revenue logged" value={`$${totals.revenue.toLocaleString()}`} sub={`${totals.mints} mints · ${latest?.waitlist ?? 0} on waitlist`} />
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
        {/* phases */}
        <section className="space-y-5">
          {PHASES.map((p, idx) => {
            const d = p.tasks.filter((t) => s.done[t.id]).length;
            const complete = d === p.tasks.length;
            return (
              <details key={p.id} open={!complete && idx < 3} className={`group rounded-2xl border bg-ink-2/60 ${complete ? "border-gold/30" : "border-line"}`}>
                <summary className="flex cursor-pointer list-none items-center gap-5 p-6">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border font-serif text-xl ${complete ? "border-gold bg-gold text-ink" : "border-gold/40 text-gold"}`}>
                    {complete ? "✓" : idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[10px] tracking-[0.25em] text-gold uppercase">{p.days}</p>
                    <h2 className="font-serif text-2xl text-ivory sm:text-3xl">{p.title}</h2>
                  </div>
                  <span className="font-mono text-xs text-mute">
                    {d}/{p.tasks.length}
                  </span>
                </summary>
                <div className="border-t border-line px-6 pt-4 pb-6">
                  <p className="mb-4 text-sm text-ivory/55 italic">Goal: {p.goal}</p>
                  <ul className="space-y-1">
                    {p.tasks.map((t) => (
                      <li key={t.id}>
                        <label className="flex cursor-pointer gap-4 rounded-xl px-3 py-3 transition hover:bg-ink-3">
                          <input type="checkbox" checked={!!s.done[t.id]} onChange={() => toggle(t.id)} className="peer sr-only" />
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-gold/50 text-[11px] text-ink transition peer-checked:border-gold peer-checked:bg-gold">
                            {s.done[t.id] ? "✓" : ""}
                          </span>
                          <span className="min-w-0">
                            <span className={`block text-[15px] ${s.done[t.id] ? "text-mute line-through" : "text-ivory"}`}>
                              {t.title}
                              {t.day && <span className="ml-2 font-mono text-[10px] text-gold/70">{t.day}</span>}
                            </span>
                            {t.how && <span className="mt-1 block text-[13px] leading-relaxed text-ivory/50">{t.how}</span>}
                            {t.link && (
                              <a href={t.link.href} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="mt-1 inline-block text-[12px] text-gold-2 underline-offset-4 hover:underline">
                                {t.link.label} ↗
                              </a>
                            )}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                  <textarea
                    value={s.notes[p.id] ?? ""}
                    onChange={(e) => update((st) => ({ ...st, notes: { ...st.notes, [p.id]: e.target.value } }))}
                    placeholder="Notes for this phase…"
                    rows={2}
                    className="mt-4 w-full resize-y rounded-xl border border-line bg-ink px-4 py-3 text-sm text-ivory/80 placeholder:text-mute focus:border-gold/50 focus:outline-none"
                  />
                </div>
              </details>
            );
          })}
        </section>

        {/* sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-8 lg:self-start">
          <div className="gold-border rounded-2xl bg-ink-2 p-6">
            <p className="font-mono text-[10px] tracking-[0.25em] text-gold uppercase">Daily routine · {today()}</p>
            <p className="mt-1 text-xs text-mute">Resets every day. Starts properly from Day 12.</p>
            <ul className="mt-4 space-y-1">
              {RITUAL.map((r) => (
                <li key={r.id}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2 hover:bg-ink-3">
                    <input type="checkbox" checked={!!ritualDone[r.id]} onChange={() => toggleRitual(r.id)} className="peer sr-only" />
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-gold/50 text-[10px] text-ink peer-checked:bg-gold">
                      {ritualDone[r.id] ? "✓" : ""}
                    </span>
                    <span className={`text-[13px] leading-snug ${ritualDone[r.id] ? "text-mute line-through" : "text-ivory/85"}`}>{r.title}</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>

          <MetricsLog metrics={s.metrics} onAdd={(m) => update((st) => ({ ...st, metrics: [...st.metrics.filter((x) => x.date !== m.date), m].sort((a, b) => a.date.localeCompare(b.date)) }))} />

          <div className="rounded-2xl border border-line bg-ink-2/60 p-6 text-sm text-ivory/65">
            <p className="font-mono text-[10px] tracking-[0.25em] text-gold uppercase">Rules of the Court</p>
            <ul className="mt-3 list-disc space-y-2 pl-4 text-[13px]">
              <li>Never promise profits or returns. Sell tools, access and fun.</li>
              <li>Mock behaviour, never people.</li>
              <li>Never deploy from your trading wallet.</li>
              <li>Don&apos;t mint the Pass before demand exists (300+ waitlist).</li>
              <li>Ship daily. Post daily. Log daily.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Stat({ label, value, sub, children }: { label: string; value: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="bg-ink-2 p-5">
      <p className="font-mono text-[10px] tracking-[0.25em] text-mute uppercase">{label}</p>
      <p className="mt-2 font-serif text-3xl text-ivory">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-mute">{sub}</p>}
      {children}
    </div>
  );
}

function MetricsLog({ metrics, onAdd }: { metrics: Metric[]; onAdd: (m: Metric) => void }) {
  const fields: { key: keyof Omit<Metric, "date">; label: string }[] = [
    { key: "verdicts", label: "Verdicts" },
    { key: "waitlist", label: "Waitlist" },
    { key: "mints", label: "Mints" },
    { key: "revenue", label: "Revenue $" },
    { key: "followers", label: "Followers" },
  ];
  return (
    <div className="rounded-2xl border border-line bg-ink-2/60 p-6">
      <p className="font-mono text-[10px] tracking-[0.25em] text-gold uppercase">Daily numbers</p>
      <form
        className="mt-4 grid grid-cols-2 gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const num = (k: string) => Number(fd.get(k) || 0);
          onAdd({ date: String(fd.get("date")), verdicts: num("verdicts"), waitlist: num("waitlist"), mints: num("mints"), revenue: num("revenue"), followers: num("followers") });
          e.currentTarget.reset();
        }}
      >
        <input name="date" type="date" defaultValue={today()} className="col-span-2 rounded-lg border border-line bg-ink px-3 py-2 text-xs text-ivory" />
        {fields.map((f) => (
          <input key={f.key} name={f.key} type="number" min={0} step="any" placeholder={f.label} className="rounded-lg border border-line bg-ink px-3 py-2 text-xs text-ivory placeholder:text-mute" />
        ))}
        <button className="rounded-lg bg-gold text-xs font-medium text-ink">Log</button>
      </form>
      {metrics.length > 0 && (
        <div className="mt-4 max-h-56 overflow-auto">
          <table className="w-full text-left font-mono text-[11px] text-ivory/70">
            <thead className="text-mute">
              <tr>
                <th className="py-1">Date</th>
                <th>Verd.</th>
                <th>Wait</th>
                <th>Mints</th>
                <th>$</th>
              </tr>
            </thead>
            <tbody>
              {[...metrics].reverse().map((m) => (
                <tr key={m.date} className="border-t border-line">
                  <td className="py-1">{m.date.slice(5)}</td>
                  <td>{m.verdicts}</td>
                  <td>{m.waitlist}</td>
                  <td>{m.mints}</td>
                  <td>{m.revenue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
