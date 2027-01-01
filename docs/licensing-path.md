# SusuPadi — Ghana licensing path (2026)

What it takes to run SusuPadi in Ghana, by phase. All figures are from public
sources with dates (see [Sources](#sources)); **nothing here replaces
advice from Ghanaian counsel** — regulators update requirements regularly and
several figures below are approximate or in flux.

---

## 0. TL;DR — the three-phase ladder

| Phase | What you run | Money held? | Regulator | Cost (GHS) | Timeline |
|---|---|---|---|---|---|
| **0. Pre-launch** | Company, data protection, KYC, legal opinion | — | RGD / DPC / GRA | ~5–10k | 2–4 weeks |
| **1. Committed savings (non-custodial)** | Solo goal-save via Paystack/MoMo merchant → PSP Standard at scale | Never (collect → spend on goal / return to payer) | BoG (payments) | ~1k + legal | Live in weeks; PSP 3–6 mo |
| **2. Custodial circles via trustee partner** | Accumulation + rotation powered by an SEC-licensed fund manager | Yes — by the partner, not by us | SEC (via partner) | Legal + revenue share | 2–4 months to sign |
| **3. Own SEC fund-management licence** | Only if partnership economics fail | Yes — by us | SEC | 2–5m capital + ~25k/yr levy | 6–12 months |

**The one-sentence rule:** money that *moves through* SusuPadi is a payment
service (BoG); money that *sits with* SusuPadi as savings is a securities
product (SEC) — and SEC Ghana is actively policing unregistered savings apps
in 2026. So: never let money sit with us in v1, and get an SEC-licensed
partner before any custody.

---

## 1. The core legal question: committed savings vs custodial

The whole design hinges on this line. Analysis (flag for counsel):

| Model | What happens to the money | Regulatory colour |
|---|---|---|
| **Committed savings** | GH¢5/day collected → immediately buys the goal (data, ECG, school fee) or is returned to the payer's own wallet. No interest, no returns promised, near-zero holding time. | **Payment service.** The "savings" framing is a product fiction; legally it's a collection/disbursement flow. Regulated under the Payment Systems and Services Act 2019 (Act 987) when we run it ourselves. |
| **Custodial accumulation** | Members' contributions held until cycle end, then returned. There's a promise of return of principal. | **Securities/savings product.** Falls under SEC oversight (collective investment / fund-management territory) and BoG's EMI rule that savings products are only permissible **"in partnership with banks and duly regulated institutions"**. |
| **Rotation (classic susu)** | One member takes the whole pot per cycle. | Highest scrutiny. No interest, but it *is* a mutual savings scheme — only via a licensed partner, after a specific counsel opinion. |

**Mitigations that keep v1 non-custodial:**
- **Zero holding:** pay the goal the moment money lands (Reloadly/utility rails) or disburse back immediately.
- **No returns, ever** (no interest, no "double your savings").
- **Transparent disclosure:** "we are not a bank; money is not held by us."
- Volumes stay on regulated rails (Paystack / MTN MoMo merchant) until we hold our own PSP licence.

---

## 2. Phase 0 — pre-launch compliance (weeks 1–4, ~GHS 5–10k)

| Item | Detail | Cost (GHS) | Source |
|---|---|---|---|
| Company | Register a limited company (Companies Act 2019, Act 992) — e.g. "Sika Technologies Ltd" | ~500–1,000 + stamp duties | RGD |
| TIN | GRA tax identification number | Free | GRA |
| **DPA registration** | Mandatory for any data controller (Act 843 s.27) | **Large 1,800 / Medium 900 / Small & startup 120**, renew every 2 yrs | DPC FAQ, 2026 |
| GIPC (if foreign-owned) | GIPC Act 865 registration; min capital US$500k (JV) / US$1m (wholly foreign) | % + fees | mondaq 2021 |
| AML/KYC | AML Act 2020 (Act 1044) compliance, Ghana Card (NIA) verification, transaction monitoring | Internal build | — |
| Legal opinion | Counsel signs off on the committed-savings money flow (§1) | ~3–8k | — |
| Payment rails | Paystack Ghana (1.95%) / MTN MoMo merchant collection | 0 setup | Paystack 2026 |

> **Data protection note:** a Data Protection (2025) Bill is in progress and
> would replace the DPC with a "Data Protection Authority" with broader powers
> — not yet law, but plan compliance as if it will pass (Sustineri, Apr 2026).

---

## 3. Phase 1 — committed savings (non-custodial)

**Launch posture:** no own licence needed at low volume — collect via
Paystack / MTN MoMo merchant, which are themselves licensed. This is exactly
the prototype's `momo.collect → ledger → disburse` loop.

**When volume grows, hold your own PSP.** BoG licence tiers (fees verified
against the BoG schedule via mondaq (Jul 2021) and corroborated by
BusinessFront (Nov 2025)):

| Licence | Integrity capital | Processing | Licence fee | Renewal | Tenure |
|---|---|---|---|---|---|
| Dedicated E-Money Issuer (EMI) | GHS 20,000,000 | 25,000 | 100,000 | 10,000 | 5 yrs |
| PSP (Scheme) | GHS 8,000,000 | 20,000 | 90,000 | 8,000 | 5 yrs |
| PSP (Enhanced) | GHS 2,000,000 | 12,000 | 40,000 | 7,000 | 5 yrs |
| PSP (Medium) | GHS 800,000 | 8,000 | 15,000 | 5,000 | 5 yrs |
| **PSP (Standard)** | **None** | 500 | 1,000 | 200 | 5 yrs |

Key rules:
- **PSP Standard requires 100% Ghanaian ownership** and connects to an
  Enhanced PSP to operate (BoG licence categories; Legal500 2023). FinHive
  (Jun 2026) confirms a startup can enter at Standard **with no capital
  requirement** and climb.
- All other tiers require **≥30% Ghanaian shareholding** (mondaq 2021).
- The **Enhanced** tier is the one that unlocks "marketplace for financial
  services offered by duly regulated financial service providers" — i.e. the
  natural home for running circles *with* a licensed partner (§4).
- The **EMI** tier is the only one whose permissible activities mention
  savings — and explicitly **"ONLY in partnership with banks and duly
  regulated institutions"** (mondaq 2021). This is the regulatory
  acknowledgement that savings = partnership, not solo.
- Integrity capital is lodged with BoG for the life of the licence (returned
  at wind-up) — it is *not* working capital.

**Recommended path:** stay on merchant rails (Phase 1) → apply for
**PSP Standard** (GHS 1,000 total fees, no capital) once direct collection
matters → climb to Medium/Enhanced only when the partnership model needs it.
Timeline for a BoG application: **plan 3–6 months** (regulator processing;
counsel-driven).

---

## 4. Phase 2 — custodial circles via an SEC-licensed trustee partner

The pragmatic Ghanaian precedent is **Achieve** — a savings/investment app
operated by **Petra Securities Ltd**, which holds the **SEC fund-management
licence**; the app is the distribution/UX layer (Tech Labari, Oct 2025).
SusuPadi should mirror this:

```
Member ──MoMo──▶ SusuPadi (tech + distribution)
                    │   (collects, runs the ledger, nudges)
                    ▼
              Licensed Fund Manager (SEC) ── holds members' money
                    │   (trust account / CIS, settles per guidelines)
                    ▼
              Payouts back to members' MoMo wallets
```

**What to look for in a partner** (SEC-registered fund managers list is
public on sec.gov.gh):
- Valid SEC licence + fit-and-proper principals (the 2025 **Financial
  Resources Guidelines** require higher minimum *liquid* capital, phased —
  50% by Dec 2025, 75% by Jun 2026, 100% after — so check the partner is on
  track).
- Track record running retail savings/unit trusts.
- Willingness to do a white-label "susu" product and share fees.

**Commercial structure:** SusuPadi earns a tech/distribution fee (e.g. 1% on
flows); the fund manager earns its management fee; members' principal is
segregated from both. Written agreements: distribution agreement + data
processing agreement + fee schedule. **Timeline: 2–4 months** to shortlist,
DD, and sign; the product launch (rotation mode) is gated on this signature.

**SEC pressure is real and current:** SEC Ghana issued directives (June 2026)
against unregistered online investment/savings platforms and renewed CMO
registrations (Dec 2025) — an unlicensed SusuPadi would be exactly the target
of that enforcement. Do not launch circle custody without the partner.

---

## 5. Phase 3 — own SEC fund-management licence (only if justified)

| Item | Figure | Source / status |
|---|---|---|
| Minimum paid-up capital (fund manager) | ≈ **GHS 2m** (some sources 5m) | sepcol 2026 table; **verify with SEC** |
| 2025 Financial Resources Guidelines | Stricter *liquid* capital, phased to 100% through 2026 | SEC PDF, Aug 2025 |
| Annual market-operator levy (fund manager) | **GHS 25,000/yr** (2025 fees; Trustees levy GHS 60,000) | sec.gov.gh Market Fees |
| Application/registration fees | Low thousands of GHS | sepcol table; verify |
| Timeline | 6–12 months (capital + fit-and-proper + systems) | industry norm |

**Honest take:** with a good trustee partner, SusuPadi will likely **never
need** its own SEC licence — the partnership is cheaper, faster, and the SEC
already blesses that shape. Revisit only if the partner's economics break or
we want to launch our own unit trust at scale.

---

## 6. Optional: BoG fintech sandbox

BoG's Fintech & Innovation Office runs a **regulatory sandbox** for
innovative products (including earlier fintech cohorts) — useful to pilot the
custodial circle model under supervisory comfort before committing to the full
licence ladder. Application is cohort-based; low cost. Also worth watching:
BoG has proposed a **continental sandbox** for Ghanaian companies (2026).
Sources: bog.gov.gh sandbox framework; Fintech Association post (2026).

---

## 7. Adjacent rules to keep on the radar

| Area | What to know |
|---|---|
| **Digital credit** | BoG now requires digital credit providers to be licensed with minimum capital — relevant only when SusuPadi adds lending from savings data (that's the 24-month play, not the MVP). |
| **AML/CFT** | Act 1044 + BoG directives: customer due diligence (Ghana Card), transaction monitoring, reporting thresholds. Budget it in from day 1 — it's a licence precondition later. |
| **Withholding tax** | 8% WHT applies to certain merchant/payment service fees in Ghana (PayAtlas, Jan 2026) — factor into pricing. |
| **Consumer protection** | BoG consumer-protection guidelines apply to PSPs; the "we are not a bank" disclosure is both good practice and compliance hygiene. |

---

## 8. Recommended roadmap with costs

```
Month 0–1   Phase 0: company, TIN, DPA (GHS 120–1,800), AML controls,
            legal opinion on committed-savings, Paystack/MoMo merchant.
            Cost ~GHS 5–10k.

Month 1–3   Phase 1 launch: solo goal-save live (non-custodial).
            Parallel: shortlist SEC-licensed fund managers (Phase 2 DD).
            Optional: submit PSP Standard application (GHS 1,000, no capital).

Month 2–4   Sign trustee-partner agreement → custody model ready.
            Gate: circle rotation mode ships ONLY after this signature.

Month 6+    Scale circles; add insurance + credit (via licensed partners).
            Revisit own SEC licence only if partnership economics fail.
```

**Bare-minimum costs to be live (Phase 0 + 1):** ~GHS 6–12k and 4–8 weeks,
excluding engineering. **Phase 2 (custody) adds:** legal + partner fees.
**Phase 3 (own SEC licence):** GHS 2m+ capital — not required at this stage.

---

## Sources

- **BoG PSP licence categories & EMI activities** — bog.gov.gh/fintech-innovation/licence-categories; mondaq "How a FinTech can obtain a PSP licence in Ghana" (Firmus Advisory, Jul 2021) — fee schedule, integrity capital, 30% Ghanaian shareholding, EMI "savings only in partnership".
- **PSP capital corroboration (2025)** — BusinessFront, "Fintech passport: Ghana license" (Nov 2025): Medium GHS 800k, Enhanced GHS 2m.
- **Standard PSP no capital requirement** — FinHive Africa Regulation Guide (Jun 2026); Legal500 PSP guide (2023) — Standard reserved for 100% Ghanaian-owned; Enhanced ≥30% Ghanaian.
- **SEC 2025 Financial Resources Guidelines** — sec.gov.gh (Aug 2025): phased liquid-capital increases; mondaq summary (Nov 2025): paid-up capital ranges GHS 200k–400m by operator.
- **SEC fees/levies** — sec.gov.gh "Market Fees and Charges" (Fund Managers GHS 25,000); "Guidelines on Market Levies 2025".
- **SEC enforcement + renewals** — SEC Ghana directives on unregistered online investment platforms (Jun 2026); CMO renewal notice (Dec 2025).
- **SEC capital requirement table (fund manager ≈ GHS 2m)** — sepcol.org (2026); **verify current figure with SEC**.
- **Achieve/Petra precedent** — Tech Labari, "Five fintech apps that can increase savings…" (Oct 2025).
- **DPA fees** — dataprotection.org.gh FAQ (Large 1,800 / Medium 900 / Small 120; 2-yr renewal); 2025 Data Protection Bill analysis — Sustineri Attorneys (Apr 2026).
- **Sandbox** — bog.gov.gh "Regulatory Sandbox Framework"; Fintech Association of Kenya post on BoG fintech rules & continental sandbox (2026).
- **WHT** — PayAtlas Ghana country guide (Jan 2026).

*Prepared for planning purposes; verify every figure with counsel before
spending. Regulatory requirements changed at least twice during the 2025–2026
window alone (SEC capital phases, DPA Bill, PSP fee direction).*
