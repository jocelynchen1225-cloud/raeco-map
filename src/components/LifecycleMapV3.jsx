import { createPortal } from "react-dom";
import { useEffect, useLayoutEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { filterPhasesForStakeholder, sortedPhases, getTaskVisual, getStakeholder, getIndustryColor } from "../lib/taskVisuals";

function countUseCases(phase) { return phase.tasks.reduce((total, task) => total + (task.scenarios?.length ?? 0), 0); }
function TaskTicker({ tasks, light, onSelectTask }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (tasks.length < 2) return undefined;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % tasks.length), 2600);
    return () => window.clearInterval(timer);
  }, [tasks]);
  const task = tasks[index % tasks.length];
  return <div className={`mt-3 h-6 max-w-full overflow-hidden font-body text-xs font-semibold ${light ? "text-blue-700" : "text-blue-100"}`}>
    <AnimatePresence mode="wait"><motion.button key={task?.id ?? "empty"} type="button" disabled={!task} onClick={(event) => {event.stopPropagation(); if(task) onSelectTask?.(task);}} aria-label={task ? `Open task: ${task.label}` : undefined} initial={{ opacity: 0, y: 7 }} animate={{ opacity: .88, y: 0 }} exit={{ opacity: 0, y: -7 }} transition={{ duration: .3 }} className="block max-w-full truncate underline-offset-4 hover:underline focus-visible:underline">{task?.label ?? "No tasks"}</motion.button></AnimatePresence>
  </div>;
}

export default function LifecycleMapV3({ selectedStakeholderId, expandedPhaseId, onExplorePhase, onSelectTask }) {
  const filtered = filterPhasesForStakeholder(sortedPhases, selectedStakeholderId, { keepEmpty: true });
  const phases = selectedStakeholderId && selectedStakeholderId !== "all" ? filtered.filter((phase) => phase.tasks.length) : filtered;
  const active = phases.find(p => p.id === expandedPhaseId);
  return <section className="min-w-0 w-full flex-1 pb-20">
    <header className="mb-4 max-w-3xl"><p className="font-body text-[10px] font-extrabold uppercase tracking-[.22em] text-[var(--color-brand)]">V3 · Project lifecycle</p><h1 className="mt-2 font-body text-2xl font-bold tracking-tight text-slate-950">Explore by phase</h1><p className="mt-3 font-body text-sm leading-6 text-slate-600">Select a phase to explore its tasks.</p></header>
    <div className={active ? "grid items-start gap-5 lg:grid-cols-[minmax(15rem,21rem)_minmax(0,1fr)]" : ""}>
    <ol className="relative space-y-3 py-1 before:absolute before:bottom-8 before:left-1/2 before:top-8 before:w-1 before:-translate-x-1/2 before:rounded-full before:bg-blue-100 md:space-y-3">
      {phases.map((phase, index) => { const dark = active ? active.id === phase.id : index % 2 === 0; const cases = countUseCases(phase); return <motion.li layout="position" key={phase.id} className="relative flex justify-center">
        <article onClick={() => onExplorePhase(phase)} className={`cursor-pointer relative z-[1] w-[min(100%,38rem)] overflow-hidden rounded-2xl border shadow-sm transition ${(active ? active.id === phase.id : dark) ? "border-blue-900 bg-blue-900 text-white" : "border-blue-200 bg-blue-50 text-blue-950"}`}>
          <div className={active ? "relative flex flex-col items-start px-5 py-3" : "flex flex-col items-center px-5 py-4 text-center"}>
            <span className={`font-body text-xs font-extrabold uppercase tracking-[.24em] ${dark ? "text-blue-200" : "text-blue-600"}`}>Phase {phase.order}</span>
            <span className="mt-1 max-w-2xl font-body text-xl font-bold leading-tight">{phase.label}</span>
            <span className={`mt-1 font-body text-sm font-semibold ${dark ? "text-blue-100" : "text-blue-700"}`}>{phase.tasks.length} tasks <span className="mx-2 opacity-60">·</span> {cases} use cases</span>
            {!active && <TaskTicker tasks={phase.tasks} light={!dark} onSelectTask={(task) => onSelectTask?.(task, phase)}/>}
            <button type="button" onClick={(event) => {event.stopPropagation(); onExplorePhase(phase);}} aria-label={`Explore phase ${phase.order}: ${phase.label}`} aria-pressed={active?.id === phase.id} className={active ? "absolute inset-0 rounded-2xl text-transparent [&>svg]:hidden" : `mt-2 inline-flex items-center gap-3 rounded-full px-4 py-1.5 font-body text-sm font-extrabold transition hover:scale-[1.03] ${dark ? "bg-white/15 text-white hover:bg-white/25" : "bg-white/80 text-blue-800 hover:bg-white"}`}>Explore the phase <ChevronDown size={17}/></button>
          </div>
        </article>
      </motion.li>; })}
    </ol>
    {active && <motion.aside key={active.id} initial={{opacity:0,x:18}} animate={{opacity:1,x:0}} className="sticky top-24 max-h-[78vh] overflow-auto rounded-3xl border border-blue-100 bg-white p-5 shadow-sm max-lg:fixed max-lg:inset-x-3 max-lg:bottom-3 max-lg:top-auto max-lg:z-30">
      <button aria-label="Close phase details" onClick={() => onExplorePhase(null)} className="float-right rounded-full px-3 py-1 text-xl">×</button>
      <h2 className="text-xl font-bold">Tasks in Phase {active.order}</h2>
      <p className="mb-2 text-sm font-medium text-slate-600">{active.label} · {active.tasks.length} tasks · {countUseCases(active)} use cases</p>
      <p className="mb-2 text-xs text-slate-600">Tile size and bars show use case count.</p>
      <div className="phase-treemap"><TaskTiles tasks={active.tasks.filter(t => t.scenarios?.length).sort((a,b) => b.scenarios.length-a.scenarios.length)} onPick={t => onSelectTask(t,active)}/></div>
      {active.tasks.filter(t => !t.scenarios?.length).map(t => <p key={t.id} className="mt-2 text-sm">{t.label} · 0 use cases</p>)}
      <div className="mt-3 flex flex-wrap gap-3 text-xs">Lead discipline: {[...new Map(active.tasks.map(t => {const v=getTaskVisual(t); return [v.industryId,v.color]}))].map(([name,color]) => <span key={name}><b style={{color}}>●</b> {name.replaceAll("-"," ")}</span>)}</div>
    </motion.aside>}</div>
    {!phases.length && <p className="rounded-2xl border border-dashed border-blue-200 p-8 text-center font-body text-sm text-slate-500">No phases are linked to this role yet.</p>}
  </section>;
}

// Split the weighted tasks near half, cutting along the longer dimension.
function TaskTiles({tasks,onPick,width=1.6,height=1}) {
  if (!tasks.length) return null;
  const first=tasks[0];
  if (tasks.length===1) {
    return <TaskTile task={first} onPick={onPick} />;
  }
  const total=tasks.reduce((sum,t)=>sum+t.scenarios.length,0);
  let split=1, weight=first.scenarios.length;
  while(split<tasks.length-1 && Math.abs(total/2-weight-tasks[split].scenarios.length)<Math.abs(total/2-weight)) {
    weight+=tasks[split++].scenarios.length;
  }
  const across=width>=height;
  return <div className="phase-split" style={{flexDirection:across?"row":"column"}}>{[tasks.slice(0,split),tasks.slice(split)].map((group,i)=>{
    const ratio=(i?total-weight:weight)/total;
    return <div key={group[0].id} style={{flex:ratio,minWidth:0,minHeight:0}}><TaskTiles tasks={group} onPick={onPick} width={across?width*ratio:width} height={across?height:height*ratio}/></div>;
  })}</div>;
}

function TaskTile({task, onPick}) {
  const [open, setOpen] = useState(false);
  const anchor = useRef(null);
  const tooltip = useRef(null);
  const id = useId();
  const count = task.scenarios.length;
  const roles = task.stakeholders.map(getStakeholder).filter(Boolean);
  const litBars = count >= 8 ? 4 : count >= 5 ? 3 : count >= 3 ? 2 : 1;

  useLayoutEffect(() => {
    if (!open) return;
    function position() {
      const rect = anchor.current.getBoundingClientRect();
      const box = tooltip.current;
      const left = Math.min(rect.left + 16, window.innerWidth - box.offsetWidth - 8);
      const below = rect.bottom + 6;
      box.style.left = Math.max(8, left) + "px";
      box.style.top = Math.max(8, below + box.offsetHeight <= innerHeight ? below : rect.top - box.offsetHeight - 6) + "px";
    }
    position();
    window.addEventListener("scroll", position, true);
    window.addEventListener("resize", position);
    return () => {
      window.removeEventListener("scroll", position, true);
      window.removeEventListener("resize", position);
    };
  }, [open,task]);

  return <>
    <button ref={anchor} className="phase-tile" style={{"--tile-color":getTaskVisual(task).color}}
      onPointerEnter={e => e.pointerType !== "touch" && setOpen(true)} onPointerLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={e => e.key === "Escape" && setOpen(false)}
      aria-describedby={open ? id : undefined} onClick={() => onPick(task)}>
      <strong>{task.label}</strong>
      <small aria-label={count + " use cases"}><span aria-hidden="true" className="phase-bars">{[1,2,3,4].map(i =>
        <i key={i} style={{height:3+i*3,background:i<=litBars?"#23399b":"#dee3ef"}} />)}</span>{count}</small>
    </button>
    {open && createPortal(<div ref={tooltip} id={id} role="tooltip" className="phase-tip">
      <strong>{task.label}</strong><p>{count} use {count === 1 ? "case" : "cases"}</p>
      <div className="my-2 flex flex-wrap gap-x-3">{roles.map(role => <span key={role.id}><b style={{color:getIndustryColor(role.industry)}}>●</b> {role.label}</span>)}</div>
      <ul className="list-disc border-t border-slate-200 pt-2 pl-4">{task.scenarios.slice(0,3).map(item => <li key={item.id}>{item.label}</li>)}</ul>
      {count>3 && <p>+ {count-3} more</p>}
    </div>,document.body)}
  </>;
}
