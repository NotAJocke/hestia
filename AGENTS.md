# Hestia

Household inventory app for **individuals, not companies**. Track what you have and where it is
(pantry/fridge food, bathroom spares, …). Sleek, fast, responsive web PWA — identical on phone and
desktop.

## Data model

- **User** — a real person, one account each. Can belong to **multiple houses**; a house holds
  multiple persons.
- **Auth** — passkeys only (WebAuthn). No passwords.
- **House** — a household. Has many **locations**.
- **Location** — e.g. fridge, pantry, bathroom closet. Created/edited/removed per house; each house's
  list is its own and unique.
- **Item** — at minimum: title, quantity, location. Optional: expiry date, minimum quantity, …
  An item belongs to exactly **one house** (via its location) — no sharing items across houses.
  Minimum quantity is therefore per item, which is already per house.
- **Running low** — `quantity <= minimum quantity` (minimum defaults to 0, so `quantity 0` with no
  minimum counts).
- **Quantity 0** — item is kept and shows as running low; never auto-deleted. Only the user deletes.

## Screens (milestone 1 — the only scope for now)

- **House switcher** — when logged in, pick which house you're operating in.
- **Overview** — global search; locations summary (item count + quick status per location);
  "running low" table; "expiring soon" table.
- **Locations** — add/edit/remove locations; click one to focus on that location's items.

Later (do **not** build yet): see `BACKLOG.md`.

## Platform notes

- One responsive app for desktop and mobile. The only mobile-only feature: adding an item can scan the
  barcode and look it up in a database like OpenFoodFacts to prefill the item.
- PWA, since that's the cheapest path to installable.

## Stack (as built)

- SvelteKit 2 + Svelte 5 (runes), TypeScript, Tailwind v4, shadcn-svelte / bits-ui, `@sveltejs/adapter-node`
- SQLite + Drizzle (`data/hestia.db`), schema `src/lib/server/db/schema.ts`, migrations via `drizzle-kit`
- Barcode scanning in-browser with `@zxing/browser` (`src/lib/components/barcode-scanner.svelte`)

## Conventions

- Business logic in `src/lib/*.ts` with sibling `*.test.ts` (`pnpm test` = `node --test`), not in
  `.svelte` files or routes.
- Small vertical slices; one concern per thread.
- Done = `pnpm test && pnpm check`.

## Decisions log

One line per thread when a direction is actually settled.
- Auth: real person per account, passkeys only, houses hold multiple people.
- Items belong to one house only; no cross-house item sharing. Min quantity per item.
- Quantity 0 = "running low", item kept until the user deletes it.
- Running low: `quantity <= minimum quantity`, minimum defaults to 0.
