import { useRef } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { sampleReport } from "../data/sampleReport";
import "./ReportPreview.css";

function ReportDocument({ report }) {
  return <article className="sample-document">
    <header>
      <div className="sample-imprint"><span>{report.publisher}</span><span>Sample report</span></div>
      <h3>{report.title}</h3>
      <dl><div><dt>Role</dt><dd>{report.role}</dd></div><div><dt>Project phase</dt><dd>{report.phase}</dd></div></dl>
    </header>
    {report.sections.map(({ title, text, bullets, tags }, index) => <section key={title}>
      <h4><small>{String(index + 1).padStart(2,"0")} — </small>{title}</h4>
      {text && <p>{text}</p>}
      {bullets && <ul>{bullets.map(item => <li key={item}>{item}</li>)}</ul>}
      {tags && <div className="sample-tags">{tags.map(tag => <span key={tag}>{tag}</span>)}</div>}
    </section>)}
  </article>;
}

export default function ReportPreview({ report = sampleReport }) {
  const dialog = useRef(null);
  const open = () => dialog.current.showModal();
  return <section className="report-preview">
    <div className="report-pitch">
      <p className="text-[11px] font-bold tracking-[.18em]">INSIDE YOUR REPORT</p>
      <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight lg:text-4xl">See what your AI implementation report looks like.</h2>
      <ul className="my-6 space-y-3 text-sm leading-6">{["Opportunities tailored to your role","AI use cases linked to business challenges","Relevant solutions for your project workflow"].map(item => <li className="flex gap-2" key={item}><Check aria-hidden="true" size={17} className="mt-1 shrink-0"/>{item}</li>)}</ul>
      <button type="button" onClick={open} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-[var(--color-brand)] shadow-lg transition hover:-translate-y-0.5">Preview a sample report <ArrowRight size={16}/></button>
    </div>
    <div className="sample-stack">
      <div className="paper-back first" aria-hidden="true">{report.publisher}</div>
      <div className="paper-back second" aria-hidden="true">{report.title}</div>
      <div className="sample-front" aria-hidden="true"><ReportDocument report={report}/></div>
      <button className="sample-hit" type="button" aria-label="Open full sample report" onClick={open}/>
    </div>
    <dialog ref={dialog} className="sample-modal" aria-label="Sample AI Implementation Report">
      <div className="sample-controls"><span>Report preview</span><button autoFocus type="button" aria-label="Close report preview" onClick={() => dialog.current.close()}><X size={20}/></button></div>
      <div className="sample-scroll"><ReportDocument report={report}/></div>
    </dialog>
  </section>;
}
