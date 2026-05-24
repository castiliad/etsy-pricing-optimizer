# Build Runbook

## Build philosophy

Build the smallest calculator that is genuinely useful and measurable. Do not build accounts, dashboards, or Etsy integrations before validation.

## Required pre-build artifacts

- `.agent/product.contract.yaml`
- `.agent/brand.contract.yaml`
- `.agent/payment.contract.yaml`
- `research/research-summary.md`
- `specs/fee-formula.md`

## MVP acceptance

- User can enter costs, labor, shipping, discounts, offsite ads, and target wage/margin.
- App shows current profit and real hourly wage.
- App reverse-calculates required list price.
- Fee assumptions are visible.
- Unit tests cover formula fixtures.
- Mobile and desktop calculator flows work.
- Payment remains disabled unless approved.

## QA commands

Define concrete commands when stack is chosen. Minimum expected gates:

```bash
npm run test
npm run build
npm run qa
npm audit --audit-level=moderate
git diff --check
```
