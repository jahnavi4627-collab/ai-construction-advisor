import React, { useState } from "react";
import { 
  ArrowRight, 
  MessageSquare, 
  Scale, 
  Calculator, 
  ClipboardList, 
  Sparkles, 
  FileText,
  TrendingUp,
  Percent,
  Bookmark,
  HelpCircle,
  HardHat,
  ChevronDown
} from "lucide-react";

interface DashboardProps {
  setActiveTab: (tab: string) => void;
  itemsCount: number;
  totalCost: number;
  checklistProgressPct: number;
  bookmarksCount: number;
  theme: "light" | "dark";
}

export default function Dashboard({ 
  setActiveTab, 
  itemsCount, 
  totalCost, 
  checklistProgressPct, 
  bookmarksCount,
  theme
}: DashboardProps) {
  const [faqOpen, setFaqOpen] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setFaqOpen(faqOpen === index ? null : index);
  };

  const statWidgets = [
    { 
      label: "Takeoff Budget Status", 
      value: totalCost > 0 ? `$${totalCost.toLocaleString()}` : "Zero Balance", 
      sub: `${itemsCount} material types recorded`, 
      icon: TrendingUp, 
      color: "text-amber-500",
      bgClr: "from-amber-500/10 to-amber-500/5",
      tab: "estimator"
    },
    { 
      label: "Milestone Compliance", 
      value: `${Math.round(checklistProgressPct)}%`, 
      sub: "Average across 10 site phases", 
      icon: Percent, 
      color: "text-orange-500",
      bgClr: "from-orange-500/10 to-orange-500/5",
      progressBar: true,
      tab: "checklist"
    },
    { 
      label: "Stored Professional Bookmarks", 
      value: bookmarksCount.toString(), 
      sub: "Pinned AI engineering answers", 
      icon: Bookmark, 
      color: "text-sky-500",
      bgClr: "from-sky-500/10 to-sky-500/5",
      tab: "recommendations"
    }
  ];

  const modules = [
    {
      id: "chat",
      title: "AI Construction Chat",
      desc: "Instant Q&A regarding concrete grades, masonry, waterproofing, curing duration, and safety layouts with Gemini.",
      icon: MessageSquare,
      color: "from-amber-500 to-amber-600",
      tag: "Natural Language AI Core"
    },
    {
      id: "compare",
      title: "Material Comparison",
      desc: "Analyze and weigh differences between cement grades, bricks vs blocks, sands, steel rebar, and door fixtures.",
      icon: Scale,
      color: "from-slate-600 to-slate-800",
      tag: "Structural Engineering Decisions"
    },
    {
      id: "estimator",
      title: "Cost Estimator",
      desc: "Enter construction quantities to calculate pricing totals, review visual pie-charts, and trigger waste-limit insights.",
      icon: Calculator,
      color: "from-orange-500 to-orange-600",
      tag: "Financial Takeoff & Quantities"
    },
    {
      id: "checklist",
      title: "Construction Checklists",
      desc: "Erect site safety parameters, track electrical drafts, supervise column setting, and store progress locally.",
      icon: ClipboardList,
      color: "from-sky-500 to-sky-600",
      tag: "On-site Standard Supervisions"
    },
    {
      id: "recommendations",
      title: "AI Recommendations Hub",
      desc: "Unlock comprehensive lists of standard construction safety precautions, material alternative suggestions, and wastage rules.",
      icon: Sparkles,
      color: "from-purple-500 to-purple-600",
      tag: "Gemini Waste Control Tips"
    },
    {
      id: "report",
      title: "Professional Report Gen",
      desc: "Combine estimates, milestones progress, safety warnings, and eco tips into a clean downloadable PDF or print page.",
      icon: FileText,
      color: "from-emerald-500 to-emerald-600",
      tag: "Engineering Audits & Exports"
    }
  ];

  const faqItems = [
    {
      q: "What is nominal concrete mix M20 and when should I use it?",
      a: "M20 refers to concrete with a compressive strength of 20 N/mm² after 28 days of wet curing. It represents a nominal raw mix ratio of 1:1.5:3 (1 part Cement, 1.5 parts Sand/Fine Aggregate, 3 parts Crushed Stone/Coarse Aggregate). M20 is the default minimum standard for casting basic structural reinforced slabs, beams, and columns in standard residential structures. For heavy loads, M25 concrete is preferred."
    },
    {
      q: "What is the critical difference between OPC and PPC cement?",
      a: "OPC (Ordinary Portland Cement) sets faster and cures to initial structural strength quicker. It's preferred for rapid formwork stripping. PPC (Portland Pozzolana Cement) contains fly-ash pozzolanic materials; it generates less heat during chemical hydration, has slower initial setting times, but results in superior density and durability over time, shielding against moisture dampness, cracks, and aggressive chemicals. Slabs, water reservoirs, and marine structures heavily utilize PPC."
    },
    {
      q: "Why is water curing of concrete so critical and how long does it take?",
      a: "Curing maintains sufficient moisture on the concrete surface during the initial weeks of chemical hydration. Without water curing, the water inside the concrete evaporates prematurely, stopping hydration and leading to high shrinkage cracks, dust, and up to a 50% loss in ultimate compression resistance. Pour nodes and slabs must be kept continuously wet or damped with moist hessian fabrics for at least 7 to 10 days."
    },
    {
      q: "What are AAC Blocks and are they superior to standard red clay bricks?",
      a: "AAC (Autoclaved Aerated Concrete) Blocks are highly lightweight structural blocks. Because they are pre-aerated, they exhibit outstanding thermal and acoustic insulation parameters, saving structural steel and masonry mortar requirements. However, traditional Red Clay Bricks offer higher crushing strength and lower absorption rates. AAC blocks are premium selectors for lightweight partitioning, speed, and hot climatic regions."
    }
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Hero Header Card */}
      <div className={`p-6 md:p-8 rounded-3xl border relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6 ${
        theme === "dark" 
          ? "bg-slate-900 border-slate-800 text-slate-100" 
          : "bg-gradient-to-br from-slate-50 to-white border-slate-200 text-slate-800 shadow-sm"
      }`}>
        <div className="space-y-2 max-w-xl">
          <span className="text-xs font-bold text-orange-500 uppercase tracking-widest font-mono">
            Professional Building Intelligence
          </span>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            AI Construction Advisor
          </h1>
          <p className="text-xs md:text-sm text-slate-550 leading-relaxed">
            Welcome to your unified engineering cockpit. Compare composite materials, estimate budgets with precision takeoff parameters, supervise onsite milestones, and execute professional PDF builder audits using modern server-side Gemini intelligence.
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setActiveTab("chat")}
            className="px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium text-xs md:text-sm shadow-md shadow-orange-500/15 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            Ask AI Assistant
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Metrics Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statWidgets.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div 
              key={i} 
              onClick={() => setActiveTab(stat.tab)}
              className={`p-6 rounded-2xl border bg-gradient-to-b flex flex-col justify-between cursor-pointer hover:scale-[1.01] transition-all hover:shadow-xs ${theme === "dark" ? "bg-slate-900/40 border-slate-850 hover:border-slate-700" : "bg-white border-slate-200/90 hover:border-slate-300 shadow-xs"} ${stat.bgClr}`}
            >
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-slate-500 font-sans tracking-wide">
                  {stat.label}
                </span>
                <span className={`${stat.color} p-2 bg-slate-950/10 dark:bg-white/5 rounded-lg`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3">
                <h3 className="text-xl md:text-2xl font-black font-sans leading-none">
                  {stat.value}
                </h3>
                <p className="text-[11px] text-slate-450 mt-1 font-mono">
                  {stat.sub}
                </p>
              </div>

              {stat.progressBar && (
                <div className="w-full mt-4 bg-slate-950/20 dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-orange-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${checklistProgressPct}%` }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Grid of Main Modules */}
      <div>
        <h3 className="text-sm font-bold text-slate-400 font-mono uppercase tracking-wider mb-4 flex items-center gap-2">
          <HardHat className="h-4 w-4 text-orange-500" />
          Engineering Operations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((m) => {
            const Icon = m.icon;
            return (
              <div 
                key={m.id}
                onClick={() => setActiveTab(m.id)}
                className={`p-6 rounded-2xl border flex flex-col justify-between hover:scale-[1.01] transition-all group cursor-pointer ${
                  theme === "dark" 
                    ? "bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900" 
                    : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 shadow-xs"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="text-[9px] font-mono tracking-wider text-slate-400 bg-slate-950/10 dark:bg-white/5 px-2 py-0.5 rounded-md font-semibold">
                      {m.tag}
                    </span>
                    <span className={`p-2 rounded-lg bg-gradient-to-tr ${m.color} text-white`}>
                      <Icon className="h-4 w-4 text-white" />
                    </span>
                  </div>
                  <h4 className="font-sans font-bold text-sm md:text-base text-slate-800 dark:text-white group-hover:text-orange-500 transition-colors">
                    {m.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed line-clamp-3">
                    {m.desc}
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab(m.id)}
                  className="mt-6 flex items-center justify-between text-xs font-semibold text-orange-500 group-hover:gap-2 transition-all cursor-pointer"
                >
                  Configure Module
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Building FAQs Section */}
      <div className={`p-6 md:p-8 rounded-3xl border ${
        theme === "dark" ? "bg-slate-900/40 border-slate-850" : "bg-slate-50 border-slate-200"
      }`}>
        <div className="flex items-center gap-2 mb-6">
          <HelpCircle className="h-5 w-5 text-orange-400" />
          <h3 className="text-sm md:text-base font-bold text-slate-800 dark:text-slate-100 font-sans">
            Frequently Asked Construction Questions
          </h3>
        </div>

        <div className="space-y-3">
          {faqItems.map((faq, idx) => (
            <div 
              key={idx}
              className={`rounded-xl border overflow-hidden transition-all ${
                theme === "dark" 
                  ? "bg-slate-950/30 border-slate-800 hover:border-slate-755" 
                  : "bg-white border-slate-200/60 hover:border-slate-300 shadow-3xs"
              }`}
            >
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left"
              >
                <span className="text-xs md:text-sm font-semibold text-slate-850 dark:text-slate-150">
                  {faq.q}
                </span>
                <ChevronDown className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-300 ${
                  faqOpen === idx ? "transform rotate-180" : ""
                }`} />
              </button>
              {faqOpen === idx && (
                <div className={`px-5 pb-5 pt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed border-t ${
                  theme === "dark" ? "border-slate-800" : "border-slate-100"
                }`}>
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
