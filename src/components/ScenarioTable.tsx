import type { EtsyFeeResult } from '@/lib/etsyFees';

type Scenario = {
  name: string;
  note: string;
  result: EtsyFeeResult;
};

const formatMoney = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

const formatPercent = (value: number) => `${(value * 100).toFixed(1)}%`;

export function ScenarioTable({ scenarios }: { scenarios: Scenario[] }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 p-5">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-clay">Scenario comparison</p>
        <h2 className="mt-1 text-2xl font-bold text-ink">See what changes your margin fastest</h2>
      </div>
      <div className="w-full overflow-x-auto">
        <table className="min-w-[720px] w-full border-collapse text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-5 py-3 font-semibold">Scenario</th>
              <th className="px-5 py-3 font-semibold">Net profit</th>
              <th className="px-5 py-3 font-semibold">Margin</th>
              <th className="px-5 py-3 font-semibold">Hourly wage</th>
              <th className="px-5 py-3 font-semibold">Total fees</th>
            </tr>
          </thead>
          <tbody>
            {scenarios.map((scenario) => (
              <tr className="border-t border-slate-100" key={scenario.name}>
                <td className="px-5 py-4">
                  <p className="font-semibold text-slate-950">{scenario.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{scenario.note}</p>
                </td>
                <td className={scenario.result.net_profit >= 0 ? 'px-5 py-4 font-semibold text-emerald-700' : 'px-5 py-4 font-semibold text-red-600'}>
                  {formatMoney(scenario.result.net_profit)}
                </td>
                <td className="px-5 py-4">{formatPercent(scenario.result.net_margin)}</td>
                <td className="px-5 py-4">{formatMoney(scenario.result.effective_hourly_wage)}/hr</td>
                <td className="px-5 py-4">{formatMoney(scenario.result.total_fees)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
