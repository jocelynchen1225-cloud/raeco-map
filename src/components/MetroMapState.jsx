import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import MetroMap from "./MetroMap";
import MetroFocusView from "./MetroFocusView";
import StakeholderPopup from "./StakeholderPopup";
import StakeholderLegend from "./StakeholderLegend";
import stakeholders from "../data/stakeholders.json";
import BackButton from "./BackButton";
import LifecycleMapV2 from "./LifecycleMapV2";
import LifecycleMapV3 from "./LifecycleMapV3";

export default function MetroMapState({
  selectedStakeholderId,
  onSelectStakeholder,
  focusPhase,
  onFocusPhase,
  onSelectTask,
  onBack,
  onReviewReport,
  reportCount = 0,
  mapVersion = "v1",
  onMapVersionChange,
  expandedPhaseId,
  onExpandedPhaseChange,
}) {
  const locked = !selectedStakeholderId;
  const [collapsed, setCollapsed] = useState(false);
  const [rolesOpen, setRolesOpen] = useState(true);
  const selectedStakeholder = stakeholders.find((stakeholder) => stakeholder.id === selectedStakeholderId);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="relative flex min-h-[calc(100vh-100px)] flex-col"
    >
      <div className="relative">
        {!locked && !focusPhase && mapVersion !== "v3" && (
          <>
            <BackButton onClick={onBack} className="fixed left-6 top-28 z-20" />

            <div className="fixed left-1/2 top-28 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/85 bg-white/75 px-5 py-3 font-body text-sm font-extrabold text-[var(--color-ink)] shadow-[0_14px_40px_rgba(25,52,160,0.13)] backdrop-blur-xl">
              <span className="text-[var(--color-brand)]">Viewing as</span>
              <span>{selectedStakeholder?.label ?? (selectedStakeholderId === "all" ? "All roles" : "All Stakeholders")}</span>
            </div>
            <div className="fixed left-1/2 top-[224px] z-20 max-w-[min(90vw,34rem)] -translate-x-1/2 rounded-2xl border border-white/80 bg-white/75 px-4 py-2.5 text-center font-body text-[11px] leading-4 text-slate-600 shadow-[0_10px_30px_rgba(25,52,160,.08)] backdrop-blur-xl">
              {mapVersion === "v1" ? "Select a Phase, then a Task to view its Use Cases." : "Open a Phase to explore its Tasks, then select a Task to view Use Cases."}
              <span className="ml-1.5 font-extrabold text-[var(--color-brand)]">Showing: {selectedStakeholder?.label ?? (selectedStakeholderId === "all" ? "All roles" : "All roles")}</span>
              {selectedStakeholderId === "all" && <span className="ml-1">· Select a role in the sidebar to filter the map.</span>}
            </div>

            {mapVersion === "v1" && <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className="fixed left-6 top-[172px] z-20 flex items-center gap-2 rounded-full border border-white/85 bg-white/75 px-5 py-3 font-body text-sm font-semibold text-[var(--color-ink)] shadow-[0_14px_40px_rgba(25,52,160,0.13)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:text-[var(--color-brand)]"
            >
              {collapsed ? <Eye size={16} /> : <EyeOff size={16} />}
              {collapsed ? "Expand tasks" : "Collapse"}
            </button>}
            <div className="fixed left-1/2 top-[172px] z-20 flex -translate-x-1/2 items-center rounded-full border border-white/85 bg-white/75 p-1.5 font-body shadow-[0_14px_40px_rgba(25,52,160,0.13)] backdrop-blur-xl">
              {[['v1', 'V1 · Network'], ['v2', 'V2 · Lifecycle'], ['v3', 'V3 · Phases']].map(([version, label]) => (
                <button key={version} type="button" aria-pressed={mapVersion === version} onClick={() => onMapVersionChange?.(version)} className={`rounded-full px-4 py-2.5 text-xs font-extrabold transition ${mapVersion === version ? "bg-[var(--color-brand)] text-white shadow-sm" : "text-slate-600 hover:text-[var(--color-brand)]"}`}>
                  {label}
                </button>
              ))}
            </div>
          </>
        )}

        {/* The live, interactive metro map — blurred and non-interactive until a
            stakeholder is picked, then it unblurs in place (no page/component
            swap), so "unlocking" reads as one continuous map, not a scene change.
            IMPORTANT: unlocked state must be `filter: none`, not `blur(0px)` —
            any non-none filter value (even a 0px blur) still creates a CSS
            filter containing block, which breaks how descendant
            `backdrop-filter` elements (the glass phase/task nodes) sample the
            page behind them. */}
        {mapVersion === "v1" ? <div
          className={locked ? "pointer-events-none select-none" : ""}
          style={{ filter: locked ? "blur(16px)" : "none", transition: "filter 0.7s ease" }}
        >
          <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-10 lg:mr-[250px]">
            <MetroMap
              onSelectPhase={onFocusPhase}
              onSelectTask={onSelectTask}
              selectedStakeholderId={selectedStakeholderId}
              collapsed={collapsed}
            />
          </div>
        </div> : mapVersion === "v2" ? <LifecycleMapV2 selectedStakeholderId={selectedStakeholderId} expandedPhaseId={expandedPhaseId} onExpandedPhaseChange={onExpandedPhaseChange} onSelectTask={onSelectTask} /> : <div className="px-4 pt-6 md:px-8">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <BackButton onClick={onBack} />
            {["v1", "v2", "v3"].map((v,i) => <button key={v} aria-pressed={v===mapVersion} className="rounded-full border px-4 py-2 text-sm font-bold aria-pressed:bg-blue-900 aria-pressed:text-white" onClick={() => onMapVersionChange(v)}>{["V1 · Network","V2 · Lifecycle","V3 · Phases"][i]}</button>)}
            <button className="ml-auto rounded-full border px-4 py-2 font-bold" aria-expanded={rolesOpen} onClick={() => setRolesOpen(!rolesOpen)}>Viewing as {selectedStakeholder?.label ?? "All roles"} ▾</button>
            <button className="rounded-full bg-blue-900 px-4 py-2 font-bold text-white" onClick={onReviewReport}>Review report · {reportCount}</button>
          </div>
          <div className="relative flex flex-col-reverse items-start gap-4 lg:flex-row">
            <LifecycleMapV3 selectedStakeholderId={selectedStakeholderId} expandedPhaseId={expandedPhaseId} onExplorePhase={(phase) => {onExpandedPhaseChange(phase?.id ?? null); setRolesOpen(!phase);}} onSelectTask={onSelectTask}/>
            {rolesOpen && <StakeholderLegend className={expandedPhaseId ? "absolute right-0 top-0 z-40 bg-white shadow-xl" : "sticky top-24 z-10 max-w-full shrink-0 max-lg:static"} selectedStakeholderId={selectedStakeholderId} onSelectStakeholder={onSelectStakeholder}/>}
          </div>
        </div>}

        {mapVersion !== "v3" && <>
        <StakeholderLegend
          className="fixed right-6 top-[176px] z-30 hidden lg:block"
          style={{ filter: locked ? "blur(16px)" : "none", transition: "filter 0.7s ease" }}
          selectedStakeholderId={selectedStakeholderId}
          onSelectStakeholder={locked ? undefined : onSelectStakeholder}
        />

        <StakeholderLegend
          className="fixed bottom-3 left-3 right-3 z-30 max-h-32 overflow-hidden lg:hidden"
          selectedStakeholderId={selectedStakeholderId}
          onSelectStakeholder={locked ? undefined : onSelectStakeholder}
        />

        </>}
        <AnimatePresence>
          {locked && (
            <motion.div
              className="absolute inset-0 z-20 bg-white/35"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <StakeholderPopup onSelectStakeholder={onSelectStakeholder} onBack={onBack} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {!locked && mapVersion !== "v1" && focusPhase && (
        <MetroFocusView
          phase={focusPhase}
          selectedStakeholderId={selectedStakeholderId}
          onChangeIndex={onFocusPhase}
          onClose={() => onFocusPhase(null)}
          onSelectTask={onSelectTask}
          onHome={onBack}
          onSelectStakeholder={onSelectStakeholder}
        />
      )}
      {!locked && mapVersion !== "v3" && <div className="fixed right-6 top-28 z-[95] flex items-center gap-3 rounded-full border border-white/85 bg-white/85 p-2 pl-4 font-body text-xs font-extrabold text-[var(--color-brand)] shadow-[0_12px_34px_rgba(25,52,160,.15)] backdrop-blur-xl">
        <span>{reportCount} in report</span>
        <button type="button" onClick={onReviewReport} className="rounded-full bg-[var(--color-brand)] px-4 py-2.5 text-white transition hover:bg-slate-950">Review report</button>
      </div>}
    </motion.section>
  );
}
