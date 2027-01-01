# SusuPadi — MVP prototype

WhatsApp-native susu: **solo goal-save with recurring MoMo debit**, plus **accumulation circles with a live ledger and daily WhatsApp nudges**. Built as a zero-dependency Node backend with stubbed MTN MoMo and WhatsApp BSP clients, so the whole loop runs without credentials.

```
User's MoMo wallet ──(recurring Request-to-Pay)──▶ SusuPadi
                                                      │  collect → ledger → nudge
                                                      ▼
                                              maturity / target
                                                      │  disburse
                                                      ▼
                                              back to each member's wallet
```

## Run it

Requires Node ≥ 18 (no install step — zero dependencies).

```bash
npm start        # server on http://localhost:4455 (override with PORT=xxxx)
npm run demo     # full 5-day cycle: goal completes, circle matures & pays out, then tears down
npm test         # unit tests for the domain logic
```

Demo output interleaves the stubbed `[MoMo ...]` and `[WhatsApp ...]` calls, so you can watch a whole cycle: daily nudges → one-tap debit → live "3/3 paid" broadcasts → payout receipts.

## API surface

| Method | Path | What it does |
|---|---|---|
| `POST` | `/users` | Create user `{name, phone}` |
| `GET` | `/users/:id` | User + their goals |
| `POST` | `/goals` | Solo goal `{userId, name, targetAmount, amount}` — debits `amount` daily until target |
| `GET` | `/goals/:id` | Goal + current `balance` |
| `POST` | `/circles` | Accumulation circle `{ownerId, name, memberIds[], contributionAmount, cycleDays}` |
| `GET` | `/circles/:id` | **Live ledger** — per-member totals, `paidDays`, status |
| `POST` | `/circles/:id/pay` | Manual tap-to-pay `{memberId}` (for members who skip the auto-debit) |
| `POST` | `/nudges/run` | Run one day of the product (nudges + debit + maturity payout) |
| `POST` | `/nudges/advance` | Advance the virtual day counter |
| `GET` | `/health` | Health + counts |

Example:

```bash
curl -s localhost:4455/health
curl -s -X POST localhost:4455/users -H 'content-type: application/json' \
  -d '{"name":"Ama","phone":"+233241111001"}'
```

## Architecture

```
src/
  server.js           entry point (http server on PORT)
  app.js              routes + validation, wires services together
  router.js           tiny zero-dependency pattern router (:params, JSON)
  store.js            JSON-file persistence + virtual day clock
  domain.js           pure logic (due-today, progress, maturity, ledger) — unit-tested
  services/
    momo.js           MoMo client interface — STUB (collect / disburse)
    whatsapp.js       WhatsApp BSP interface — STUB (sendText / sendBroadcast)
    nudges.js         daily engine: debit goals, collect circles, broadcast, pay out
test/                 node:test unit tests for domain.js
scripts/demo.js       self-contained end-to-end demo (spawns server, cleans up)
```

## What's stubbed vs real

| Piece | Prototype | Going live |
|---|---|---|
| MoMo debit/payout | `services/momo.js` logs and returns refs | MTN MoMo Open API — Collections (Request-to-Pay) + Disbursements, sandbox subscription key, OAuth |
| WhatsApp messages | `services/whatsapp.js` logs to console | A BSP behind the same two methods: 360dialog / Twilio / Meta Cloud API |
| Daily cadence | virtual `day` counter (`/nudges/advance`) | cron at 07:00 keyed to real dates |
| Persistence | `data/db.json` | Postgres (this workspace's NetSika/Sika backend) |
| Circle semantics | accumulation only; maturity = `cycleDays` days funded | rotating-payout circles, late-join, pause/catch-up |

The swap points are the two `create*Client` factories — keep the method signatures and the rest of the app is untouched.

## Docs

- [`docs/conversation-flows.md`](docs/conversation-flows.md) — WhatsApp conversation-flow wireframes (circle creation, daily nudge, tap-to-pay, live ledger, maturity payout, edge cases) with example threads and the BSP template inventory.
- [`docs/licensing-path.md`](docs/licensing-path.md) — Ghana licensing path: committed-savings vs custodial, BoG PSP tiers with fees, SEC fund-management registration, DPA registration, and the trustee-partnership model, with costs and timelines.
- [`unit-economics.html`](unit-economics.html) — interactive unit-economics model (open in a browser): edit any assumption, live P&L at 10k/50k savers, break-even solver, revenue-mix charts.

## Deliberately out of scope (v2)

- Rotating (classic-susu) payout mode — needs trustee custody + legal sign-off first
- Insurance add-ons, Twi-voice AI coach, credit scoring
- Anything custodial: the prototype never holds a balance (collect → ledger → disburse/pay-goal)
