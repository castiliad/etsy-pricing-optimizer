# Etsy Fee Formula Spec

Status: initial source-backed draft  
Last verified: 2026-05-23  
Default preset: `US-2026-05` (USD, United States seller bank account, Etsy Payments)

This document defines the first pricing/margin formula for the Etsy Handmade Pricing & Multi-Fee Margin Optimizer. Keep these assumptions visible in the UI and allow manual overrides because Etsy fees vary by seller country, bank-account location, currency, ad enrollment, tax/VAT rules, and future policy changes.

## Official source checkpoints

Primary sources used without logging in:

1. Etsy Help, **Etsy Fee Basics**: `https://help.etsy.com/hc/en-us/articles/360035902374-Etsy-Fee-Basics` (also available through Zendesk Help Center API). Relevant statements verified 2026-05-23:
   - Listing fee: "The listing fee is a flat rate charge of $0.20 USD per listing."
   - Transaction fee: "Etsy charges 6.5% of the total order amount in your designated listing currency."
   - Transaction fee applies to "the total cost of the item, along with shipping and gift wrap (if you charge your customers for those)."
   - Payment processing fees are "a set rate plus a percent" that vary by country and are taken from total sale price including shipping fees and applicable sales tax.
2. Etsy Help, **What are Payment Processing Fees for Selling on Etsy?**: `https://help.etsy.com/hc/en-us/articles/115015628847-What-are-Payment-Processing-Fees-for-Selling-on-Etsy` (verified 2026-05-23):
   - Payment processing fees are charged on each Etsy Payments transaction.
   - They are taken from total sale price including shipping fees and applicable sales tax.
   - They are in addition to the 6.5% transaction fee.
   - United States rate table row: `3% + 0.25 USD`.
3. Etsy Help, **How Etsy's Offsite Ads Work**: `https://help.etsy.com/hc/en-us/articles/360000338367-How-Etsy-s-Offsite-Ads-Work` (verified 2026-05-23):
   - Offsite Ads fee is charged only for orders attributed to Offsite Ads.
   - Shops under `$10,000 USD` Etsy revenue are charged `15%` for an attributed order; shops at least `$10,000 USD` get a discounted `12%` rate.
   - Offsite Ads fee for an order will never exceed `$100 USD`.
   - Offsite Ads are optional for shops below the threshold but required after crossing it, per Etsy's described policy.

## US default fee preset

Use this as the default until the user selects another country/preset:

```json
{
  "preset_id": "US-2026-05",
  "currency": "USD",
  "listing_fee": 0.20,
  "transaction_fee_rate": 0.065,
  "payment_processing_rate": 0.03,
  "payment_processing_fixed_fee": 0.25,
  "offsite_ads_standard_rate": 0.15,
  "offsite_ads_discounted_rate": 0.12,
  "offsite_ads_fee_cap": 100.00
}
```

## Inputs / variables

All money values are in the selected preset currency unless stated otherwise.

- `listing_price`: public item price before seller discount.
- `quantity`: units sold from the listing. Default `1`.
- `discount_rate`: seller discount/coupon as decimal, e.g. `0.20` for 20% off. Default `0`.
- `shipping_charged_to_buyer`: shipping amount paid by buyer. For "free shipping", this is `0` even if seller has actual shipping cost.
- `gift_wrap_charged_to_buyer`: optional buyer-paid gift-wrap amount. Default `0`.
- `sales_tax_collected`: applicable sales tax/VAT collected from buyer. Default `0`. In the US, this may be marketplace-collected/remitted by Etsy; include only for estimating payment-processing base when known.
- `material_cost`: direct item material cost.
- `packaging_cost`: packaging/insert cost.
- `labor_hours`: handmade labor time.
- `target_hourly_wage`: labor cost rate chosen by seller.
- `actual_shipping_cost`: seller's postage/label/carrier cost, regardless of buyer-paid/free shipping.
- `listing_fee`: fixed listing fee per sold/renewed unit. US default `$0.20`.
- `transaction_fee_rate`: US default `0.065`.
- `payment_processing_rate`: US default `0.03`.
- `payment_processing_fixed_fee`: US default `$0.25` per order.
- `offsite_ads_attributed`: boolean; true only if the order is attributed to Offsite Ads.
- `offsite_ads_rate`: `0`, `0.15`, or `0.12` for the US defaults, but overrideable.
- `offsite_ads_fee_cap`: US default `$100` per attributed order.

## Forward calculation

Use Decimal/currency-safe math. Recommended implementation: calculate each displayed fee component to cents using `ROUND_HALF_UP`, then sum displayed cents for `total_fees`. Keep internal unrounded values available if later reconciliation needs exact Etsy statement matching.

1. Discounted item subtotal:

```text
discounted_item_subtotal = listing_price * (1 - discount_rate) * quantity
```

2. Fee base for Etsy transaction fee and seller revenue before fees:

```text
fee_base = discounted_item_subtotal + shipping_charged_to_buyer + gift_wrap_charged_to_buyer
```

3. Payment-processing base:

```text
payment_processing_base = fee_base + sales_tax_collected
```

4. Etsy fees:

```text
listing_fee_total = listing_fee * quantity
transaction_fee = transaction_fee_rate * fee_base
payment_processing_fee = payment_processing_rate * payment_processing_base + payment_processing_fixed_fee
raw_offsite_ads_fee = offsite_ads_attributed ? offsite_ads_rate * fee_base : 0
offsite_ads_fee = min(raw_offsite_ads_fee, offsite_ads_fee_cap)
total_fees = listing_fee_total + transaction_fee + payment_processing_fee + offsite_ads_fee
```

5. Seller costs:

```text
labor_cost = labor_hours * target_hourly_wage
total_costs = material_cost + packaging_cost + labor_cost + actual_shipping_cost
```

6. Profit and margin:

```text
net_profit = fee_base - total_fees - total_costs
net_margin = net_profit / fee_base
```

Do **not** treat `sales_tax_collected` as seller revenue in `net_profit`; it is included only in `payment_processing_base` because Etsy says processing fees include applicable sales tax.

## Shipping treatment

- Buyer-paid shipping increases `fee_base` and is subject to Etsy transaction and payment processing fees.
- Free shipping means `shipping_charged_to_buyer = 0`; the seller still enters `actual_shipping_cost`, which reduces profit.
- If the seller builds shipping into `listing_price`, the optimizer naturally treats it as item revenue and feeable revenue.
- Etsy-purchased shipping labels can have separate label fees/costs; model these as `actual_shipping_cost` or a future `etsy_shipping_label_cost` field.

## Discount treatment

Use the actual buyer-paid discounted item amount as the fee base input. A seller coupon/discount reduces `discounted_item_subtotal`, so percentage fees are estimated on the discounted price plus buyer-paid shipping/gift wrap. If Etsy statements show a different treatment for a specific promotion type, expose a manual override.

## Reverse-price derivation

Goal: solve required pre-discount `listing_price` for a target profit or target margin under the no-cap branch of Offsite Ads.

Definitions:

```text
P = listing_price before discount
q = quantity
d = discount_rate
S = shipping_charged_to_buyer
G = gift_wrap_charged_to_buyer
T = sales_tax_collected
rt = transaction_fee_rate
rp = payment_processing_rate
pf = payment_processing_fixed_fee
lf = listing_fee per unit
ro = offsite_ads_attributed ? offsite_ads_rate : 0
C = material_cost + packaging_cost + labor_hours * target_hourly_wage + actual_shipping_cost
B = P * (1 - d) * q + S + G
F = lf * q + pf
R = rt + rp + ro
```

When the Offsite Ads cap does not bind:

```text
net_profit = B * (1 - R) - rp * T - F - C
```

Solve for a target net profit `N`:

```text
required_fee_base = (N + rp * T + F + C) / (1 - R)
required_listing_price = (required_fee_base - S - G) / ((1 - d) * q)
```

Solve for target margin `m`, where `net_margin = net_profit / B`:

```text
required_fee_base = (rp * T + F + C) / (1 - R - m)
required_listing_price = (required_fee_base - S - G) / ((1 - d) * q)
```

Validation constraints:

- Denominator `1 - R` must be positive for target profit.
- Denominator `1 - R - m` must be positive for target margin.
- `discount_rate` must be `< 1`.
- If `raw_offsite_ads_fee > offsite_ads_fee_cap`, the formula becomes piecewise. In that branch, replace `ro * B` with fixed `offsite_ads_fee_cap` and solve:

```text
net_profit = B * (1 - rt - rp) - rp * T - F - C - offsite_ads_fee_cap
required_fee_base = (N + rp * T + F + C + offsite_ads_fee_cap) / (1 - rt - rp)
```

Then verify the solved `B` actually triggers the cap: `ro * B >= offsite_ads_fee_cap`.

## Caveats and uncertainty

- Country-specific payment processing fees vary by seller bank-account location and sometimes domestic/international order status. Always let users override rate and fixed fee.
- VAT, GST, sales tax, regulatory operating fees, currency conversion, deposit fees, Etsy Ads CPC spend, Pattern, Square, PayPal availability, refunds, reserves, and subscription fees are out of scope for v1 unless entered manually as costs/overrides.
- Offsite Ads attribution is order-specific and may not be known before sale; model as a scenario toggle.
- Offsite Ads order-total/tax treatment can be ambiguous from public wording. For v1, apply Offsite Ads to `fee_base` excluding collected tax, cap at `$100`, and disclose this assumption.
- Listing fee treatment can differ for renewals, multi-quantity purchases, custom listings, and private listings. For v1, default to one `$0.20` listing/renewal fee per unit sold.
- Etsy may update fees at any time. Store `preset_id` and `verified_at` with calculations.

## User-facing disclaimer copy

"This calculator is an estimate based on the fee assumptions shown here. Etsy fees vary by country, currency, tax rules, payment method, ad attribution, and future Etsy policy changes. This tool is not affiliated with Etsy and is not tax, accounting, legal, or financial advice. Check your Etsy Payment account and fee settings before making pricing decisions."
