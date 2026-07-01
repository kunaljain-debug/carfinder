# Shortlist — a confidence engine for car buyers

A small full-stack app that takes a buyer from "I don't know what to buy" to a
ranked, explainable shortlist they can compare and save.

## Run it

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. No env vars, no external services, no API keys.

## What I built, and why

The brief said the dataset has makes, models, prices, specs, mileage, safety
ratings, and reviews, and that buyers are confused because there are too many
options. The actual bottleneck isn't *access* to that data — CarDekho already
has it — it's **turning a fuzzy set of preferences into a small, ranked,
justified list**. So I built exactly that pipeline end to end, with nothing
decorative around it:

1. A short quiz (budget, body type, fuel, seats, transmission, and — the
   important part — a drag-ranked priority list: safety, mileage, features,
   staying under budget).
2. A backend scoring engine that filters the dataset against hard constraints
   and then ranks survivors with a weighted score, where the weights come
   directly from how the user ranked their priorities.
3. A results screen where every car shows *why* it scored the way it did
   ("5-star safety rating", "₹2.1L over budget"), not just a number.
4. A compare table for up to 3 selected cars side by side.
5. The ability to save a named shortlist, persisted on the backend, and a
   `/saved` page to revisit it later.

### What I deliberately cut

- **No login/auth.** Shortlists persist server-side but aren't scoped to a
  user account — out of scope for a 2-3 hour build and not the thing being
  tested.
- **No user reviews / sentiment.** The brief mentions reviews exist, but
  surfacing them well (summarization, aspect extraction) is a whole separate
  feature with its own scoping problem. Better to ship the recommendation
  core well than half-build two things.
- **No real-time pricing/inventory feed.** Dataset is a static, hand-built
  set of 30 representative Indian-market cars rather than a live scrape —
  the scoring logic is what's being demonstrated, and it works the same
  whether the dataset has 30 rows or 30,000.
- **No image carousels, dealer contact, or financing calculators.** All real
  CarDekho features, all out of scope for "help someone get from confused to
  confident about a shortlist."

## Tech stack and why

- **Next.js (App Router) + TypeScript** — lets the frontend and backend live
  in one deployable unit with a single `npm run dev`, which directly serves
  the "must run in under 2 minutes" constraint. API routes give a real
  backend (computation in `/api/recommend`, persistence in `/api/shortlists`)
  without standing up a separate server.
- **Plain JSON-file persistence** instead of a database. `better-sqlite3`
  was the first choice but its native binary failed to compile in the build
  environment (no node-gyp toolchain available), so the project uses a small
  file-backed store (`src/lib/store.ts`) that does the same job — real
  read/write/delete persistence across restarts — without a native
  dependency. For a 2–3 hour scope this is a feature, not a workaround: zero
  setup, still genuinely persistent.
- **Tailwind CSS** for styling — fast to iterate with in a time-boxed build.
- **No external UI kit.** The compare table, quiz, and score gauge are all
  hand-built. A custom score visualization (a speedometer-style dial, since
  this is a car app) was cheap to add and makes the ranking legible at a
  glance instead of just printing a number.

## Where AI tools helped, and where they didn't

This app was built directly by an AI coding assistant working from the brief
in a single session, so the usual "what did I delegate vs. do myself"
breakdown collapses into: the model wrote all of the code, dataset, and
copy, and a human should specifically review the **scoring formula** in
`src/lib/scoring.ts` before trusting it — weighting logic is exactly the
kind of code that looks plausible at a glance but needs either a human
sanity-check or a test suite to confirm it actually ranks cars the way a
person would expect. The native-dependency failure on `better-sqlite3` is a
good example of where blindly continuing would have wasted time — recognizing
the build environment couldn't compile native modules and switching to a
file-backed store immediately was the right call rather than fighting the
toolchain.

## With another 4 hours

- Replace the static `cars.json` with a larger, real dataset (CSV import +
  a seed script) and stress-test the scoring at scale.
- Add a lightweight test suite for `scoring.ts` — it's pure functions, so
  it's cheap to test, and it's the part of the app where a silent bug would
  be most damaging (wrong rankings erode trust fastest).
- Surface review sentiment as a secondary signal, e.g. "owners mention this
  car's AC struggles in summer," alongside the spec sheet.
- Add account-scoped shortlists so two different buyers on the same machine
  don't see each other's saved lists.
- A "why not X" mode: let a user ask why a specific car *didn't* make their
  shortlist, which often builds more trust than just showing winners.
