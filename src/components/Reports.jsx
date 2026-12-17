import { useEffect, useState } from "react";
import NavBar from "./NavBar";
import ReportReviewPanel from "./ReportReviewPanel";
import { savedScenarioRecords } from "./TaskDetailOverlay";
import { savedToolRecords } from "./tools/toolReport";
import directory from "../data/toolDirectory.json";
import { readReports } from "../lib/reportHistory";

function savedIds(key) {
  try {
    return new Set(JSON.parse(localStorage.getItem(key) || "[]"));
  } catch {
    return new Set();
  }
}

const scenarioKey = "raeco.savedScenarioIds";
const action = "rounded-full bg-[var(--color-brand)] px-5 py-3 text-sm font-semibold text-white";

export default function Reports() {
  const [ids, setIds] = useState(() => savedIds(scenarioKey));
  const [history, setHistory] = useState([]);
  const [review, setReview] = useState(false);
  const [opened, setOpened] = useState(null);
  const records = savedScenarioRecords(ids);
  const tools = savedToolRecords(savedIds("raeco.savedToolIds"), directory.tools);

  useEffect(() => {
    document.title = "Report · AAL Innovation";
    function refresh() {
      setIds(savedIds(scenarioKey));
      readReports().then(setHistory).catch(() => setHistory(null));
    }
    refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("report-saved", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("report-saved", refresh);
    };
  }, []);

  function remove(id) {
    const next = savedIds(scenarioKey);
    next.delete(id);
    localStorage.setItem(scenarioKey, JSON.stringify([...next]));
    setIds(next);
  }

  return <>
    <NavBar activeLink="Report" onHome={() => location.assign(location.pathname)}
      onNavigate={link => location.assign(link === "AI Tools" ? "?start=tools" : "?start=map")} />
    <main className="mx-auto max-w-5xl px-6 py-12 font-body text-slate-900">
      <h1 className="text-4xl font-bold text-[var(--color-brand)]">My reports</h1>
      <p className="mt-3 text-sm text-slate-600">Reports and their contact details are saved in this browser on this device.</p>
      <section className="my-9 rounded-3xl bg-blue-50 p-6 md:p-9">
        <h2 className="text-2xl font-bold">Current report</h2>
        <p className="my-3">{records.length} saved use cases</p>
        <ul className="space-y-2 text-sm text-slate-700">
          {records.map(({scenario}) => <li key={scenario.id}>{scenario.label || scenario.name}</li>)}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-5">
          {!!records.length && <button className={action} onClick={() => setReview(true)}>Review report</button>}
          <a href="?start=map" className="font-semibold text-blue-900">Explore the map →</a>
        </div>
        {!!tools.length && <div className="mt-6 border-t border-blue-200 pt-5">
          <a href="?start=tools" className="font-semibold text-blue-900">Saved AI tools ({tools.length}) →</a>
          <p className="mt-2 text-sm">{tools.map(tool => tool.name).join(" · ")}</p>
        </div>}
      </section>
      <h2 className="mb-4 text-2xl font-bold">Report history</h2>
      {!history && <p>History is unavailable in this browser.</p>}
      {history?.length === 0 && <p>Your next custom, recommended or AI tools report will appear here.</p>}
      {history?.map((report, index) => <button key={index} onClick={() => setOpened(report)}
        className="flex w-full items-center justify-between gap-4 border-b border-slate-200 py-5 text-left hover:text-blue-800">
        <span><strong>{report.title}</strong><time className="mt-1 block text-sm text-slate-500">{new Date(report.date).toLocaleString()}</time></span>
        <span>View report →</span>
      </button>)}
      {opened && <dialog ref={node => { if (node && !node.open) node.showModal(); }} onClose={() => setOpened(null)}
        className="fixed inset-0 m-auto w-[94vw] max-w-4xl rounded-2xl bg-white backdrop:bg-slate-950/50">
        <div className="flex justify-between p-4"><strong>{opened.title}</strong><button onClick={() => setOpened(null)}>Close ×</button></div>
        <iframe title={opened.title} sandbox="" srcDoc={opened.html} className="block h-[75dvh] w-full" />
      </dialog>}
      {review && <ReportReviewPanel savedScenarioIds={ids} onRemove={remove} onClose={() => setReview(false)} />}
    </main>
  </>;
}
