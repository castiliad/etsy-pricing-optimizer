import { AssumptionsPanel } from '@/components/AssumptionsPanel';
import { PricingCalculator } from '@/components/PricingCalculator';

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <section className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div>
          <p className="inline-flex rounded-full border border-amber-200 bg-white/80 px-4 py-2 text-sm font-semibold text-clay shadow-sm">
            Handmade pricing calculator · US Etsy fee preset
          </p>
          <h1 className="mt-5 text-4xl font-black tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Know your real Etsy profit before you list.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-700">
            Estimate net profit, margin, effective hourly wage, and the fee impact of discounts, free shipping, and Offsite Ads — with every assumption visible and editable.
          </p>
        </div>
        <div className="rounded-3xl border border-amber-200 bg-white/80 p-5 shadow-xl shadow-amber-900/10">
          <h2 className="text-2xl font-bold text-ink">Built for validation, not lock-in</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
            <li>✓ No login, no payment, no analytics.</li>
            <li>✓ Fee fixture tests cover Etsy listing, transaction, processing, shipping, discount, tax-base, and Offsite Ads cap assumptions.</li>
            <li>✓ Reverse price targets show what you may need to charge to protect wage or margin.</li>
          </ul>
        </div>
      </section>

      <PricingCalculator />
      <AssumptionsPanel />
    </main>
  );
}
