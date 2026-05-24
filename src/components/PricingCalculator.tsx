'use client';

import { useMemo, useState } from 'react';
import { calculateEtsyFees, requiredListingPriceForMargin, requiredListingPriceForProfit, type EtsyFeeInput } from '@/lib/etsyFees';
import { ScenarioTable } from './ScenarioTable';

const baseInput: EtsyFeeInput = {
  preset: 'US-2026-05',
  quantity: 1,
  listing_price: 40,
  discount_rate: 0,
  shipping_charged_to_buyer: 5,
  gift_wrap_charged_to_buyer: 0,
  sales_tax_collected: 0,
  material_cost: 10,
  packaging_cost: 1.5,
  labor_hours: 0.75,
  target_hourly_wage: 20,
  actual_shipping_cost: 4.25,
  listing_fee: 0.2,
  transaction_fee_rate: 0.065,
  payment_processing_rate: 0.03,
  payment_processing_fixed_fee: 0.25,
  offsite_ads_attributed: false,
  offsite_ads_rate: 0.15,
  offsite_ads_fee_cap: 100
};

type NumberField = keyof Omit<EtsyFeeInput, 'preset' | 'offsite_ads_attributed'>;

type FieldConfig = { key: NumberField; label: string; step?: string; suffix?: string; min?: number; max?: number };
type FieldGroup = { title: string; description: string; fields: FieldConfig[] };

const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
const percent = (value: number) => `${(value * 100).toFixed(1)}%`;

const fieldGroups: FieldGroup[] = [
  {
    title: 'Product and price',
    description: 'Start with the list price and quantity you are considering.',
    fields: [
      { key: 'listing_price', label: 'Listing price', step: '0.01', min: 0 },
      { key: 'quantity', label: 'Quantity', step: '1', min: 1 }
    ]
  },
  {
    title: 'Handmade costs and labor',
    description: 'Include what you spend and the wage you want your time to earn.',
    fields: [
      { key: 'material_cost', label: 'Material cost', step: '0.01', min: 0 },
      { key: 'packaging_cost', label: 'Packaging cost', step: '0.01', min: 0 },
      { key: 'labor_hours', label: 'Labor hours', step: '0.05', min: 0 },
      { key: 'target_hourly_wage', label: 'Target wage', step: '0.01', min: 0 }
    ]
  },
  {
    title: 'Shipping and discount scenarios',
    description: 'Model buyer-paid shipping, free-shipping pressure, coupons, and tax-base effects.',
    fields: [
      { key: 'shipping_charged_to_buyer', label: 'Buyer-paid shipping', step: '0.01', min: 0 },
      { key: 'actual_shipping_cost', label: 'Actual shipping cost', step: '0.01', min: 0 },
      { key: 'discount_rate', label: 'Discount', step: '0.01', suffix: 'decimal', min: 0, max: 0.99 },
      { key: 'sales_tax_collected', label: 'Sales tax collected', step: '0.01', min: 0 },
      { key: 'gift_wrap_charged_to_buyer', label: 'Buyer-paid gift wrap', step: '0.01', min: 0 }
    ]
  },
  {
    title: 'Etsy fee assumptions',
    description: 'US defaults are editable so sellers can match their statements or country-specific fees.',
    fields: [
      { key: 'listing_fee', label: 'Listing fee per unit', step: '0.01', min: 0 },
      { key: 'transaction_fee_rate', label: 'Transaction fee rate', step: '0.001', suffix: 'decimal', min: 0, max: 0.99 },
      { key: 'payment_processing_rate', label: 'Payment processing rate', step: '0.001', suffix: 'decimal', min: 0, max: 0.99 },
      { key: 'payment_processing_fixed_fee', label: 'Payment fixed fee', step: '0.01', min: 0 },
      { key: 'offsite_ads_rate', label: 'Offsite Ads rate', step: '0.01', suffix: 'decimal', min: 0, max: 0.99 },
      { key: 'offsite_ads_fee_cap', label: 'Offsite Ads fee cap', step: '0.01', min: 0 }
    ]
  }
];

export function PricingCalculator() {
  const [input, setInput] = useState<EtsyFeeInput>(baseInput);
  const [ctaClicked, setCtaClicked] = useState(false);

  const calculation = useMemo(() => {
    try {
      const currentResult = calculateEtsyFees(input);
      const wageBreakEven = requiredListingPriceForProfit(input, 0);
      const thirtyMargin = requiredListingPriceForMargin(input, 0.3);
      const scenarioRows = [
        { name: 'Base / current', note: 'Your entered price and assumptions.', result: currentResult },
        {
          name: 'Buyer pays shipping',
          note: 'Keeps buyer-paid shipping on and deducts actual shipping.',
          result: calculateEtsyFees({ ...input, shipping_charged_to_buyer: Math.max(input.shipping_charged_to_buyer, input.actual_shipping_cost) })
        },
        {
          name: 'Free shipping',
          note: 'Buyer pays $0 shipping; seller still pays postage.',
          result: calculateEtsyFees({ ...input, shipping_charged_to_buyer: 0 })
        },
        {
          name: '20% discount',
          note: 'Models a seller coupon or sale discount.',
          result: calculateEtsyFees({ ...input, discount_rate: 0.2 })
        },
        {
          name: 'Offsite Ads',
          note: `Attributed order at ${(input.offsite_ads_rate * 100).toFixed(0)}% with cap.`,
          result: calculateEtsyFees({ ...input, offsite_ads_attributed: true })
        },
        {
          name: 'Discount + ads + free shipping',
          note: 'Stress test for stacked margin pressure.',
          result: calculateEtsyFees({ ...input, discount_rate: 0.2, shipping_charged_to_buyer: 0, offsite_ads_attributed: true })
        }
      ];
      return { result: currentResult, requiredForTargetWage: wageBreakEven, requiredForThirtyMargin: thirtyMargin, scenarios: scenarioRows, error: null };
    } catch (error) {
      return { result: null, requiredForTargetWage: null, requiredForThirtyMargin: null, scenarios: [], error: error instanceof Error ? error.message : 'Check the calculator inputs.' };
    }
  }, [input]);

  const { error, requiredForTargetWage, requiredForThirtyMargin, result, scenarios } = calculation;

  const updateNumber = (key: NumberField, raw: string) => {
    const value = Number(raw);
    setInput((current) => ({ ...current, [key]: Number.isFinite(value) ? value : 0 }));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
      <section className="rounded-3xl border border-slate-200 bg-white/95 p-5 shadow-xl shadow-amber-900/5 sm:p-6">
        <div className="space-y-6">
          {fieldGroups.map((group) => (
            <fieldset className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4" key={group.title}>
              <legend className="px-2 text-sm font-black uppercase tracking-[0.16em] text-clay">{group.title}</legend>
              <p className="mt-1 text-sm leading-6 text-slate-600">{group.description}</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {group.fields.map((field) => (
                  <label className="block" key={field.key}>
                    <span className="text-sm font-semibold text-slate-700">{field.label}</span>
                    <div className="mt-1 flex items-center rounded-2xl border border-slate-200 bg-white px-3 focus-within:border-clay focus-within:ring-4 focus-within:ring-orange-100">
                      <input
                        className="w-full min-w-0 bg-transparent py-3 text-base outline-none"
                        max={field.max}
                        min={field.min}
                        onChange={(event) => updateNumber(field.key, event.target.value)}
                        step={field.step ?? '0.01'}
                        type="number"
                        value={input[field.key] ?? 0}
                      />
                      {field.suffix === 'decimal' ? <span className="text-xs text-slate-500">0–1</span> : null}
                    </div>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>

        <label className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <span>
            <span className="block font-semibold text-slate-900">Order attributed to Offsite Ads</span>
            <span className="block text-sm text-slate-600">Use this for the current result; scenarios also compare ad impact.</span>
          </span>
          <input
            checked={input.offsite_ads_attributed}
            className="h-6 w-6 accent-clay"
            onChange={(event) => setInput((current) => ({ ...current, offsite_ads_attributed: event.target.checked }))}
            type="checkbox"
          />
        </label>
      </section>

      <aside className="space-y-4">
        {error || !result || !requiredForTargetWage || !requiredForThirtyMargin ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-5 text-red-800" role="alert">
            <p className="font-bold">Check your inputs</p>
            <p className="mt-2 text-sm leading-6">{error ?? 'The calculator could not compute this scenario.'}</p>
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <ResultCard label="Net profit" value={money(result.net_profit)} tone={result.net_profit >= 0 ? 'good' : 'bad'} />
              <ResultCard label="Margin" value={percent(result.net_margin)} />
              <ResultCard label="Effective hourly wage" value={`${money(result.effective_hourly_wage)}/hr`} />
              <ResultCard label="Total fees" value={money(result.total_fees)} />
            </div>

            <div className="rounded-3xl border border-clay/20 bg-clay p-5 text-white shadow-lg">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-100">Pricing targets</p>
              <p className="mt-3 text-sm text-orange-50">
                Break-even price after paying your target wage: <strong>{money(requiredForTargetWage.required_listing_price)}</strong>
              </p>
              <p className="mt-2 text-sm text-orange-50">Required listing price for 30% margin: <strong>{money(requiredForThirtyMargin.required_listing_price)}</strong></p>
            </div>
          </>
        )}

        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-5 text-center">
          <h2 className="text-xl font-bold text-ink">Want saved scenarios?</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">Validation only: this button records nothing, charges nothing, and does not create an account.</p>
          <button
            className="mt-4 w-full rounded-2xl bg-ink px-5 py-3 font-semibold text-white transition hover:bg-slate-700"
            onClick={() => setCtaClicked(true)}
            type="button"
          >
            Join early access interest list
          </button>
          {ctaClicked ? <p className="mt-3 text-sm font-semibold text-emerald-700">Interest noted locally — no data was submitted.</p> : null}
        </div>
      </aside>

      <div className="lg:col-span-2">
        <ScenarioTable scenarios={scenarios} />
      </div>
    </div>
  );
}

function ResultCard({ label, value, tone }: { label: string; value: string; tone?: 'good' | 'bad' }) {
  const toneClass = tone === 'good' ? 'text-emerald-700' : tone === 'bad' ? 'text-red-600' : 'text-ink';
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className={`mt-2 break-words text-3xl font-black ${toneClass}`}>{value}</p>
    </div>
  );
}
