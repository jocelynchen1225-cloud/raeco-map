import { INDUSTRY_ORDER, INDUSTRY_LABELS, getIndustryColor } from "../lib/taskVisuals";

export default function LandingIndustryStrip() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {INDUSTRY_ORDER.map((id) => (
        <span
          key={id}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-100 bg-white/80 px-4 py-3 font-body text-xs font-bold uppercase tracking-wide text-[var(--color-ink)]"
        >
          <i aria-hidden="true" className="size-2 rounded-full" style={{ background: getIndustryColor(id) }} />
          {INDUSTRY_LABELS[id]}
        </span>
      ))}
    </div>
  );
}
