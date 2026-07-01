"use client";

import { useEffect, useState } from "react";
import { Car, SavedShortlist } from "@/lib/types";

export default function SavedPage() {
  const [shortlists, setShortlists] = useState<SavedShortlist[]>([]);
  const [carsById, setCarsById] = useState<Record<string, Car>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    const [slRes, carsRes] = await Promise.all([fetch("/api/shortlists"), fetch("/api/cars")]);
    const slData = await slRes.json();
    const carsData = await carsRes.json();
    const map: Record<string, Car> = {};
    (carsData.cars as Car[]).forEach((c) => (map[c.id] = c));
    setCarsById(map);
    setShortlists(slData.shortlists || []);
    setLoading(false);
  }

  async function remove(id: string) {
    await fetch(`/api/shortlists/${id}`, { method: "DELETE" });
    setShortlists((prev) => prev.filter((s) => s.id !== id));
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-12">
      <header className="mb-10 flex items-end justify-between border-b border-[var(--line)] pb-6">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[var(--signal)]">CARDEKHO · SHORTLIST</p>
          <h1 className="mt-2 text-3xl font-medium tracking-tight">Saved shortlists</h1>
        </div>
        <a href="/" className="font-mono text-xs text-[var(--ink-dim)] hover:text-[var(--ink)]">
          ← back to quiz
        </a>
      </header>

      {loading && <p className="font-mono text-sm text-[var(--ink-dim)]">Loading…</p>}

      {!loading && shortlists.length === 0 && (
        <p className="font-mono text-sm text-[var(--ink-dim)]">
          Nothing saved yet. Run the quiz, compare a few cars, and save the ones you're seriously considering.
        </p>
      )}

      <div className="space-y-6">
        {shortlists.map((s) => (
          <div key={s.id} className="rounded-lg border border-[var(--line)] bg-[var(--bg-panel)] p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="font-medium">{s.name}</p>
                <p className="font-mono text-xs text-[var(--ink-dim)]">
                  {new Date(s.createdAt).toLocaleDateString()} · budget up to ₹{s.preferences.budgetMax}L
                </p>
              </div>
              <button
                onClick={() => remove(s.id)}
                className="font-mono text-xs text-[var(--ink-dim)] hover:text-[#e25c5c]"
              >
                delete
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {s.carIds.map((id) => {
                const c = carsById[id];
                if (!c) return null;
                return (
                  <span
                    key={id}
                    className="rounded-full border border-[var(--line)] px-3 py-1 font-mono text-xs text-[var(--ink-dim)]"
                  >
                    {c.make} {c.model} · ₹{c.priceLakh}L
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
