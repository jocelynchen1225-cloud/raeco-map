import { motion } from "framer-motion";
import LandingIndustryStrip from "./LandingIndustryStrip";
import LandingExtras from "./LandingExtras";

function ReportPathPreview() {
  return (
    <div className="mt-6 flex h-32 items-center justify-center rounded-2xl bg-slate-50/80 px-4" aria-label="Build a report by choosing phases, tasks, and use cases">
      <div className="flex flex-wrap items-center justify-center gap-2 font-body text-[10px] font-extrabold uppercase tracking-wide text-[var(--color-brand)] sm:gap-3">
        {["Phase", "Task", "Use case", "Report"].map((step, index) => <span key={step} className="flex items-center gap-2 sm:gap-3"><span className="rounded-full border border-[var(--color-brand)]/15 bg-white px-3 py-2 shadow-sm">{step}</span>{index < 3 && <span className="text-slate-400" aria-hidden="true">→</span>}</span>)}
      </div>
    </div>
  );
}

export default function HeroState({ onSelectRoleAndTask, onQuickQuestions }) {
  return (
    <section className="relative px-8 md:px-16">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="mx-auto flex max-w-4xl flex-col items-center gap-6 pt-4 text-center md:pt-6"
      >
        <LandingIndustryStrip />

        <h1 className="font-body text-[34px] font-extrabold leading-[1.15] text-[var(--color-brand)] md:text-[46px]">
          Build an AI implementation report for your team
        </h1>

        <p className="max-w-2xl font-body text-base leading-relaxed text-[var(--color-ink)] md:text-lg">
          Explore AI opportunities across the REACO project lifecycle and turn the roles, tasks, and use cases that matter into a practical team report.
        </p>

        <div className="mt-3 grid w-full max-w-5xl gap-5 text-left md:grid-cols-2">
          <article className="rounded-[28px] border border-[var(--color-brand)]/20 bg-white/90 p-6 shadow-[0_22px_58px_rgba(25,52,160,.12)] md:p-7">
            <span className="rounded-full bg-[var(--color-brand)]/8 px-3 py-1.5 font-body text-[10px] font-extrabold uppercase tracking-[.15em] text-[var(--color-brand)]">Most customised</span>
            <h2 className="mt-4 font-body text-2xl font-extrabold text-[var(--color-ink)]">Build my own report</h2>
            <p className="mt-2 font-body text-sm leading-6 text-slate-600">For teams who want to explore in depth. Choose a role, browse phases, tasks, and use cases, then add only the opportunities that fit your team to a tailored report.</p>
            <ReportPathPreview />
            <button type="button" onClick={onSelectRoleAndTask} className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--color-brand)] px-5 py-3 font-body text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5">Step into the map <span aria-hidden="true">→</span></button>
          </article>
          <article className="rounded-[28px] border border-white bg-white/75 p-6 shadow-[0_18px_48px_rgba(48,58,86,.1)] md:p-7">
            <span className="rounded-full bg-slate-100 px-3 py-1.5 font-body text-[10px] font-extrabold uppercase tracking-[.15em] text-slate-600">Fast</span>
            <h2 className="mt-4 font-body text-2xl font-extrabold text-[var(--color-ink)]">Get a recommended report</h2>
            <p className="mt-2 font-body text-sm leading-6 text-slate-600">For a faster starting point. Answer five short questions to get a ready-to-review report matched to your role, project priorities, and challenges.</p>
            <div className="mt-6 flex h-32 items-center justify-center rounded-2xl bg-slate-50/80">
              <div className="flex items-center gap-3 font-body text-xs font-bold text-slate-500"><span className="grid h-10 w-10 place-items-center rounded-full bg-white text-[var(--color-brand)] shadow-sm">01</span><span className="h-px w-8 bg-slate-300"/><span className="grid h-10 w-10 place-items-center rounded-full bg-white text-[var(--color-brand)] shadow-sm">05</span><span className="h-px w-8 bg-slate-300"/><span className="grid h-10 w-10 place-items-center rounded-full bg-white text-[var(--color-brand)] shadow-sm">PDF</span></div>
            </div>
            <button type="button" onClick={onQuickQuestions} className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--color-brand)]/20 bg-white px-5 py-3 font-body text-sm font-extrabold text-[var(--color-brand)] transition hover:-translate-y-0.5">Quick questions <span aria-hidden="true">→</span></button>
          </article>
        </div>

      </motion.div>

      <LandingExtras onExploreMap={onSelectRoleAndTask} />
    </section>
  );
}
