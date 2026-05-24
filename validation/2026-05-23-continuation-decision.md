# Continuation Decision — Etsy Pricing Optimizer

Date: 2026-05-23

## Decision

**Proceed to focused MVP/free calculator build.**

The Stage 1 demand research and Stage 2 formula verification thresholds are met enough to justify building the smallest useful validation instrument.

## Evidence summary

### Demand threshold

Research file: `research/research-summary.md`  
Ledger: `.agent/research-ledger.md`

Thresholds from plan:

- 20+ high-signal examples from reachable communities.
- 5+ examples involving compounding fees, discounts, free shipping, labor wage, or offsite ads.
- 3+ competitor gaps addressable by a focused single-page calculator.

Observed:

- 22 source-backed seller pain examples were collected.
- At least 14 examples involve multi-fee compounding, free shipping, discounts, labor/time, offsite ads, or true net profit.
- Competitor gaps identified:
  1. handmade labor wage and reverse-price gap;
  2. multi-scenario compounding gap;
  3. no-signup transparent assumptions gap;
  4. pre-listing decision gap;
  5. seller-language education gap.

Caveat: Reddit/source evidence is strong for pain and language but not proof of willingness to pay. The MVP should measure waitlist/unlock intent rather than assume paid demand.

### Formula threshold

Formula spec: `specs/fee-formula.md`  
Fixtures: `specs/fee-fixtures.json`

Observed:

- Official Etsy Help sources verified for listing fee, transaction fee, US payment processing, payment processing base, and Offsite Ads.
- Default preset defined: `US-2026-05`.
- 8 numeric fixtures created and JSON validated.
- Country-specific uncertainty and manual override needs are documented.

## Build scope approved by evidence

Build a no-login, free, browser-first calculator with:

1. Inputs:
   - listing price;
   - quantity;
   - material cost;
   - packaging cost;
   - labor hours;
   - target hourly wage;
   - buyer-paid shipping;
   - actual shipping cost;
   - discount percentage;
   - offsite ads toggle/rate;
   - fee preset / manual overrides.
2. Outputs:
   - true net profit;
   - true net margin;
   - effective hourly wage;
   - total Etsy fees;
   - scenario table for base, free shipping, discount, offsite ads, combined;
   - required listing price to hit target profit or wage/margin.
3. Trust layer:
   - visible assumptions;
   - official-source links;
   - "not tax/accounting advice; not affiliated with Etsy" disclaimer.
4. Validation CTA:
   - email/waitlist/download intent, not live payment by default.

## Do not build yet

- Etsy API integration.
- User accounts or saved listings.
- Stripe Checkout/webhooks.
- Logged-in outreach automation.
- Paid ads.
- Country-specific fee presets beyond US unless quick/manual override.

## Next recommended execution

Create the MVP app skeleton and formula module using TDD:

1. Choose stack: Next.js + TypeScript + Tailwind, deployable to Vercel/Netlify.
2. Implement pure formula library from `specs/fee-formula.md`.
3. Write tests from `specs/fee-fixtures.json`.
4. Build single-page calculator and landing copy.
5. Add validation CTA as disabled/mock or simple non-payment form until approval.
6. Run local QA and browser smoke.

## Approval boundaries still active

Ask before:

- creating/publishing a public remote repo;
- deploying to a public URL if visibility matters;
- adding analytics/tracking;
- connecting Stripe/payment;
- posting outreach from any real account;
- buying domains or spending money.
