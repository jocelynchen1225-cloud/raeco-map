import { LayoutGrid, User } from "lucide-react";
import stakeholders from "../data/stakeholders.json";
import { STAKEHOLDER_ICONS, INDUSTRY_ORDER, getIndustryColor } from "../lib/taskVisuals";

const sortedStakeholders = [...stakeholders].sort((a, b) => INDUSTRY_ORDER.indexOf(a.industry) - INDUSTRY_ORDER.indexOf(b.industry));

export default function StakeholderLegend({ className = "", style, selectedStakeholderId, onSelectStakeholder }) {
  const clickable = Boolean(onSelectStakeholder);
  const RoleButton = clickable ? "button" : "div";
  return (
    <aside className={`w-[218px] rounded-[22px] border border-white/85 bg-white/78 p-3.5 shadow-[0_12px_36px_rgba(30,40,70,0.1)] backdrop-blur-2xl ${className}`} style={style}>
      <div className="mb-3 px-1">
        <p className="font-body text-[10px] font-extrabold uppercase tracking-[.15em] text-[var(--color-brand)]/60">Map view</p>
        <h3 className="mt-1 font-body text-sm font-extrabold text-[var(--color-ink)]">Filter by stakeholder</h3>
      </div>
      {clickable && <button type="button" onClick={() => onSelectStakeholder("all")} className={`mb-1 flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left font-body text-xs font-bold transition ${selectedStakeholderId === "all" ? "bg-[var(--color-brand)]/8 text-[var(--color-brand)]" : "text-slate-600 hover:bg-slate-50"}`}><span className="grid h-7 w-7 place-items-center rounded-full bg-[var(--color-brand)]/10 text-[var(--color-brand)]"><LayoutGrid size={14}/></span>All roles{selectedStakeholderId === "all" && <span className="ml-auto h-2 w-2 rounded-full bg-[var(--color-brand)]"/>}</button>}
      <ul className="max-h-[min(68vh,620px)] space-y-0.5 overflow-y-auto pr-1">
        {sortedStakeholders.map((s) => {
          const Icon = STAKEHOLDER_ICONS[s.icon] ?? User;
          const color = getIndustryColor(s.industry);
          const active = selectedStakeholderId === s.id;
          return <li key={s.id}><RoleButton type={clickable ? "button" : undefined} onClick={clickable ? () => onSelectStakeholder(s.id) : undefined} className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition ${clickable ? "hover:bg-slate-50" : ""} ${active ? "bg-[var(--color-brand)]/8" : ""}`}><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full" style={{ background: `${color}35`, color }}><Icon size={14}/></span><span className={`min-w-0 flex-1 truncate font-body text-[11px] text-[var(--color-ink)] ${active ? "font-extrabold" : "font-semibold"}`}>{s.label}</span>{active && <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }}/>}</RoleButton></li>;
        })}
      </ul>
    </aside>
  );
}
