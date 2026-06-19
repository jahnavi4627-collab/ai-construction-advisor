import React, { useState } from "react";
import { 
  Sparkles, 
  Copy, 
  Bookmark, 
  ShieldAlert, 
  Trash2, 
  TrendingDown, 
  Layers, 
  HelpCircle, 
  Home, 
  Zap, 
  Leaf, 
  FolderPlus,
  RefreshCw,
  AlertTriangle
} from "lucide-react";
import { BookmarkedAnswer } from "../types";

interface RecommendationsProps {
  theme: "light" | "dark";
  addBookmark: (bookmark: BookmarkedAnswer) => void;
  bookmarks: BookmarkedAnswer[];
  toast: (message: string) => void;
}

interface RecomCard {
  id: string;
  category: string;
  title: string;
  desc: string;
  bullets: string[];
  icon: any;
  color: string;
}

export default function Recommendations({ theme, addBookmark, bookmarks, toast }: RecommendationsProps) {
  const [customPrompt, setCustomPrompt] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [dynamicAnswer, setDynamicAnswer] = useState<string | null>(null);

  // Standard offline expert pre-configured suggestions (Feature 6)
  const standardRecommendations: RecomCard[] = [
    {
      id: "wastage",
      category: "Material Wastage",
      title: "Bulk Storage & Off-Cut Sorting",
      desc: "Up to 15% of bulk sand and cement bags are lost on-site due to poor moisture handling and structural clutter.",
      bullets: [
        "Elevate cement bags on wooden pallets at least 150mm above raw dirt beds to prevent soil dampness hydration.",
        "Drape all dry sand mountains with tarpaulins to prevent heavy winds or storms from scattering fine aggregate grains.",
        "Organize steel rebar scrap bins sorted by size—utilize short 1-meter off-cuts to bind column stirrups rather than slicing whole bars."
      ],
      icon: Trash2,
      color: "text-orange-500"
    },
    {
      id: "savings",
      category: "Money-Saving",
      title: "Procurement Volume & Block Masonry",
      desc: "Bypass logistical middleman commissions and cut material purchase invoices by utilizing smart design alternatives.",
      bullets: [
        "Procure PPC and OPC cement directly from regional manufacturing plants in full truckloads to block retail price spikes.",
        "Substitute red bricks for autoclaved aerated concrete (AAC) blocks inside non-load interior division walls—saves up to 60% mortar bags.",
        "Use local manufactured sand (M-sand) instead of natural river sands to save average aggregate delivery fees by 30%."
      ],
      icon: TrendingDown,
      color: "text-amber-500"
    },
    {
      id: "pairings",
      category: "Material Combinations",
      title: "Cohesive Chemical & Steel Pairings",
      desc: "Specify materials that mathematically complement each other's thermal movement parameters and stress-resistance capabilities.",
      bullets: [
        "Pair concrete mixes with Fe 500 Grade TMT reinforcements—maximum strength balance keeps layout structures light and safe.",
        "Use cement containing fly-ash (PPC) for brick plastering layers—slow setting reduces mortar alignment stress cracks.",
        "Add hydrophobic waterproofing chemicals to slurry mixes during column footing pours to shield core iron bar lattices."
      ],
      icon: Layers,
      color: "text-blue-500"
    },
    {
      id: "safety",
      category: "Construction Safety",
      title: "OSHA Site Safety & Platforms",
      desc: "A healthy workforce is the backbone of safe structural execution. Maintain strict safety boundaries to avoid injuries.",
      bullets: [
        "All cement mix handlers must secure dust respirators to shield lungs from silica and industrial chemical rashes.",
        "For bricklaying or ceiling paintings at heights over 1.8 meters, construct dual-plank scaffoldings with secure hand rail guides.",
        "Maintain clear site entries—clean mortar sludge, structural off-cuts, and water spills immediately to bypass slips."
      ],
      icon: ShieldAlert,
      color: "text-rose-500"
    },
    {
      id: "mistakes",
      category: "Mistakes to Avoid",
      title: "Water ratios & Premature Stripping",
      desc: "Minor compromises in physical handling parameters are the leading triggers of structural failures years down the road.",
      bullets: [
        "Never add excess mixing water during concrete batches simply to ease placement—it creates pocket voids, reducing strength.",
        "Do not strip support vertical column shuttering formwork templates under 24 to 48 hours.",
        "Avoid curing neglects on concrete slabs—without ponding moisture for 7 days, hydration stops and surface cracks bleed."
      ],
      icon: AlertTriangle,
      color: "text-red-500"
    },
    {
      id: "maintenance",
      category: "Maintenance Guide",
      title: "Silicone Plasters & Pipeline Audits",
      desc: "Defend your physical capital investment through preventative sealant applications following civil completion.",
      bullets: [
        "Apply silicone-based moisture repelling sealers to external masonry finishes every 3 years to ward off rain damp seepages.",
        "Flush sewer main water lines annually to prevent aggregate sediment blockages or root intrusions.",
        "Seal window frames with high-elasticity polyurethane grout beads to defend interior paints from high damp line cracks."
      ],
      icon: Home,
      color: "text-sky-500"
    },
    {
      id: "energy",
      category: "Energy Efficiency",
      title: "Thermodynamic AAC & Wall Reflectance",
      desc: "Integrate clever layouts that reduce active reliance on air conditioners and central room heaters.",
      bullets: [
        "Erect lightweight AAC blocks for exterior cavity walls; high internal trapped air voids act as outstanding heat bar blocks.",
        "Erect north-facing windows to allow optimal non-harsh lighting, avoiding blinding solar noon baking.",
        "Paint concrete roof slabs in high-albedo cool reflective white compounds to reflect hot summer rays away."
      ],
      icon: Zap,
      color: "text-purple-500"
    },
    {
      id: "eco",
      category: "Eco-Friendly Altern.",
      title: "Pozzolana Cements & Washed Quarry Dust",
      desc: "Lower the total carbon footprint of your project while boosting physical resistance parameters.",
      bullets: [
        "Procure Pozzolana Flyash blended OPC cement—uses residual coal by-products to curb total kiln limestone mining.",
        "Use Washed Quarry Sand (M-Sand) instead of dredging rivers—saves riverbeds from soil erosion.",
        "Install sieved clay roofing tiles rather than thick compound sheets to keep interior spaces naturally insulated and cool."
      ],
      icon: Leaf,
      color: "text-emerald-500"
    }
  ];

  const handleBookmarkRecom = (item: RecomCard) => {
    const textContext = `${item.title}:
---------------------------------------
${item.bullets.map(b => `- ${b}`).join("\n")}`;

    const newBookmark: BookmarkedAnswer = {
      id: "bookmark-" + Date.now(),
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit" }),
      type: "recommendation",
      title: `AI Optimization: ${item.category}`,
      text: textContext
    };

    addBookmark(newBookmark);
    toast(`Saved "${item.category}" advice to Favorites Folder!`);
  };

  const handleCopyRecom = (item: RecomCard) => {
    const textContext = `${item.category} - ${item.title}:
${item.desc}
${item.bullets.map(b => `- ${b}`).join("\n")}`;

    navigator.clipboard.writeText(textContext);
    toast("Optimization advice copied to clipboard.");
  };

  const handleCustomAiRecom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPrompt.trim()) return;

    setIsAiLoading(true);
    setDynamicAnswer(null);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Provide structural/materials safety and waste recommendations matching the user prompt: "${customPrompt}". 
Please format your response into 3 concise bulleted sections: Wastage Reduction, Money Savings, and Essential Safety Precautions.`
        })
      });

      const data = await response.json();
      if (response.ok && data.text) {
        setDynamicAnswer(data.text);
        toast("Custom AI optimizations generated successfully.");
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      toast("Unconfigured key. Please verify Gemini configurations.");
      setDynamicAnswer(`Please check client API key setups. Offline recommendation preview:
- Order wet concrete mixtures in batches on-site.
- Use local Washed M-Sand aggregates to save money.
- Ensure all concrete curing continues for a minimum of 7 consecutive days.`);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn font-sans max-w-6xl mx-auto">
      {/* Intro Description */}
      <div className={`p-6 rounded-2xl border ${theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
        <h2 className="text-base font-bold text-slate-850 dark:text-white flex items-center gap-2 mb-2 font-sans">
          <Sparkles className="h-5 w-5 text-orange-500 animate-pulse" />
          Civil Optimization & AI Recommendations
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-4xl">
          Integrate professional suggestions on construction wastages, safety hazards, eco-friendly material combinations, and post-concrete maintenance. Review pre-loaded sectors below or query Gemini directly for a customized site report.
        </p>
      </div>

      {/* Dynamic custom Prompt card */}
      <div className={`p-6 rounded-3xl border border-dashed ${
        theme === "dark" ? "bg-slate-950/20 border-slate-800" : "bg-white border-slate-250 shadow-3xs"
      }`}>
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-1.5">
          <Sparkles className="h-4.5 w-4.5 text-orange-400" />
          Request Tailored Site Optimizations via Gemini
        </h3>

        <form onSubmit={handleCustomAiRecom} className="space-y-4">
          <textarea
            required
            rows={2}
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="e.g., recommend low-waste plaster combinations and seismic precautions for a 3-bedroom rural site..."
            className="w-full px-4.5 py-3 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl focus:border-orange-500 focus:outline-none placeholder-slate-400"
          />

          <div className="flex justify-between items-center gap-4">
            <span className="text-[10px] text-slate-450 font-mono">
              *Requires server-side GEMINI_API_KEY environment variable.
            </span>
            <button
              type="submit"
              disabled={isAiLoading || !customPrompt.trim()}
              className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-250 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
            >
              {isAiLoading ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  Spinning advice...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Evaluate Custom Optimizations
                </>
              )}
            </button>
          </div>
        </form>

        {/* Dynamic answer response container */}
        {dynamicAnswer && (
          <div className={`mt-6 p-5 rounded-2xl border bg-gradient-to-br from-amber-500/10 to-transparent ${
            theme === "dark" ? "border-amber-500/20 text-slate-300" : "border-amber-500/30 text-slate-800 shadow-3xs"
          }`}>
            <h4 className="text-xs font-bold text-amber-500 mb-2.5 font-sans">Tailored Optimization Assessment</h4>
            <p className="text-xs leading-relaxed whitespace-pre-wrap">{dynamicAnswer}</p>
            <div className="flex justify-end gap-3 pt-3 border-t border-dashed border-slate-250 dark:border-slate-800 mt-4">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(dynamicAnswer);
                  toast("Copied advice back to clipboard.");
                }}
                className="text-slate-450 hover:text-orange-500 p-1 flex items-center gap-1 text-[11px]"
              >
                <Copy className="h-3.5 w-3.5" /> Copy Custom Advice
              </button>
              <button
                onClick={() => {
                  const newB: BookmarkedAnswer = {
                    id: "dynamic-b-" + Date.now(),
                    date: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit" }),
                    type: "recommendation",
                    title: `Dynamic AI Report: ${customPrompt.substring(0, 30)}...`,
                    text: dynamicAnswer
                  };
                  addBookmark(newB);
                  toast("Saved tailored advice to Favorites!");
                }}
                className="text-slate-450 hover:text-orange-500 p-1 flex items-center gap-1 text-[11px]"
              >
                <FolderPlus className="h-3.5 w-3.5" /> Bookmark Answer
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Grid displays of static cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {standardRecommendations.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className={`p-6 rounded-2xl border flex flex-col justify-between ${
                theme === "dark" ? "bg-slate-900/40 border-slate-850" : "bg-white border-slate-200 shadow-3xs"
              }`}
            >
              <div>
                {/* Header elements */}
                <div className="flex justify-between items-center mb-4 border-b border-dashed border-slate-150 dark:border-slate-850 pb-3">
                  <span className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-widest">
                    {card.category}
                  </span>
                  <span className={`${card.color} p-1.5 rounded-lg bg-slate-950/10 dark:bg-white/5`}>
                    <Icon className="h-4 w-4" />
                  </span>
                </div>

                <h4 className="text-sm font-black text-slate-850 dark:text-white leading-tight">
                  {card.title}
                </h4>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed italic">
                  "{card.desc}"
                </p>

                {/* Bullets lists */}
                <ul className="space-y-2 mt-4 pt-1">
                  {card.bullets.map((b, keyIdx) => (
                    <li key={keyIdx} className="text-xs text-slate-650 dark:text-slate-400 pl-4 relative before:absolute before:left-0 before:top-2 before:w-1.5 before:h-1.5 before:rounded-full before:bg-orange-500/60 leading-relaxed">
                      {b}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Footer controllers */}
              <div className="flex justify-end gap-3 mt-6 pt-3 border-t border-dashed border-slate-100 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => handleCopyRecom(card)}
                  className="text-slate-450 hover:text-orange-500 p-1 flex items-center gap-1 text-[11px] font-medium"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy Entry
                </button>
                <button
                  type="button"
                  onClick={() => handleBookmarkRecom(card)}
                  className="text-slate-450 hover:text-orange-500 p-1 flex items-center gap-1 text-[11px] font-medium"
                >
                  <Bookmark className="h-3.5 w-3.5" /> Pin Recommendation
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
