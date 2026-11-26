import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronUp, CircleDot } from "lucide-react";
import { filterPhasesForStakeholder, getIndustryColor, getStakeholder, sortedPhases } from "../lib/taskVisuals";

function countUseCases(phase) {
  return phase.tasks.reduce((total, task) => total + (task.scenarios?.length ?? 0), 0);
}

export default function LifecycleMapV2({ selectedStakeholderId, expandedPhaseId, onExpandedPhaseChange, onSelectTask }) {
  const filtered = filterPhasesForStakeholder(sortedPhases, selectedStakeholderId, { keepEmpty: true });
  const phases = selectedStakeholderId && selectedStakeholderId !== "all"
    ? filtered.filter((phase) => phase.tasks.length > 0)
    : filtered;

  return (
    <section className="mx-auto w-full max-w-5xl px-5 pb-24 pt-8 lg:mr-[250px] lg:px-8">
      <div className="mb-8 rounded-[26px] border border-white/90 bg-white/75 p-6 shadow-[0_18px_54px_rgba(48,58,86,.09)] backdrop-blur-xl md:p-8">
        <p className="font-body text-[10px] font-extrabold uppercase tracking-[.2em] text-[var(--color-brand)]">V2 · Lifecycle view</p>
        <h1 className="mt-2 font-body text-2xl font-extrabold text-slate-950 md:text-3xl">Project phases at a glance</h1>
        <p className="mt-2 max-w-2xl font-body text-sm leading-6 text-slate-600">Each phase shows how many related tasks are in this view. Open a phase to explore its tasks and use cases. Role colors are labeled on the task cards; connections use one neutral color.</p>
      </div>

      <div className="relative">
        <div aria-hidden="true" className="absolute bottom-8 left-[27px] top-8 w-px bg-slate-200 md:left-[35px]" />
        <ol className="space-y-4">
          {phases.map((phase) => {
            const expanded = expandedPhaseId === phase.id;
            const useCaseCount = countUseCases(phase);
            return (
              <li key={phase.id} className="relative pl-14 md:pl-[72px]">
                <span className="absolute left-[15px] top-7 z-[1] grid h-6 w-6 place-items-center rounded-full border-4 border-[var(--color-paper)] bg-[var(--color-brand)] text-[8px] font-extrabold text-white md:left-[23px]">
                  {phase.order}
                </span>
                <article className={`overflow-hidden rounded-[24px] border bg-white/85 shadow-[0_12px_36px_rgba(48,58,86,.08)] backdrop-blur-xl transition ${expanded ? "border-[var(--color-brand)]/25" : "border-white/90 hover:border-slate-200"}`}>
                  <button type="button" aria-expanded={expanded} onClick={() => onExpandedPhaseChange(expanded ? null : phase.id)} className="flex w-full items-center gap-4 p-5 text-left md:p-6">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-blue-50 font-body text-lg font-extrabold text-[var(--color-brand)]">{phase.order}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-body text-base font-extrabold leading-snug text-slate-950 md:text-lg">{phase.label}</span>
                      <span className="mt-1 block font-body text-xs font-semibold text-slate-500">{phase.tasks.length} {phase.tasks.length === 1 ? "task" : "tasks"} · {useCaseCount} {useCaseCount === 1 ? "use case" : "use cases"}</span>
                    </span>
                    <span className="hidden rounded-full bg-slate-50 px-3 py-1.5 font-body text-[10px] font-bold text-slate-500 sm:inline-flex">{expanded ? "Hide tasks" : "Explore tasks"}</span>
                    {expanded ? <ChevronUp size={18} className="shrink-0 text-[var(--color-brand)]"/> : <ChevronDown size={18} className="shrink-0 text-slate-400"/>}
                  </button>

                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.24 }} className="overflow-hidden">
                        <div className="border-t border-slate-100 px-5 pb-5 pt-4 md:px-6 md:pb-6">
                          <div className="grid gap-3 md:grid-cols-2">
                            {phase.tasks.map((task) => (
                              <button key={task.id} type="button" onClick={() => onSelectTask?.(task, phase)} className="group relative flex min-h-[94px] items-start gap-3 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-[var(--color-brand)]/30 hover:shadow-[0_10px_28px_rgba(25,52,160,.09)]">
                                <span aria-hidden="true" className="absolute bottom-4 left-0 top-4 w-1 rounded-r-full bg-slate-200" />
                                <span className="min-w-0 flex-1 pl-2">
                                  <span className="block font-body text-sm font-extrabold leading-5 text-slate-900">{task.label}</span>
                                  <span className="mt-1 block font-body text-[10px] font-semibold text-slate-500">{task.scenarios?.length ?? 0} use cases</span>
                                  <span className="mt-2 flex flex-wrap gap-1.5">
                                    {(task.stakeholders ?? []).slice(0, 3).map((id) => {
                                      const role = getStakeholder(id);
                                      if (!role) return null;
                                      const color = getIndustryColor(role.industry);
                                      return <span key={id} className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2 py-1 font-body text-[9px] font-bold text-slate-600"><CircleDot size={9} style={{ color }}/>{role.label}</span>;
                                    })}
                                    {(task.stakeholders?.length ?? 0) > 3 && <span className="rounded-full bg-slate-50 px-2 py-1 font-body text-[9px] font-bold text-slate-500">+{task.stakeholders.length - 3} roles</span>}
                                  </span>
                                </span>
                                <span aria-hidden="true" className="mt-1 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[var(--color-brand)]">→</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
      {!phases.length && <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-8 text-center font-body text-sm font-semibold text-slate-500">No phases are linked to this role yet.</div>}
    </section>
  );
}
