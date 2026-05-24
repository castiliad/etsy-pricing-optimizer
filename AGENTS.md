# AGENTS.md — Etsy Pricing Optimizer

## Mission

Build and validate a focused Etsy handmade pricing/margin optimizer as the first proof of the agent-built micro-SaaS pipeline.

The first objective is not a large SaaS. It is a validation instrument: a useful free calculator plus evidence collection that proves whether Etsy sellers have a monetizable pricing/margin pain.

## Audience

Independent handmade Etsy sellers who need to understand true profit after Etsy fees, labor, materials, discounts, free shipping, and offsite ads.

## Operating rules

- Prefer evidence over polish.
- Keep all assumptions visible in specs/contracts.
- Do not make official Etsy affiliation claims.
- Do not provide tax/accounting advice; frame outputs as estimates.
- Do not wire live payments, analytics, tracking, domains, or logged-in posting without Alexander approval.
- Draft outreach/content for approval before posting from any real account.
- Public sources can be read autonomously with respectful rate limits.
- Preserve ledgers: research, validation signals, decisions, agent runs.

## Primary artifacts

- `.agent/product.contract.yaml` — product scope and claims guardrails.
- `.agent/payment.contract.yaml` — payment mode and approval boundaries.
- `.agent/brand.contract.yaml` — positioning and copy constraints.
- `.agent/research-ledger.md` — demand/competitor/SEO evidence.
- `.agent/validation-ledger.md` — experiments and signals.
- `specs/fee-formula.md` — Etsy fee assumptions and formula fixtures.
- `.agent/runbooks/*.md` — repeatable operating procedures.

## Quality gates

Before claiming a build or validation phase is complete, verify with concrete evidence:

- source URLs / quotes for market claims;
- formula sources and fixture tests for math;
- local tests/build for code;
- live URL + HTTP/browser verification for deployment;
- clean git status or explicit uncommitted-work note.
