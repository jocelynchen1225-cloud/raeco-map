import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Download, X } from "lucide-react";
import stakeholders from "../data/stakeholders.json";
import { sortedPhases } from "../lib/taskVisuals";
import toolDirectory from "../data/toolDirectory.json";
import { exportSavedReport } from "./TaskDetailOverlay";

const questions = [
  { key: "role", title: "Which role best describes your work?", hint: "This helps us focus on tasks and use cases relevant to your responsibilities.", options: stakeholders.map(({ id, label }) => ({ value: id, label })) },
  { key: "phases", title: "Which project phase would you like to improve?", hint: "Choose up to two phases.", multiple: true, max: 2, options: sortedPhases.map((phase) => ({ value: phase.id, label: `Phase ${phase.order} · ${phase.label}` })) },
  { key: "painPoints", title: "Where does the work get stuck?", hint: "Choose up to two challenges that best describe your workflow.", multiple: true, max: 2, options: ["Manual & Repetitive Work", "Data Fragmentation", "Design Error & Coordination Gaps", "Cost & Schedule Uncertainty", "Compliance & Regulatory Burden", "Decision Support Deficit", "Safety & Risk Management"].map((label) => ({ value: label, label })) },
  { key: "dataTypes", title: "What information does this work involve?", hint: "Choose all that apply.", multiple: true, max: 3, options: ["BIM models & drawings", "Contracts, specifications & regulations", "Site photos & video", "Schedules, quantities & cost data", "Building & asset performance data"].map((label) => ({ value: label, label })) },
  { key: "outcome", title: "What outcome matters most to your team?", hint: "Pick the result you would value most.", options: ["Reduce time and rework", "Improve cost and schedule confidence", "Improve quality and coordination", "Strengthen safety and compliance", "Improve energy and sustainability", "Make faster, evidence-based decisions"].map((label) => ({ value: label, label })) },
];

const DATA_TERMS = {
  "BIM models & drawings": ["bim", "drawing", "model", "cad", "geometry", "design", "render"],
  "Contracts, specifications & regulations": ["document", "contract", "specification", "regulation", "permit", "compliance", "tender"],
  "Site photos & video": ["photo", "video", "image", "visual", "progress", "inspection", "computer vision", "reality capture"],
  "Schedules, quantities & cost data": ["schedule", "cost", "quantity", "boq", "estimate", "budget", "procurement", "financial"],
  "Building & asset performance data": ["energy", "building performance", "sensor", "iot", "facility", "maintenance", "asset", "occupancy"],
};

const OUTCOME_PAIN_POINTS = {
  "Reduce time and rework": ["Manual & Repetitive Work", "Productivity Tracking Gaps", "Workforce & Skills Gap"],
  "Improve cost and schedule confidence": ["Cost & Schedule Uncertainty", "ROI and Cost Uncertainty", "Decision Support Deficit"],
  "Improve quality and coordination": ["Design Error & Coordination Gaps", "Internal Alignment Needed", "Productivity Tracking Gaps"],
  "Strengthen safety and compliance": ["Safety & Risk Management", "Compliance & Regulatory Burden"],
  "Improve energy and sustainability": ["Decision Support Deficit", "ROI and Cost Uncertainty", "Data Fragmentation"],
  "Make faster, evidence-based decisions": ["Decision Support Deficit", "Data Fragmentation", "Knowledge Fragmentation"],
};

export default function QuickReportFlow({ onClose, onBuildMyOwnReport }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [reportReady, setReportReady] = useState(false);
  const [contact, setContact] = useState({ firstName: "", surname: "", email: "", company: "", position: "" });
  const [downloaded, setDownloaded] = useState(false);
  const question = questions[step];
  const records = useMemo(() => {
    const rows = sortedPhases.flatMap((phase) => phase.tasks.flatMap((task) => (task.scenarios ?? []).map((scenario) => ({ phase, task, scenario }))));
    const selectedPhases = answers.phases ?? [];
    const inSelectedPhases = selectedPhases.length ? rows.filter(({ phase }) => selectedPhases.includes(phase.id)) : rows;
    const phasePool = inSelectedPhases.length ? inSelectedPhases : rows;
    const rolePool = answers.role ? phasePool.filter(({ task, scenario }) => scenario.stakeholders?.includes(answers.role) || task.stakeholders?.includes(answers.role)) : phasePool;
    const candidates = rolePool.length ? rolePool : phasePool;
    const dataTools = toolDirectory.tools ?? [];
    return candidates.map((record) => {
      const painPoints = record.scenario.painPoints ?? (record.scenario.painPoint ? [record.scenario.painPoint] : []);
      const toolNames = record.scenario.aiTools ?? record.scenario.solutions ?? [];
      const tools = toolNames.flatMap((name) => dataTools.filter((tool) => tool.id === name || tool.name.toLowerCase() === String(name).toLowerCase()));
      const searchable = [record.phase.label, record.task.label, record.scenario.label, record.scenario.name, record.scenario.description, record.scenario.aiValue, ...painPoints, ...tools.flatMap((tool) => [tool.headline, ...(tool.tasks ?? []), ...(tool.aiTechniques ?? []), ...(tool.solutionTypes ?? []), ...(tool.painPoints ?? [])])].filter(Boolean).join(" ").toLowerCase();
      const dataScore = (answers.dataTypes ?? []).reduce((score, type) => score + ((DATA_TERMS[type] ?? []).some((term) => searchable.includes(term) || searchable.includes(term.replaceAll(" ", ""))) ? 3 : 0), 0);
      const painScore = (answers.painPoints ?? []).reduce((score, point) => score + (painPoints.includes(point) ? 10 : 0), 0);
      const outcomeScore = (OUTCOME_PAIN_POINTS[answers.outcome] ?? []).reduce((score, point) => score + (painPoints.includes(point) ? 4 : 0), 0);
      const roleScore = answers.role && (record.scenario.stakeholders?.includes(answers.role) || record.task.stakeholders?.includes(answers.role)) ? 20 : 0;
      const phaseScore = selectedPhases.includes(record.phase.id) ? 12 : 0;
      return { ...record, relevance: roleScore + phaseScore + painScore + dataScore + outcomeScore };
    }).sort((a, b) => b.relevance - a.relevance).slice(0, 5);
  }, [answers]);

  const choose = (value) => {
    setAnswers((current) => {
      if (!question.multiple) return { ...current, [question.key]: value };
      const previous = current[question.key] ?? [];
      const next = previous.includes(value) ? previous.filter((item) => item !== value) : previous.length < question.max ? [...previous, value] : previous;
      return { ...current, [question.key]: next };
    });
  };
  const hasAnswer = (value) => Array.isArray(value) ? value.length > 0 : Boolean(value);
  const updateContact = (event) => setContact((current) => ({ ...current, [event.target.name]: event.target.value }));
  const currentAnswer = answers[question.key] ?? (question.multiple ? [] : "");
  const selectedValues = Array.isArray(currentAnswer) ? currentAnswer : [currentAnswer];
  const answerSummary = [
    stakeholders.find(({ id }) => id === answers.role)?.label,
    (answers.phases ?? []).map((id) => sortedPhases.find((phase) => phase.id === id)?.label).filter(Boolean).join(", "),
    (answers.painPoints ?? []).join(", "),
    (answers.dataTypes ?? []).join(", "),
    answers.outcome,
  ].filter(Boolean);
  const roleLabel = stakeholders.find(({ id }) => id === answers.role)?.label;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/35 p-4 backdrop-blur-md" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.section initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="relative my-auto w-full max-w-3xl rounded-[30px] border border-white/80 bg-white/95 p-6 shadow-[0_30px_100px_rgba(20,34,85,.28)] md:p-9">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-5 top-5 rounded-full bg-slate-100 p-2 text-slate-500"><X size={18}/></button>
        {!reportReady ? <>
          <p className="font-body text-xs font-extrabold uppercase tracking-[.18em] text-[var(--color-brand)]">Recommended report · {step + 1}/5</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[var(--color-brand)] transition-all" style={{ width: `${((step + 1) / questions.length) * 100}%` }}/></div>
          <AnimatePresence mode="wait"><motion.div key={question.key} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} className="min-h-[280px] pt-8">
            <h2 className="max-w-xl font-body text-2xl font-extrabold leading-tight text-slate-950 md:text-3xl">{question.title}</h2>
            <p className="mt-2 font-body text-sm leading-6 text-slate-500">{question.hint}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">{question.options.map((option) => {
              const selected = selectedValues.includes(option.value);
              const limitReached = question.multiple && selectedValues.length >= question.max && !selected;
              return <button key={option.value} type="button" aria-pressed={selected} disabled={limitReached} onClick={() => choose(option.value)} className={`rounded-2xl border px-4 py-4 text-left font-body text-sm font-bold transition hover:-translate-y-0.5 hover:border-[var(--color-brand)] hover:bg-blue-50/60 disabled:cursor-not-allowed disabled:opacity-45 ${selected ? "border-[var(--color-brand)] bg-blue-50 text-[var(--color-brand)]" : "border-slate-200 bg-white text-slate-700"}`}>{option.label}</button>;
            })}</div>
          </motion.div></AnimatePresence>
          <div className="mt-4 flex justify-between"><button type="button" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0} className="inline-flex items-center gap-2 rounded-full px-4 py-2 font-body text-sm font-bold text-slate-600 disabled:opacity-30"><ArrowLeft size={16}/>Previous</button>{step < questions.length - 1 ? <button type="button" onClick={() => setStep((current) => current + 1)} disabled={!hasAnswer(currentAnswer)} className="inline-flex items-center gap-2 rounded-full bg-[var(--color-brand)] px-5 py-2.5 font-body text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-35">Next<ArrowRight size={16}/></button> : hasAnswer(currentAnswer) && <button type="button" onClick={() => setReportReady(true)} className="inline-flex items-center gap-2 rounded-full bg-[var(--color-brand)] px-5 py-2.5 font-body text-sm font-extrabold text-white">See my report<ArrowRight size={16}/></button>}</div>
        </> : <div className="pt-3">
          <div className="flex items-start justify-between gap-3"><div><p className="font-body text-xs font-extrabold uppercase tracking-[.18em] text-[var(--color-brand)]">Your recommended report</p><h2 className="mt-2 font-body text-2xl font-extrabold text-slate-950">AI opportunities matched to your priorities</h2><p className="mt-2 font-body text-sm text-slate-500">{records.length} suggested use cases based on your answers.</p></div><button type="button" onClick={onClose} aria-label="Close" className="rounded-full bg-slate-100 p-2 text-slate-500"><X size={18}/></button></div>
          <div className="mt-4 flex flex-wrap gap-2">{answerSummary.map((answer) => <span key={answer} className="rounded-full bg-blue-50 px-3 py-1.5 font-body text-[10px] font-bold text-[var(--color-brand)]">{answer}</span>)}</div>
          <div className="mt-5 max-h-56 space-y-2 overflow-y-auto">{records.map(({ phase, task, scenario }, index) => <article key={scenario.id} className="rounded-2xl border border-slate-200 bg-white p-3"><p className="font-body text-[10px] font-extrabold uppercase tracking-wider text-[var(--color-brand)]">{index + 1}. Phase {phase.order} · {phase.label} · {task.label}</p><h3 className="mt-1 font-body text-sm font-extrabold text-slate-900">{scenario.label || scenario.name}</h3><p className="mt-1 line-clamp-2 font-body text-xs leading-5 text-slate-600">{scenario.description}</p></article>)}</div>
          <form className="mt-5 grid gap-3 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); exportSavedReport(records, { ...contact, role: roleLabel, phases: (answers.phases ?? []).map((id) => sortedPhases.find((phase) => phase.id === id)?.label).filter(Boolean).join(", "), painPoints: (answers.painPoints ?? []).join(", "), dataTypes: (answers.dataTypes ?? []).join(", "), outcome: answers.outcome }); setDownloaded(true); }}><input required name="firstName" value={contact.firstName} onChange={updateContact} placeholder="First name" className="rounded-xl border border-slate-200 px-4 py-3 font-body text-sm outline-none focus:border-[var(--color-brand)]"/><input required name="surname" value={contact.surname} onChange={updateContact} placeholder="Surname" className="rounded-xl border border-slate-200 px-4 py-3 font-body text-sm outline-none focus:border-[var(--color-brand)]"/><input required type="email" name="email" value={contact.email} onChange={updateContact} placeholder="Email" className="rounded-xl border border-slate-200 px-4 py-3 font-body text-sm outline-none focus:border-[var(--color-brand)] sm:col-span-2"/><input name="company" value={contact.company} onChange={updateContact} placeholder="Company" className="rounded-xl border border-slate-200 px-4 py-3 font-body text-sm outline-none focus:border-[var(--color-brand)]"/><input name="position" value={contact.position} onChange={updateContact} placeholder="Position" className="rounded-xl border border-slate-200 px-4 py-3 font-body text-sm outline-none focus:border-[var(--color-brand)]"/><button type="submit" className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-brand)] px-5 py-3 font-body text-sm font-extrabold text-white sm:col-span-2"><Download size={16}/>Download my report</button></form>
          <p className="mt-2 text-center font-body text-[11px] text-slate-500">Your details are used to personalize this local report preview and are not submitted to a server.</p>
        </div>}
        {downloaded && <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl bg-emerald-50 p-4 text-center"><p className="inline-flex items-center gap-2 font-body text-sm font-bold text-emerald-800"><Check size={16}/>Report opened. Use Print / Save PDF in the report to download.</p><button type="button" onClick={onBuildMyOwnReport} className="rounded-full border border-emerald-200 bg-white px-5 py-2.5 font-body text-sm font-extrabold text-[var(--color-brand)]">Build my own report →</button></div>}
      </motion.section>
    </div>
  );
}
