import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { filterPhasesForStakeholder, sortedPhases } from "../lib/taskVisuals";

function countUseCases(phase) { return phase.tasks.reduce((total, task) => total + (task.scenarios?.length ?? 0), 0); }
function TaskTicker({ tasks, light, onSelectTask }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (tasks.length < 2) return undefined;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % tasks.length), 2600);
    return () => window.clearInterval(timer);
  }, [tasks]);
  const task = tasks[index];
  return <div className={`mt-3 h-6 max-w-full overflow-hidden font-body text-xs font-semibold ${light ? "text-blue-700" : "text-blue-100"}`}>
    <AnimatePresence mode="wait"><motion.button key={task?.id ?? "empty"} type="button" disabled={!task} onClick={() => task && onSelectTask?.(task)} aria-label={task ? `Open task: ${task.label}` : undefined} initial={{ opacity: 0, y: 7 }} animate={{ opacity: .88, y: 0 }} exit={{ opacity: 0, y: -7 }} transition={{ duration: .3 }} className="block max-w-full truncate underline-offset-4 hover:underline focus-visible:underline">{task?.label ?? "No tasks"}</motion.button></AnimatePresence>
  </div>;
}

export default function LifecycleMapV3({ selectedStakeholderId, onExplorePhase, onSelectTask }) {
  const filtered = filterPhasesForStakeholder(sortedPhases, selectedStakeholderId, { keepEmpty: true });
  const phases = selectedStakeholderId && selectedStakeholderId !== "all" ? filtered.filter((phase) => phase.tasks.length) : filtered;
  return <section className="mx-auto w-full max-w-5xl px-5 pb-24 pt-8 lg:mr-[250px] lg:px-8">
    <header className="mb-10 max-w-3xl"><p className="font-body text-[10px] font-extrabold uppercase tracking-[.22em] text-[var(--color-brand)]">V3 · Project lifecycle</p><h1 className="mt-2 font-body text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">Explore by phase</h1><p className="mt-3 font-body text-sm leading-6 text-slate-600">Each phase shows its related tasks and use cases. Select a phase to explore the work within it.</p></header>
    <ol className="relative space-y-7 py-3 before:absolute before:bottom-8 before:left-1/2 before:top-8 before:w-1 before:-translate-x-1/2 before:rounded-full before:bg-blue-100 md:space-y-10">
      {phases.map((phase, index) => { const dark = index % 2 === 0; const cases = countUseCases(phase); return <li key={phase.id} className="relative flex justify-center">
        <article className={`relative z-[1] w-[min(100%,38rem)] overflow-hidden rounded-[2.5rem] border shadow-[0_18px_48px_rgba(30,64,175,.14)] transition ${dark ? "border-blue-900 bg-blue-900 text-white" : "border-blue-200 bg-blue-50 text-blue-950"}`}>
          <div className="flex min-h-[260px] flex-col items-center justify-center px-8 py-8 text-center md:min-h-[300px]">
            <span className={`font-body text-xs font-extrabold uppercase tracking-[.24em] ${dark ? "text-blue-200" : "text-blue-600"}`}>Phase {phase.order}</span>
            <span className="mt-3 max-w-2xl font-body text-3xl font-extrabold leading-tight md:text-5xl">{phase.label}</span>
            <span className={`mt-4 font-body text-lg font-bold ${dark ? "text-blue-100" : "text-blue-700"}`}>{phase.tasks.length} tasks <span className="mx-2 opacity-60">·</span> {cases} use cases</span>
            <TaskTicker tasks={phase.tasks} light={!dark} onSelectTask={(task) => onSelectTask?.(task, phase)}/>
            <button type="button" onClick={() => onExplorePhase?.(phase)} className={`mt-5 inline-flex items-center gap-3 rounded-full px-6 py-3 font-body text-sm font-extrabold transition hover:scale-[1.03] ${dark ? "bg-white/15 text-white hover:bg-white/25" : "bg-white/80 text-blue-800 hover:bg-white"}`}>Explore the phase <ChevronDown size={17}/></button>
          </div>
        </article>
      </li>; })}
    </ol>
    {!phases.length && <p className="rounded-2xl border border-dashed border-blue-200 p-8 text-center font-body text-sm text-slate-500">No phases are linked to this role yet.</p>}
  </section>;
}
