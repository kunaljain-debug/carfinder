"use client";

import { useState } from "react";
import { CarScore, Preferences, Priority } from "@/lib/types";
import { ScoreDial } from "@/components/ScoreDial";

const BODY_TYPES = ["Hatchback", "Sedan", "SUV", "MPV"];
const FUEL_TYPES = ["Petrol", "Diesel", "Hybrid"];
const PRIORITY_LABELS: Record<Priority, string> = {
  safety: "Safety rating",
  mileage: "Mileage / running cost",
  features: "Features & tech",
  price: "Staying under budget",
};

type Step = "quiz" | "results";

export default function Home() {
  const [step, setStep] = useState<Step>("quiz");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<CarScore[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [saveName, setSaveName] = useState("");
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");

  const [budgetMax, setBudgetMax] = useState(15);
  const [bodyTypes, setBodyTypes] = useState<string[]>([]);
  const [fuel, setFuel] = useState<string[]>([]);
  const [seats, setSeats] = useState(5);
  const [transmission, setTransmission] = useState<"Any" | "Manual" | "Automatic">("Any");
  const [priorities, setPriorities] = useState<Priority[]>(["safety", "mileage", "features", "price"]);

  const prefs: Preferences = {
    budgetMin: Math.max(budgetMax - 5, 3),
    budgetMax,
    bodyTypes,
    fuel,
    seats,
    transmission,
    priorities,
  };

  function toggle<T>(list: T[], value: T, setter: (v: T[]) => void) {
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  }

  function movePriority(idx: number, dir: -1 | 1) {
    const next = [...priorities];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setPriorities(next);
  }

  async function runQuiz() {
    setLoading(true);
    setCompareIds([]);
    setSaveStatus("idle");
    const res = await fetch("/api/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prefs),
    });
    const data = await res.json();
    setResults(data.results || []);
    setLoading(false);
    setStep("results");
  }

  function toggleCompare(id: string) {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : prev.length >= 3 ? prev : [...prev, id]
    );
  }

  async function saveShortlist() {
    if (!saveName.trim() || compareIds.length === 0) return;
    setSaveStatus("saving");
    await fetch("/api/shortlists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: saveName, preferences: prefs, carIds: compareIds }),
    });
    setSaveStatus("saved");
    setSaveName("");
  }

  const compareCars = results.filter((r) => compareIds.includes(r.id));

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-12">
      <header className="mb-10 flex items-end justify-between border-b border-[var(--line)] pb-6">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[var(--signal)]">CARDEKHO · SHORTLIST</p>
          <h1 className="mt-2 text-3xl font-medium tracking-tight">
            Find the car that fits<span className="text-[var(--signal)]">,</span> not the one with the most ads.
          </h1>
        </div>
        <a href="/saved" className="font-mono text-xs text-[var(--ink-dim)] hover:text-[var(--ink)] whitespace-nowrap">
          Saved shortlists →
        </a>
      </header>

      {step === "quiz" && (
        <section className="space-y-10">
          <Field label="01 — Budget" hint={`Up to ₹${budgetMax}L`}>
            <input
              type="range"
              min={5}
              max={30}
              step={0.5}
              value={budgetMax}
              onChange={(e) => setBudgetMax(Number(e.target.value))}
              className="w-full accent-[var(--signal)]"
            />
          </Field>

          <Field label="02 — Body type" hint="Pick any that work, or leave blank for all">
            <div className="flex flex-wrap gap-2">
              {BODY_TYPES.map((b) => (
                <Chip key={b} active={bodyTypes.includes(b)} onClick={() => toggle(bodyTypes, b, setBodyTypes)}>
                  {b}
                </Chip>
              ))}
            </div>
          </Field>

          <Field label="03 — Fuel">
            <div className="flex flex-wrap gap-2">
              {FUEL_TYPES.map((f) => (
                <Chip key={f} active={fuel.includes(f)} onClick={() => toggle(fuel, f, setFuel)}>
                  {f}
                </Chip>
              ))}
            </div>
          </Field>

          <Field label="04 — Seats needed">
            <div className="flex gap-2">
              {[5, 7].map((s) => (
                <Chip key={s} active={seats === s} onClick={() => setSeats(s)}>
                  {s} seats
                </Chip>
              ))}
            </div>
          </Field>

          <Field label="05 — Transmission">
            <div className="flex gap-2">
              {(["Any", "Manual", "Automatic"] as const).map((t) => (
                <Chip key={t} active={transmission === t} onClick={() => setTransmission(t)}>
                  {t}
                </Chip>
              ))}
            </div>
          </Field>

          <Field label="06 — Rank what matters most" hint="Drag order with the arrows — top item is weighted highest">
            <div className="space-y-2">
              {priorities.map((p, idx) => (
                <div
                  key={p}
                  className="flex items-center justify-between rounded-md border border-[var(--line)] bg-[var(--bg-panel)] px-4 py-2.5"
                >
                  <span className="font-mono text-sm">
                    <span className="text-[var(--signal)]">{idx + 1}.</span> {PRIORITY_LABELS[p]}
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => movePriority(idx, -1)}
                      disabled={idx === 0}
                      className="rounded px-2 py-1 text-xs text-[var(--ink-dim)] hover:text-[var(--ink)] disabled:opacity-20"
                      aria-label={`Move ${PRIORITY_LABELS[p]} up`}
                    >
                      ↑
                    </button>
                    <button
                      onClick={() => movePriority(idx, 1)}
                      disabled={idx === priorities.length - 1}
                      className="rounded px-2 py-1 text-xs text-[var(--ink-dim)] hover:text-[var(--ink)] disabled:opacity-20"
                      aria-label={`Move ${PRIORITY_LABELS[p]} down`}
                    >
                      ↓
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Field>

          <button
            onClick={runQuiz}
            disabled={loading}
            className="w-full rounded-md bg-[var(--signal)] py-3.5 font-medium text-[#15171c] transition hover:brightness-110 disabled:opacity-50"
          >
            {loading ? "Calculating shortlist…" : "Build my shortlist"}
          </button>
        </section>
      )}

      {step === "results" && (
        <section>
          <div className="mb-6 flex items-center justify-between">
            <button onClick={() => setStep("quiz")} className="font-mono text-xs text-[var(--ink-dim)] hover:text-[var(--ink)]">
              ← edit answers
            </button>
            <p className="font-mono text-xs text-[var(--ink-dim)]">
              {results.length} matches · select up to 3 to compare
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {results.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                selected={compareIds.includes(car.id)}
                onToggle={() => toggleCompare(car.id)}
              />
            ))}
          </div>

          {compareCars.length > 0 && (
            <div className="mt-12 border-t border-[var(--line)] pt-8">
              <h2 className="mb-4 font-mono text-xs tracking-[0.2em] text-[var(--signal)]">COMPARE</h2>
              <CompareTable cars={compareCars} />

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <input
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                  placeholder="Name this shortlist (e.g. Weekend SUVs)"
                  className="flex-1 min-w-[220px] rounded-md border border-[var(--line)] bg-[var(--bg-panel)] px-3 py-2 text-sm outline-none focus:border-[var(--signal)]"
                />
                <button
                  onClick={saveShortlist}
                  disabled={!saveName.trim() || saveStatus === "saving"}
                  className="rounded-md border border-[var(--signal)] px-4 py-2 text-sm text-[var(--signal)] hover:bg-[var(--signal-dim)] disabled:opacity-40"
                >
                  {saveStatus === "saved" ? "Saved ✓" : saveStatus === "saving" ? "Saving…" : "Save shortlist"}
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between">
        <h3 className="font-mono text-xs tracking-[0.15em] text-[var(--ink-dim)]">{label}</h3>
        {hint && <span className="font-mono text-xs text-[var(--ink-dim)]">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
        active
          ? "border-[var(--signal)] bg-[var(--signal-dim)] text-[var(--signal)]"
          : "border-[var(--line)] text-[var(--ink-dim)] hover:border-[var(--ink-dim)] hover:text-[var(--ink)]"
      }`}
    >
      {children}
    </button>
  );
}

function CarCard({ car, selected, onToggle }: { car: CarScore; selected: boolean; onToggle: () => void }) {
  return (
    <div
      className={`rounded-lg border p-4 transition ${
        selected ? "border-[var(--signal)] bg-[var(--signal-dim)]" : "border-[var(--line)] bg-[var(--bg-panel)]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-base font-medium">
            {car.make} {car.model}
          </p>
          <p className="font-mono text-xs text-[var(--ink-dim)]">{car.variant} · {car.transmission}</p>
        </div>
        <ScoreDial score={car.score} />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-xs text-[var(--ink-dim)]">
        <span>₹{car.priceLakh}L</span>
        <span>{car.mileageKmpl} kmpl</span>
        <span>{car.safetyRating}★ safety</span>
        <span>{car.seats} seats</span>
      </div>

      <p className="mt-3 text-xs text-[var(--ink-dim)]">{car.reasons.join(" · ")}</p>

      <button
        onClick={onToggle}
        className={`mt-3 w-full rounded-md border py-1.5 text-xs font-medium transition ${
          selected
            ? "border-[var(--signal)] text-[var(--signal)]"
            : "border-[var(--line)] text-[var(--ink-dim)] hover:border-[var(--ink-dim)]"
        }`}
      >
        {selected ? "Remove from compare" : "Add to compare"}
      </button>
    </div>
  );
}

function CompareTable({ cars }: { cars: CarScore[] }) {
  const rows: { label: string; get: (c: CarScore) => string }[] = [
    { label: "Price", get: (c) => `₹${c.priceLakh}L` },
    { label: "Body type", get: (c) => c.bodyType },
    { label: "Fuel", get: (c) => c.fuel },
    { label: "Mileage", get: (c) => `${c.mileageKmpl} kmpl` },
    { label: "Safety rating", get: (c) => `${c.safetyRating}★` },
    { label: "Seats", get: (c) => `${c.seats}` },
    { label: "Transmission", get: (c) => c.transmission },
    { label: "Features", get: (c) => c.features.join(", ") },
    { label: "Match score", get: (c) => `${Math.round(c.score * 100)}/100` },
  ];

  return (
    <div className="overflow-x-auto rounded-lg border border-[var(--line)]">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--line)] bg-[var(--bg-panel)]">
            <th className="p-3 font-mono text-xs text-[var(--ink-dim)]">SPEC</th>
            {cars.map((c) => (
              <th key={c.id} className="p-3 font-medium">
                {c.make} {c.model}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-b border-[var(--line)] last:border-0">
              <td className="p-3 font-mono text-xs text-[var(--ink-dim)]">{r.label}</td>
              {cars.map((c) => (
                <td key={c.id} className="p-3">
                  {r.get(c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
