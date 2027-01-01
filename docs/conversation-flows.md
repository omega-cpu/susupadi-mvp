# SusuPadi — WhatsApp conversation flows (wireframe)

Design for the WhatsApp-native SusuPadi experience. Every flow maps to the
prototype backend in `../src` (the API call each step makes is listed in
"Prototype wiring" per flow).

## 1. Channel rules that shape every flow

WhatsApp Business Platform (BSP) constraints drive the design:

| Rule | Consequence for SusuPadi |
|---|---|
| **24-hour window** | The free-form conversation (tap-to-pay, ledger view) only works *after* the user messages the bot. The **daily nudge must be a pre-approved template** with a quick-reply button — it opens the window. |
| **Templates need approval** | All proactive messages (nudge, reminders, payouts) ship as templates with `{{variables}}`. Free-form messages only inside a session. |
| **Quick replies (3 max)** | The nudge carries one button: `💳 Pay now`. That's the whole tap-to-pay gesture. |
| **Payments live outside the chat** | WhatsApp can't debit a MoMo wallet by itself. Tap-to-pay = the bot triggers **MTN MoMo Request-to-Pay**; the member approves in the MoMo app / USSD; a webhook confirms. (Variant: send a payment link.) |
| **Opt-in is required** | Accepting an invite (replying `JOIN`) is the user's explicit opt-in. |

Emoji legend used in threads below:
`🤖` SusuPadi bot · `You` the member · `📱 MoMo` the MoMo approval prompt · `⏱` system event.

---

## 2. Flow A — Circle creation (owner)

**Trigger:** owner taps "New circle" in the app / sends `new circle` to the bot.

```
🤖 SusuPadi — 14:02
Let's start a susu circle 👇
[New circle] [Solo goal]

You — 14:02
New circle

🤖 SusuPadi — 14:02
Name it. Example: "Makola Circle"

You — 14:03
Makola Circle

🤖 SusuPadi — 14:03
How much per day? (GH¢)

You — 14:03
5

🤖 SusuPadi — 14:03
How many days? (7 / 14 / 30)

You — 14:03
30

🤖 SusuPadi — 14:04
Makola Circle — GH¢5/day · 30 days · pot GH¢1,500
Share this link so friends can join:
🔗 https://sika.gh/c/MK123 (expires in 48h)
Reply STATUS anytime to see the ledger.

⏱ [Invite links are auto-sent to the owner's contacts the owner picked in-app.]
```

**Prototype wiring:** `POST /circles` (owner, memberIds, contributionAmount, cycleDays) → invite link stored with a TTL → `wa.sendText` for each step. The bot's step prompts are session messages (owner initiated).

**Notes**
- Amounts: quick-reply chips (`GH¢2 / GH¢5 / GH¢10`) after the first run — fewer keystrokes.
- The invite link is the distribution engine: one member → their WhatsApp contacts → the circle grows. (This is the network effect.)

---

## 3. Flow B — Member joins (via invite link)

**Trigger:** friend taps the invite link → opens a chat with the bot.

```
You — 18:10
[opens https://sika.gh/c/MK123]

🤖 SusuPadi — 18:10
Ama invited you to Makola Circle 🎉
GH¢5 every day · 30 days · you get your money back at the end.
Reply JOIN to accept, or NOPE to ignore.

You — 18:11
JOIN

🤖 SusuPadi — 18:11
🎉 You're in Makola Circle!
You'll get a reminder at 07:00 each day — one tap to pay.
Reply STATUS to see the ledger.
[💳 Pay now]

⏱ [First contribution is collected immediately for today.]

📱 MoMo — 18:11
Approve GH¢5 to SusuPadi?  [Approve] [Cancel]
```

**Prototype wiring:** accepting an invite → `POST /users` (if new) + add to circle → immediately run the member through `momo.collect`. The `JOIN` reply is the compliance opt-in.

---

## 4. Flow C — Daily nudge + tap-to-pay (the daily habit)

**Trigger:** 07:00, pre-approved template, one quick reply.

```
🤖 SusuPadi — Tue 07:00
Padi, Makola Circle: today's GH¢5 — tap to pay.
[💳 Pay now]

You — 07:01
💳 Pay now

🤖 SusuPadi — 07:01
Sending to your MoMo wallet…
[Pay via MoMo] [Send me a link instead]

You — 07:01
Pay via MoMo

📱 MoMo — 07:02
Approve GH¢5 to SusuPadi?  [Approve] [Cancel]

⏱ [MoMo webhook: success]

🤖 SusuPadi — 07:03
✅ GH¢5 received · Makola Circle · Day 7/30
You've paid 7/7 days · total GH¢35
[Ledger] [Pause]

🤖 SusuPadi — 07:03 (broadcast to circle)
Makola Circle: 3/3 paid today — all in! 🎯
```

**Prototype wiring:** `POST /nudges/run` sends the template nudge (`wa.sendText`), then `momo.collect` → contribution pushed to the circle ledger → confirmation + circle status broadcast (`sendBroadcast`).

**Solo-goal variant (same skeleton, different copy):**

```
🤖 SusuPadi — 07:00
Sika, Ama's data fund: today's GH¢10 — tap to pay.
[💳 Pay now]
…approve in MoMo…
🤖 SusuPadi — 07:03
✅ GH¢10 received · Ama's data fund
Progress: GH¢40 / GH¢50 (80%) — 1 more day!
```

**Notes**
- **Pause** (`[Pause]`) = member opts out of auto-debit for a day (no penalty in accumulation mode). The nudge skips them; they can `RESUME` anytime.
- **Failure path:** if MoMo approval is cancelled or times out, the webhook fires a session message *within the 24h window*:

```
🤖 SusuPadi — 07:05
Payment didn't go through. Try again now, or you'll get another reminder at 14:00.
[Try again] [Later]
```

---

## 5. Flow D — Late-pay escalation

**Trigger:** a member who hasn't paid by mid-day (and again by evening). Template message (outside window).

```
🤖 SusuPadi — Wed 14:00
⏰ Kofi, Makola Circle: today's GH¢5 not paid yet.
[💳 Pay now]

🤖 SusuPadi — Wed 19:30
Kofi, still missing today's GH¢5 for Makola Circle. Circle: 2/3 paid.
[💳 Pay now]
```

**Social pressure, not shaming:** the broadcast (Flow C) already shows the group who's late with a friendly nudge ("Kofi you're late 😉"). The direct reminder stays private. **Design decision — flag for team:** some circles may prefer a "fire the member" rule after N missed days; default is: accumulate only what they pay, never eject mid-cycle.

**Prototype wiring:** a second scheduled pass in the nudge engine (day-splits) — same `momo.collect` + `wa.sendText`.

---

## 6. Flow E — Live ledger on demand

**Trigger:** member replies `STATUS` (or taps `[Ledger]`).

```
You — 12:15
STATUS

🤖 SusuPadi — 12:15
Makola Circle · Day 7/30 · pot GH¢105 / GH¢1,500
💚 Ama    GH¢35  ✓✓✓✓✓✓✓
💚 Kofi   GH¢35  ✓✓✓✓✓✓✓
🟡 Efua   GH¢30  ✓✓✓✓✓✓✗ (late today)
Payout: Day 30 — everyone gets their own total back.
```

**Prototype wiring:** `GET /circles/:id` → `circleLedger()` → formatted into the bubble above. WhatsApp has no tables, so the ledger is a fixed-width emoji grid (scales on every phone).

**Auto-broadcast** (end of each day's run): short version —

```
🤖 SusuPadi — 07:03
Makola Circle: 3/3 paid today — all in! 🎯
```
or
```
🤖 SusuPadi — 07:03
Makola Circle: 2/3 paid today — Kofi, you're late 😉
```

---

## 7. Flow F — Maturity payout

**Trigger:** the cycle's final day completes. System-generated payout to every member.

```
🤖 SusuPadi — Day 30 07:03
🏁 Makola Circle cycle complete!
Final ledger:
💚 Ama    GH¢150
💚 Kofi   GH¢150
💚 Efua   GH¢145
Payouts sent — check your MoMo wallet.

📱 MoMo — 07:04
Credit: GH¢150 from SusuPadi. Ref: DISB-… ✔

🤖 SusuPadi — 07:05
GH¢150 sent to your MoMo wallet (DISB-000022).
Thanks for saving with us, Ama! 🎉
[Start next cycle] [See history]
```

**Prototype wiring:** the nudge run detects `circleMature()` → `momo.disburse` per member → payout receipts (`wa.sendText`) → circle marked `completed`.

**Notes**
- **Accumulation mode** (v1): each member gets their own contributions back — shown above.
- **Rotation mode** (v2, needs trustee custody): one member takes the full pot each cycle; `[Start next cycle]` offers the same slot in the rotation order.

---

## 8. Flow G — Edge cases

| Case | Behaviour | Message |
|---|---|---|
| **Duplicate pay attempt** | Ledger already shows today's payment | `Already paid today — you're all set ✅` |
| **Member left the circle** | Owner can remove; remaining members unaffected; removed member's total paid out immediately | Owner: `Removed Kofi — their GH¢35 was sent back.` |
| **Unknown command** | Fallback within session | `I didn't get that. Try: STATUS · PAY · PAUSE · RESUME · HELP` |
| **Paused member pays anyway** | Accepted, credited, pause cleared | `Nice — payment received, pause cleared ✅` |
| **Circle already completed** | Guarded | `Makola Circle ended on Day 30 — start a new one?` |
| **Solo goal reached** | Auto-payout + celebration (Flow F variant) | `🎉 Ama's data fund reached! GH¢50 sent to your MoMo wallet.` |

---

## 9. Template inventory (submit to BSP for approval)

`{{…}}` = variables; `[btn]` = quick reply. Proactive messages must be templates; everything after a user reply is a free-form session message.

| Name | Text | Buttons |
|---|---|---|
| `daily_nudge` | `Padi, {{circle}}: today's {{amount}} — tap to pay.` | `💳 Pay now` |
| `goal_nudge` | `Sika, {{goal}}: today's {{amount}} — tap to pay.` | `💳 Pay now` |
| `late_reminder` | `⏰ {{name}}, {{circle}}: today's {{amount}} not paid yet.` | `💳 Pay now` |
| `circle_status` | `{{circle}}: {{paid}}/{{members}} paid today — {{late_names}} you're late 😉` / `…all in! 🎯` | — |
| `pay_received` | `✅ {{amount}} received · {{circle}} · Day {{day}}/{{cycle}}. You've paid {{days}}/{{days}} days · total {{total}}` | `Ledger`, `Pause` |
| `ledger` | `{{circle}} · Day {{day}}/{{cycle}} · pot {{pot}}/{{target}}` + per-member lines | — |
| `invite` | `{{owner}} invited you to {{circle}} 🎉 {{amount}} every day · {{cycle}} days. Reply JOIN to accept.` | — |
| `join_confirm` | `🎉 You're in {{circle}}! You'll get a reminder at 07:00 each day — one tap to pay. Reply STATUS to see the ledger.` | `💳 Pay now` |
| `maturity_payout` | `🏁 {{circle}} cycle complete! Final ledger:` + lines + `Payouts sent — check your MoMo wallet.` | — |
| `payout_receipt` | `{{amount}} sent to your MoMo wallet ({{ref}}). Thanks for saving with us, {{name}}! 🎉` | `Start next cycle`, `History` |
| `goal_reached` | `🎉 {{goal}} reached! {{amount}} sent to your MoMo wallet ({{ref}}).` | `New goal` |

---

## 10. Decision log (open questions)

1. **Payment gesture:** Request-to-Pay (member approves in MoMo app — recommended, matches prototype `collect`) vs payment link vs direct carrier billing in-chat. *Recommend R2P; revisit if MTN ships an in-chat payment product for Ghana.*
2. **Late-miss policy:** accumulate-only (v1, no penalty) vs eject-after-N-misses (community votes). *Default accumulate-only; no one is kicked mid-cycle.*
3. **Rotation mode** (classic susu) is the crowd-pleaser but needs trustee custody — deferred to v2, gated on the licensing work.
4. **Broadcast frequency:** the daily "all in" broadcast is the social glue but must not become noise — cap at one per day per circle.
5. **Language:** v1 English copy above; Twi/Ga/Pidgin variants slot into the same template slots (template approval doubles, but same structure).

---

*Flows map 1:1 to the prototype: `POST /circles`, `POST /users`, `GET /circles/:id` (ledger), `POST /circles/:id/pay`, `POST /nudges/run`, and the `momo.collect` / `momo.disburse` stubs in `src/services/`.*
