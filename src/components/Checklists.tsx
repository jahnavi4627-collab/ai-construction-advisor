import React, { useState } from "react";
import { 
  ClipboardCheck, 
  RotateCcw, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  LayoutList,
  Check,
  Zap,
  Info,
  Search,
  X
} from "lucide-react";

interface ChecklistsProps {
  theme: "light" | "dark";
  savedChecklists: Record<string, string[]>;
  setSavedChecklists: React.Dispatch<React.SetStateAction<Record<string, string[]>>>;
  toast: (message: string) => void;
}

export default function Checklists({ theme, savedChecklists, setSavedChecklists, toast }: ChecklistsProps) {
  // Predefined highly realistic 10-phase checklists
  const checklistsData: Record<string, string[]> = {
    "Site Preparation": [
      "Acquire necessary building permits and municipality approvals",
      "Clear all existing trees, brush, roots, and loose topsoil",
      "Perform geotechnical soil quality and structural load-bearing tests",
      "Erect secure perimeter fencing and site safety warning signs",
      "Establish dry worker health welfare shelters and utility water cords",
      "Execute initial geodetic survey and outline layout boundaries"
    ],
    "Foundation": [
      "Excavate core column and wall footing foundation sites",
      "Apply high-grade anti-termite chemical soil shield",
      "Construct secure thick wood or steel formwork casing supports",
      "Assemble main base rebar steel reinforcement mesh grids",
      "Cast PCC (Plain Cement Concrete) base level layer",
      "Cast structural M25 grade concrete and settle via electric vibrator"
    ],
    "Columns": [
      "Erect vertical column rebar starter cages with standard structural hooks",
      "Position formwork shuttering molds plumb using exact laser levels",
      "Pour concrete column casts and tap sides to eliminate void nodes",
      "Strip shuttering molds within 24-48 hours and wrap in wet curing sheets",
      "Continuous water cure columns for a minimum of 10 consecutive days"
    ],
    "Brick Work": [
      "Grade block spacing sand layers and mix sand-mortar batches",
      "Lay brick courses perfectly aligned using masonry lines and plumb bobs",
      "Install RCC pre-cast door lintel slabs and ventilation arches",
      "Continuous wet cure completed clay masonry walls for 7 days",
      "Construct exact plinth level damp proof course concrete"
    ],
    "Roofing": [
      "Erect main structural timber trusses or welded steel girders",
      "Lay high-density roof underlayment moisture wraps",
      "Securely install concrete slate, clay shingles, or alloy sheets",
      "Fit flashing strips along structural ridge valleys to prevent seeps",
      "Erect gutter systems and water runoffs leading to downspouts"
    ],
    "Electrical": [
      "Route recessed conduit grooves into masonry walls",
      "Lay high-durability fire-resistant PVC pipes in lines",
      "Mount distribution boards, main meters, and breaker boxes",
      "Pull copper wiring rings through structural pvc conduit canals",
      "Establish functional structural earthing rod safety wells"
    ],
    "Plumbing": [
      "Route water line CPVC pipelines for kitchens and bath bays",
      "Fit sturdy PVC wastewater drain traps and sewage pipes",
      "Erect roof overhead storage tanks or main valve inputs",
      "Conduct pressure test loops on CPVC tubes to check joint leaks",
      "Install gully traps and link to structural inspection chambers"
    ],
    "Flooring": [
      "Clean subfloor mortar spills and aggregate debris",
      "Lay screed levelling concrete base across all internal rooms",
      "Fix vitrified tile sets or wood sets using tile spacers",
      "Apply waterproof grout color blends between tile joints",
      "Seal boundaries with wall tile skirting lines"
    ],
    "Painting": [
      "Apply primary base wall putty coat to fill plaster holes",
      "Sand base walls down perfectly smooth before primer coats",
      "Apply double coat performance outdoor and indoor primers",
      "Apply first coat of interior washable acrylic emulsion",
      "Apply final outer coat acrylic texture sealers on exterior boundaries"
    ],
    "Final Inspection": [
      "Verify structural electrical sockets and safety breaker clicks",
      "Full load flow test CPVC line taps and bathroom wastewater traps",
      "Clean structural floor tile surfaces, windows, and dust traces",
      "Review structural levels with civil lead for compliance checks",
      "Lodge for professional Certificate of Occupancy with county council"
    ]
  };

  const [activeAccordion, setActiveAccordion] = useState<string | null>("Site Preparation");
  const [searchQuery, setSearchQuery] = useState("");
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const toggleTask = (category: string, task: string) => {
    setSavedChecklists((prev) => {
      const currentList = prev[category] || [];
      const newList = currentList.includes(task)
        ? currentList.filter((item) => item !== task)
        : [...currentList, task];

      const updated = { ...prev, [category]: newList };
      localStorage.setItem("advisor_checklists", JSON.stringify(updated));
      return updated;
    });
  };

  const getCategoryCompletion = (category: string) => {
    const total = checklistsData[category].length;
    const completed = (savedChecklists[category] || []).length;
    return total > 0 ? (completed / total) * 100 : 0;
  };

  const handleConfirmReset = () => {
    setSavedChecklists({});
    localStorage.removeItem("advisor_checklists");
    setShowResetConfirm(false);
    toast("Site milestone checklists reset.");
  };

  // Filter the checklist data based on query
  const filteredCategories = Object.keys(checklistsData).reduce<Record<string, string[]>>((acc, catName) => {
    const points = checklistsData[catName];
    const q = searchQuery.toLowerCase().trim();
    if (!q) {
      acc[catName] = points;
      return acc;
    }

    const matchesCategory = catName.toLowerCase().includes(q);
    const matchedPoints = points.filter((task) => task.toLowerCase().includes(q));

    if (matchesCategory) {
      acc[catName] = points;
    } else if (matchedPoints.length > 0) {
      acc[catName] = matchedPoints;
    }

    return acc;
  }, {});

  // Math for global metrics
  const totalTasks = Object.values(checklistsData).reduce((sum, list) => sum + list.length, 0);
  const completedTasks = Object.values(savedChecklists).reduce((sum, list) => sum + list.length, 0);
  const globalPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <div className="space-y-8 animate-fadeIn font-sans max-w-4xl mx-auto">
      {/* Metrics overview */}
      <div className={`p-6 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-6 ${
        theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-slate-50 border-slate-200"
      }`}>
        <div className="space-y-1.5 flex-1 w-full">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-orange-500" />
            <h2 className="text-base font-bold text-slate-850 dark:text-white font-sans">
              Site Supervision Checklists
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
            Inspect milestones in direct compliance with engineering standards. Check off items as you proceed on-site to automatically persist states and track total project readiness.
          </p>
        </div>

        {/* Global Progress Bar Circle or bar */}
        <div className="flex flex-col items-end shrink-0 w-full md:w-auto">
          <div className="flex items-center gap-2 mb-1.5 text-xs font-bold font-mono">
            <span className="text-slate-450 uppercase">Readiness Score:</span>
            <span className="text-orange-500 text-sm">{Math.round(globalPercentage)}%</span>
          </div>
          <div className="w-full md:w-56 bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden mb-1.5">
            <div 
              className="bg-orange-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${globalPercentage}%` }}
            />
          </div>
          <span className="text-[10px] text-slate-450 font-mono">
            {completedTasks} of {totalTasks} standard milestones ticked
          </span>
        </div>
      </div>

      {/* Search Input for Checklist */}
      <div className={`p-4 rounded-xl border ${
        theme === "dark" ? "bg-slate-900 border-slate-850" : "bg-white border-slate-200 shadow-3xs"
      }`}>
        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks, milestones, stages (e.g., concrete, permits)..."
            className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:border-orange-500 focus:outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3.5 top-3 text-slate-450 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Checklist Grid */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <span className="text-[10px] font-bold text-slate-450 uppercase tracking-widest font-mono flex items-center gap-1">
            <LayoutList className="h-3.5 w-3.5" /> Construction Stages Progress
          </span>
          {!showResetConfirm ? (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="text-xs font-semibold text-rose-500 hover:bg-rose-500/10 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Records
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-rose-500/10 py-1.5 px-3 rounded-xl border border-rose-500/20">
              <span className="text-[10px] text-rose-600 dark:text-rose-400 font-bold font-sans">
                Confirm Reset?
              </span>
              <button
                onClick={handleConfirmReset}
                className="text-[10px] bg-rose-500 hover:bg-rose-600 text-white font-bold px-2 py-1 rounded-md transition-all cursor-pointer"
              >
                Yes
              </button>
              <button
                onClick={() => setShowResetConfirm(false)}
                className="text-[10px] bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 font-bold px-2 py-1 rounded-md transition-all cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {Object.keys(filteredCategories).length === 0 ? (
          <div className="text-center py-10 bg-slate-900/5 dark:bg-slate-900/10 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
            <LayoutList className="h-8 w-8 text-slate-400 stroke-[1.5] mb-2 mx-auto" />
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium font-sans">
              No matching checklists or milestones found.
            </p>
          </div>
        ) : (
          Object.keys(filteredCategories).map((catName) => {
            const isExpanded = searchQuery !== "" || activeAccordion === catName;
            const pct = getCategoryCompletion(catName);
            const points = filteredCategories[catName];
            const completedCount = (savedChecklists[catName] || []).length;

            return (
              <div
                key={catName}
                className={`rounded-xl border overflow-hidden transition-all ${
                  theme === "dark" 
                    ? "bg-slate-900/40 border-slate-850 hover:border-slate-800" 
                    : "bg-white border-slate-200/90 hover:border-slate-350 shadow-3xs"
                }`}
              >
                {/* Accordion header button */}
                <button
                  type="button"
                  onClick={() => setActiveAccordion(isExpanded ? null : catName)}
                  className="w-full text-left p-5 flex items-center justify-between gap-4 font-sans"
                >
                  <div className="flex-1 min-w-0 pr-2">
                    <div className="flex justify-between items-center gap-2 mb-1.5">
                      <span className="font-bold text-xs md:text-sm text-slate-800 dark:text-slate-150 truncate">
                        {catName}
                      </span>
                      <span className={`text-[10px] font-bold font-mono ${pct === 100 ? "text-emerald-500" : "text-orange-500"}`}>
                        {pct === 100 ? "STAGE COMPLETED" : `${completedCount}/${checklistsData[catName].length} Ticked`}
                      </span>
                    </div>
                    {/* Category mini bar */}
                    <div className="w-full bg-slate-100 dark:bg-slate-950/40 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${pct === 100 ? "bg-emerald-500" : "bg-orange-500"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-slate-400 shrink-0">
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </button>

              {/* Accordion list contents */}
              {isExpanded && (
                <div className={`p-5 pt-0 border-t ${theme === "dark" ? "border-slate-850 bg-slate-950/20" : "border-slate-50 bg-slate-50/25"}`}>
                  <div className="divide-y divide-slate-100 dark:divide-slate-850 mt-1">
                    {points.map((task, k) => {
                      const isDone = (savedChecklists[catName] || []).includes(task);
                      return (
                        <div
                          key={k}
                          onClick={() => toggleTask(catName, task)}
                          className={`py-3.5 flex items-start gap-3 cursor-pointer select-none group transition-colors ${
                            isDone ? "opacity-75" : ""
                          }`}
                        >
                          {/* Checkbox circle indicator */}
                          <div className={`mt-0.5 w-4.5 h-4.5 rounded-full border-2 shrink-0 flex items-center justify-center transition-all ${
                            isDone 
                              ? "bg-emerald-500 border-emerald-500 text-white" 
                              : "border-slate-350 dark:border-slate-700 group-hover:border-orange-500"
                          }`}>
                            {isDone && <Check className="h-3 w-3 stroke-[3]" />}
                          </div>

                          {/* Task Description text */}
                          <p className={`text-xs md:text-sm font-sans ${
                            isDone 
                              ? "text-slate-450 line-through" 
                              : "text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white"
                          }`}>
                            {task}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        }))}
      </div>

      {/* Safety Info warning in checklist module */}
      <div className="p-4 rounded-xl border border-dashed text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 bg-slate-950/10 dark:bg-slate-950/30 font-sans flex gap-3 items-start">
        <span className="p-1.5 rounded-lg bg-orange-500/10 text-orange-500 shrink-0">
          <Zap className="h-4 w-4" />
        </span>
        <div className="space-y-1">
          <h5 className="text-[10px] font-bold text-slate-700 dark:text-slate-200 uppercase tracking-widest font-mono">
            Safety Standard Compliance (OSHA)
          </h5>
          <p className="text-[11px] leading-relaxed">
            Ensure workers are equipped with compliant personal protective equipment (PPE)—specifically HardHats, steel-toed boots, and harness hooks—during any height work. Safety checks must never be compromised.
          </p>
        </div>
      </div>
    </div>
  );
}
