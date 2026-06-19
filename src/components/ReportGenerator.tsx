import React, { useState } from "react";
import { 
  FileText, 
  Printer, 
  Download, 
  RefreshCw, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  DollarSign,
  ClipboardList,
  User,
  MapPin,
  Calendar
} from "lucide-react";
import { MaterialItem, ReportSuggestions } from "../types";

interface ReportGeneratorProps {
  theme: "light" | "dark";
  materials: MaterialItem[];
  checklistCompletedCount: number;
  checklistTotalCount: number;
  checklistProgressPct: number;
  toast: (message: string) => void;
  setActiveTab: (tab: string) => void;
}

export default function ReportGenerator({ 
  theme, 
  materials, 
  checklistCompletedCount, 
  checklistTotalCount, 
  checklistProgressPct,
  toast,
  setActiveTab
}: ReportGeneratorProps) {
  // Input fields for metadata
  const [projectName, setProjectName] = useState("Sunset Heights Villa");
  const [developerName, setDeveloperName] = useState("Jahnavi Developer Group");
  const [siteLocation, setSiteLocation] = useState("Seaside Block 4");
  
  // AI Suggestions State
  const [reportInsights, setReportInsights] = useState<ReportSuggestions | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const totalCost = materials.reduce((sum, item) => sum + (item.quantity * item.price), 0);

  const triggerPrint = () => {
    window.print();
    toast("Opening print sheet options...");
  };

  const handleGenerateAiReport = async () => {
    setIsAiLoading(true);
    try {
      const response = await fetch("/api/report-suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          materials,
          completedChecklists: [checklistCompletedCount],
          pendingChecklists: [checklistTotalCount - checklistCompletedCount]
        })
      });

      const data = await response.json();
      if (response.ok && data.projectSuggestions) {
        setReportInsights(data);
        toast("Engineering suggestions compiled successfully.");
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      toast("Displaying offline general suggestions report.");
      // Standard professional insights if keys are missing
      setReportInsights({
        projectSuggestions: [
          "Validate structural soil bearing resistance capacities before pouring foundational column slabs.",
          "Ensure concrete moisture wet curing continues for a minimum of 7-10 consecutive days using damp hessian sheets."
        ],
        materialRecomendations: [
          "Substitute standard local bricks for hollow autoclaved blocks inside lightweight room division partitions.",
          "Purchase Grade 53 OPC Cement solely for primary load pillars, utilizing PPC cement for partitions and plasters."
        ],
        criticalWarnings: [
          "All concrete pour loads must be certified on-site by a licensed structural civil engineer before formwork is stripped.",
          "Verify CPVC water line leak integrity under dynamic pressure before concrete screed tile flooring is applied."
        ]
      });
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn font-sans max-w-5xl mx-auto">
      {/* Intro section */}
      <div className={`p-6 rounded-2xl border no-print ${
        theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-slate-50 border-slate-200"
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-850 dark:text-white flex items-center gap-2">
              <FileText className="h-5 w-5 text-orange-500" />
              Executive Audit & Report Generator
            </h2>
            <p className="text-xs text-slate-550 dark:text-slate-400">
              Summarize budgeting takeoff tables, supervisor milestones checks, and critical warnings compiled directly into a print-ready PDF form. Fill structural details below and tap "Compile Executive AI Review".
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={triggerPrint}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-md shadow-slate-950/20 cursor-pointer"
            >
              <Printer className="h-4 w-4 text-orange-400" />
              Print / Save PDF
            </button>
          </div>
        </div>
      </div>

      {/* Inputs Form block - Hidden in Print mode */}
      <div className={`p-6 rounded-3xl border no-print ${
        theme === "dark" ? "bg-slate-900/40 border-slate-850" : "bg-white border-slate-200 shadow-3xs"
      }`}>
        <h3 className="text-xs font-bold text-slate-450 uppercase tracking-wider font-mono mb-4">Metadata Document Parameters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">Project Site Title</label>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="w-full px-4 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">Developer / Owner Group</label>
            <input
              type="text"
              value={developerName}
              onChange={(e) => setDeveloperName(e.target.value)}
              className="w-full px-4 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">Location Coordinate / Address</label>
            <input
              type="text"
              value={siteLocation}
              onChange={(e) => setSiteLocation(e.target.value)}
              className="w-full px-4 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button
            onClick={handleGenerateAiReport}
            disabled={isAiLoading}
            className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-150 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer animate-pulse"
          >
            {isAiLoading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                Compiling report suggestions...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Compile Executive AI Review
              </>
            )}
          </button>
        </div>
      </div>

      {/* Clean Document Container - Print Layout bounds */}
      <div className={`p-8 md:p-12 rounded-3xl border print-container font-sans text-xs ${
        theme === "dark" 
          ? "bg-slate-900 border-slate-850 text-slate-100" 
          : "bg-white border-slate-200 text-slate-850 shadow-sm"
      }`} style={{ minHeight: "11in" }}>
        {/* Document Header */}
        <div className="flex flex-col md:flex-row justify-between items-start border-b-2 border-slate-800 dark:border-white pb-6 gap-6">
          <div className="space-y-1">
            <h1 className="text-lg md:text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white leading-none">
              AI Construction Audit Report
            </h1>
            <p className="text-[10px] text-slate-450 font-mono tracking-widest uppercase">
              RECOM SUITE STANDARD CIVIL COMPLIANCE SHEET
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-[11px] font-medium font-sans">
            <span className="text-slate-450 text-right">DATE COMPILED:</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">{new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "2-digit" })}</span>
            <span className="text-slate-450 text-right">REFERENCE ID:</span>
            <span className="font-mono text-orange-500 font-bold">#AUD-2026-X77</span>
          </div>
        </div>

        {/* Project Metadata blocks */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex gap-2 items-center">
            <FileText className="h-4 w-4 text-orange-500 shrink-0" />
            <div>
              <span className="text-[9px] text-slate-400 uppercase font-mono block">Site Title</span>
              <span className="font-bold text-xs">{projectName}</span>
            </div>
          </div>
          <div className="flex gap-2 items-center">
            <User className="h-4 w-4 text-orange-500 shrink-0" />
            <div>
              <span className="text-[9px] text-slate-400 uppercase font-mono block">Auditor Developer</span>
              <span className="font-bold text-xs">{developerName}</span>
            </div>
          </div>
          <div className="flex gap-2 items-center">
            <MapPin className="h-4 w-4 text-orange-500 shrink-0" />
            <div>
              <span className="text-[9px] text-slate-400 uppercase font-mono block">Site Coordinate</span>
              <span className="font-bold text-xs">{siteLocation}</span>
            </div>
          </div>
        </div>

        {/* Materials list & costing tables */}
        <div className="py-6 border-b border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="font-bold text-xs text-slate-800 dark:text-slate-100 flex items-center gap-1.5 leading-none uppercase tracking-wider font-sans">
            <DollarSign className="h-4 w-4 text-orange-500" /> Quantity Takeoff Financial Balance
          </h3>

          {materials.length === 0 ? (
            <p className="text-slate-450 italic py-4 flex flex-col sm:flex-row items-center gap-3">
              <span>No materials currently compiled under takeoffs calculator.</span>
              <button 
                onClick={() => setActiveTab("estimator")}
                className="no-print px-3.5 py-1.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-lg transition-colors cursor-pointer text-xs flex items-center gap-1.5"
              >
                Proceed to Estimator to Sync Lists
              </button>
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-850 text-[10px] font-mono font-bold text-slate-450 uppercase pb-2">
                    <th className="py-2">Description</th>
                    <th className="py-2 text-right">Quantity</th>
                    <th className="py-2 text-right">Unit Rate</th>
                    <th className="py-2 text-right pr-2">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  {materials.map((m) => (
                    <tr key={m.id}>
                      <td className="py-2.5 font-semibold text-slate-800 dark:text-slate-200">{m.name}</td>
                      <td className="py-2.5 text-right font-mono text-slate-500">{m.quantity} {m.unit}</td>
                      <td className="py-2.5 text-right font-mono text-slate-500">${m.price.toFixed(2)}</td>
                      <td className="py-2.5 text-right font-mono font-bold text-slate-900 dark:text-white pr-2">${(m.quantity * m.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                    </tr>
                  ))}
                  {/* Totals row */}
                  <tr className="border-t-2 border-slate-700 bg-slate-900/5 dark:bg-slate-950/20 font-bold">
                    <td className="py-3 font-black text-slate-900 dark:text-white">GRAND ESTIMATED TOTAL</td>
                    <td className="py-3"></td>
                    <td className="py-3"></td>
                    <td className="py-3 text-right font-mono font-black text-sm text-orange-500 pr-2">
                      ${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Milestone and Checklist summary blocks */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-6 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-3">
            <h3 className="font-bold text-xs text-slate-800 dark:text-slate-100 flex items-center gap-1.5 uppercase tracking-wider font-sans leading-none">
              <ClipboardList className="h-4 w-4 text-orange-500" /> Milestone Readiness Compliance
            </h3>
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 shrink-0">
                <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                  <path
                    className="text-slate-200 dark:text-slate-800"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-emerald-500"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeDasharray={`${checklistProgressPct}, 100`}
                    strokeLinecap="round"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-mono text-xs font-black">
                  {Math.round(checklistProgressPct)}%
                </div>
              </div>
              <div className="space-y-0.5">
                <span className="font-bold text-slate-800 dark:text-slate-150 block text-[11px]">Site Milestone Progress Checklist</span>
                <span className="text-[10px] text-slate-500 font-mono">Completed {checklistCompletedCount} out of {checklistTotalCount} critical supervision controls.</span>
              </div>
            </div>
          </div>

          {/* Environmental remarks block */}
          <div className="p-4 rounded-xl border border-dashed border-emerald-500/20 bg-emerald-500/5 flex gap-3 items-start">
            <span className="p-1 px-1.5 rounded-lg bg-emerald-500/25 text-emerald-500 text-[10px] font-bold font-mono">
              ECO
            </span>
            <div className="space-y-1">
              <span className="font-bold text-[11px] text-slate-800 dark:text-slate-200">Continuous Environment Assessment</span>
              <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
                This audit promotes the elimination of river sand mining dredging via the specification of high-grade manufactured aggregates (M-Sand). Always ensure local moisture containment before structural concrete sets.
              </p>
            </div>
          </div>
        </div>

        {/* AI Recommendations section within report */}
        <div className="py-6 border-b border-slate-200 dark:border-slate-800">
          <h3 className="font-bold text-xs text-slate-800 dark:text-slate-100 flex items-center gap-1.5 uppercase tracking-wider font-sans mb-3.5">
            <Sparkles className="h-4 w-4 text-orange-500 animate-pulse" /> Gemini AI Auditor Recommendations
          </h3>

          {reportInsights ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest font-mono block">Project Implementation Suggestions</span>
                <ul className="space-y-2">
                  {reportInsights.projectSuggestions.map((s, idx) => (
                    <li key={idx} className="text-xs text-slate-650 dark:text-slate-400 pl-4 relative before:absolute before:left-0 before:top-2 before:w-1.5 before:h-1.5 before:rounded-full before:bg-orange-500/60 leading-relaxed">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-3">
                <span className="text-[10px] font-bold text-sky-500 uppercase tracking-widest font-mono block">Alternative Spec recommendations</span>
                <ul className="space-y-2">
                  {reportInsights.materialRecomendations.map((m, idx) => (
                    <li key={idx} className="text-xs text-slate-650 dark:text-slate-400 pl-4 relative before:absolute before:left-0 before:top-2 before:w-1.5 before:h-1.5 before:rounded-full before:bg-sky-500/60 leading-relaxed">
                      {m}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="no-print p-4 rounded-xl border border-dashed border-orange-500/10 bg-slate-50/50 dark:bg-slate-950/20 text-center">
              <p className="text-xs text-slate-550 leading-relaxed max-w-lg mx-auto">
                No real-time AI suggestions generated in this report. Click "Compile Executive AI Review" above to securely populate safety audits and civil guidelines using Gemini.
              </p>
            </div>
          )}
        </div>

        {/* Critical Warnings & Signatures block */}
        <div className="pt-6 space-y-6">
          <div className="p-4.5 rounded-2xl border border-dashed border-rose-500/30 bg-rose-500/5 space-y-2.5">
            <h4 className="text-rose-500 font-bold text-xs flex items-center gap-1.5 uppercase font-sans">
              <AlertTriangle className="h-4.5 w-4.5 shrink-0" /> Core Engineering & Safety Warnings
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-650 dark:text-slate-400 font-sans">
              {reportInsights ? (
                reportInsights.criticalWarnings.map((w, idx) => (
                  <li key={idx} className="pl-4 relative before:absolute before:left-0 before:top-2 before:w-1.5 before:h-1.5 before:rounded-full before:bg-rose-500/80 leading-relaxed font-bold">
                    {w}
                  </li>
                ))
              ) : (
                <>
                  <li className="pl-4 relative before:absolute before:left-0 before:top-2 before:w-1.5 before:h-1.5 before:rounded-full before:bg-rose-500/80 leading-relaxed font-bold">
                    CRITICAL: Total estimated takeoffs must always be validated against certified, sealed structural engineering blueprint specs before purchase.
                  </li>
                  <li className="pl-4 relative before:absolute before:left-0 before:top-2 before:w-1.5 before:h-1.5 before:rounded-full before:bg-rose-500/80 leading-relaxed font-bold">
                    WARNING: Concrete hydration strip times are binding under local codes. Stripping structural shuttering early triggers massive load collapses risk.
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Signature margins */}
          <div className="grid grid-cols-2 gap-12 pt-10 text-center font-sans text-xs">
            <div className="border-t border-slate-300 dark:border-slate-800 pt-3">
              <span className="font-mono text-[9px] text-slate-400 block lowercase uppercase">COMPILE INSPECTOR SPEC</span>
              <span className="font-bold text-slate-850 dark:text-slate-200">{developerName || "Civil Auditor Signature"}</span>
            </div>
            <div className="border-t border-slate-300 dark:border-slate-800 pt-3">
              <span className="font-mono text-[9px] text-slate-400 block lowercase uppercase font-medium">LICENSED STRUCTURAL CIVIL ENGINEER SEAL</span>
              <span className="text-slate-450 italic font-semibold text-[10px]">Uncertified Draft Estimate</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
