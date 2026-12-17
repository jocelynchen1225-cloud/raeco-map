import { motion } from "framer-motion";
import LandingIndustryStrip from "./LandingIndustryStrip";
import LandingExtras from "./LandingExtras";

function ReportPathCard({ fast = false, title, description, steps, onClick }) {
  const accent = fast ? "text-orange-700" : "text-[var(--color-brand)]";
  const tint = fast ? "bg-orange-50" : "bg-[var(--color-brand)]/6";
  return (
    <button type="button" onClick={onClick}
      className="flex min-w-0 cursor-pointer flex-col rounded-[28px] border border-slate-100 bg-white/85 p-5 text-left shadow-[0_12px_36px_rgba(25,52,100,.09)] backdrop-blur-md transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-[var(--color-brand)] sm:p-7 xl:px-9 xl:py-10">
      <span className={`text-[10px] font-bold uppercase tracking-[.16em] ${accent}`}>{fast ? "Fast" : "Most customised"}</span>
      <span className="mt-4 font-serif text-[25px] font-bold leading-tight text-[var(--color-ink)]">{title}</span>
      <span className="mt-3 mb-6 text-[15px] leading-6 text-slate-600">{description}</span>
      <span className="mt-auto flex flex-wrap items-center gap-x-1.5 gap-y-2">
        {steps.map((step, index) => (
          <span key={step} className="inline-flex items-center gap-1.5">
            {index > 0 && <span aria-hidden="true" className="text-xs text-slate-400">→</span>}
            <span className={`whitespace-nowrap rounded-xl px-3 py-3 text-[10px] font-bold uppercase tracking-wide ${index === steps.length - 1 ? "bg-[var(--color-brand)] text-white" : tint + " " + accent}`}>{step}</span>
          </span>
        ))}
      </span>
      <span className={`mt-5 inline-flex self-start items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white ${fast ? "bg-orange-700" : "bg-[var(--color-brand)]"}`}>
        {fast ? "Get recommendations" : "Start exploring"} <span aria-hidden="true">→</span>
      </span>
    </button>
  );
}

export default function HeroState({ onSelectRoleAndTask, onQuickQuestions }) {
  return (
    <section className="relative px-8 md:px-16">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="mx-auto flex max-w-[64rem] flex-col items-center pt-8 text-center md:pt-[clamp(3rem,6vw,5.5rem)]"
      >
        <LandingIndustryStrip />

        <h1 className="mt-8 font-serif text-[clamp(2.25rem,4.65vw,4rem)] font-bold leading-[1.12] tracking-[-.025em] text-[var(--color-brand)]">
          Build an AI implementation report for <span className="whitespace-nowrap">your team</span>
        </h1>

        <p className="mt-6 max-w-[41rem] font-body text-base leading-relaxed text-slate-600 md:text-[17px]">
          Explore AI opportunities across the REACO project lifecycle and turn the roles, tasks, and use cases that matter into a practical team report.
        </p>

        <div className="mx-auto mt-8 mb-12 grid w-full gap-6 text-left md:mt-14 md:mb-20 md:grid-cols-2">
          <ReportPathCard title="Build my own report"
            description="For teams who want to explore in depth. Choose a role, browse phases, tasks, and use cases, then add only the opportunities that fit your team to a tailored report."
            steps={["Phase", "Task", "Use case", "Report"]} onClick={onSelectRoleAndTask} />
          <ReportPathCard fast title="Get a recommended report"
            description="For a faster starting point. Answer five short questions to get a ready-to-review report matched to your role, project priorities, and challenges."
            steps={["5 questions", "Matched picks", "PDF report"]} onClick={onQuickQuestions} />
        </div>

      </motion.div>

      <LandingExtras />
    </section>
  );
}
