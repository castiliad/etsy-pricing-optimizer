import { disclaimer, officialSources } from '@/content/copy';

export function AssumptionsPanel() {
  return (
    <section className="rounded-3xl border border-amber-200 bg-white/90 p-5 shadow-sm sm:p-6" aria-labelledby="assumptions-heading">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-clay">Visible assumptions</p>
          <h2 id="assumptions-heading" className="mt-1 text-2xl font-bold text-ink">US Etsy fee preset, editable by you</h2>
        </div>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-900">US-2026-05 default</span>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {officialSources.map((source) => (
          <a
            className="rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:-translate-y-0.5 hover:border-amber-300 hover:bg-white"
            href={source.href}
            key={source.href}
            rel="noreferrer"
            target="_blank"
          >
            <h3 className="font-semibold text-slate-950">{source.label}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{source.note}</p>
            <p className="mt-3 text-sm font-semibold text-clay">Open official Etsy Help source →</p>
          </a>
        ))}
      </div>

      <p className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-950">{disclaimer}</p>
    </section>
  );
}
