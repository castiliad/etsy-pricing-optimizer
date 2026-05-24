# MVP Build Brief — Etsy Pricing Optimizer

## Build objective

Create a professional but minimal no-login Etsy handmade pricing calculator that uses the verified formula spec and fixture tests to help sellers understand true profit and hourly wage.

## Stack recommendation

- Next.js + TypeScript
- Tailwind CSS
- Vitest for formula unit tests
- Playwright later for browser smoke
- Deploy target: Vercel or Netlify once approved

## Required first implementation files

Suggested paths:

```text
package.json
next.config.mjs
tsconfig.json
src/app/page.tsx
src/app/layout.tsx
src/lib/etsyFees.ts
src/lib/etsyFees.test.ts
src/components/PricingCalculator.tsx
src/components/ScenarioTable.tsx
src/components/AssumptionsPanel.tsx
src/content/copy.ts
```

## Formula requirements

Source of truth:

- `specs/fee-formula.md`
- `specs/fee-fixtures.json`

The formula module must:

- use cents/currency-safe math or deterministic rounding;
- pass all fixture tests;
- expose forward calculation;
- expose reverse required-price calculation;
- support fee overrides;
- keep offsite ad cap behavior explicit.

## UI requirements

Above the fold:

- hero copy: "Know your real Etsy profit before you list."
- calculator inputs;
- result cards for net profit, margin, effective hourly wage, total fees.

Calculator sections:

1. Product and price.
2. Handmade costs and labor.
3. Shipping and discount scenarios.
4. Etsy fee assumptions.
5. Results and scenario table.

Scenario rows:

- current/base;
- buyer pays shipping;
- free shipping;
- 20% discount;
- offsite ads;
- discount + offsite ads + free shipping.

## Validation CTA

Default: no payment. Add one of:

- "Email me the spreadsheet/checklist" placeholder form; or
- "Join early access for saved listing scenarios" button with no live external submit until approved.

## Copy constraints

- No official Etsy affiliation.
- No guaranteed profit claims.
- No tax/accounting advice.
- Visible assumptions and links to official Etsy Help sources.

## QA gates

Before claiming MVP complete:

```bash
npm install
npm run test
npm run build
npm run lint
npm audit --audit-level=moderate
git diff --check
```

If Playwright is added:

```bash
npm run test:e2e
```

## Acceptance criteria

- All 8 fee fixtures pass.
- Calculator works with default examples.
- Mobile layout has no horizontal overflow.
- Results update instantly as inputs change.
- Assumptions/disclaimer visible.
- Validation CTA does not collect payment or imply live account creation.
