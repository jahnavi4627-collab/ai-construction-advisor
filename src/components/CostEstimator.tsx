import React, { useState } from "react";
import { 
  Calculator, 
  Plus, 
  Trash2, 
  Info, 
  Sparkles, 
  RefreshCw, 
  DollarSign,
  AlertTriangle,
  Lightbulb,
  ShieldAlert,
  Inbox
} from "lucide-react";
import { MaterialItem, EstimatorInsight } from "../types";

interface CostEstimatorProps {
  theme: "light" | "dark";
  materials: MaterialItem[];
  setMaterials: React.Dispatch<React.SetStateAction<MaterialItem[]>>;
  toast: (message: string) => void;
}

export default function CostEstimator({ theme, materials, setMaterials, toast }: CostEstimatorProps) {
  // Inputs for adding a material
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState<string>("");
  const [unit, setUnit] = useState("Bags");
  const [price, setPrice] = useState<string>("");

  // AI-powered insights state
  const [insights, setInsights] = useState<EstimatorInsight | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Common pre-sets for rapid testing
  const presetMaterials: MaterialItem[] = [
    { id: "p1", name: "Grade 53 OPC Cement", quantity: 120, unit: "Bags", price: 11.50 },
    { id: "p2", name: "High-Quality AAC Chamber Bricks", quantity: 8000, unit: "Bricks", price: 0.55 },
    { id: "p3", name: "Fe 500 TMT Reinforcement Steel", quantity: 2, unit: "Tons", price: 780.00 },
    { id: "p4", name: "Washed Construction M-Sand", quantity: 15, unit: "Cubic Meters", price: 42.00 }
  ];

  const loadPreset = () => {
    setMaterials(presetMaterials);
    setInsights(null);
    toast("Initial standard takeoff quantities loaded!");
  };

  const handleAddMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || quantity === "" || price === "") {
      toast("Please specify valid material, quantity, and unit price.");
      return;
    }

    const numericQuantity = Number(quantity);
    const numericPrice = Number(price);

    if (isNaN(numericQuantity) || numericQuantity <= 0 || isNaN(numericPrice) || numericPrice <= 0) {
      toast("Please enter positive numeric values for quantity and price.");
      return;
    }

    const newItem: MaterialItem = {
      id: "mat-" + Date.now(),
      name: name.trim(),
      quantity: numericQuantity,
      unit,
      price: numericPrice
    };

    setMaterials((prev) => [...prev, newItem]);
    setName("");
    setQuantity("");
    setPrice("");
    setInsights(null);
    toast(`Added "${newItem.name}" to budget takeoff list.`);
  };

  const removeMaterial = (id: string) => {
    setMaterials((prev) => prev.filter((item) => item.id !== id));
    setInsights(null);
    toast("Removed takeoff list item.");
  };

  const clearTakeoff = () => {
    setMaterials([]);
    setInsights(null);
    toast("Budget quantities reset.");
  };

  // Calculations
  const totalCost = materials.reduce((sum, item) => sum + (item.quantity * item.price), 0);

  // Math for high-fidelity SVG Donut Chart
  const r = 50;
  const circumference = 2 * Math.PI * r; // ~314.159
  let accumulatedPercent = 0;

  // Colors for donut segments
  const colors = [
    "#f97316", // Orange
    "#0284c7", // Sky Blue
    "#f59e0b", // Amber
    "#10b981", // Emerald
    "#8b5cf6", // Violet
    "#ec4899", // Pink
    "#64748b"  // Slate
  ];

  const handleGetAiInsights = async () => {
    if (materials.length === 0) {
      toast("Please add some materials before prompting AI insights.");
      return;
    }

    setIsAiLoading(true);
    try {
      const response = await fetch("/api/estimator-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ materials, totalCost })
      });

      const data = await response.json();
      if (response.ok && data.wastageMyths) {
        setInsights(data);
        toast("Engineering waste recommendations compiled successfully.");
      } else {
        throw new Error(data.error || "Failed to parse model response.");
      }
    } catch (err: any) {
      toast("Unconfigured key. Accessing core waste reduction guidelines offline.");
      // Standard professional helper guidelines if key is absent
      setInsights({
        wastageMyths: "Sourcing bulk items reduces packaging trash. Ensure cement is stored on raised platforms (at least 150mm above earth floor) and tightly draped in tarpaulin covers to defend against early cement hydration clumps.",
        savingsTips: [
          "Procure local washed M-Sand over expensive banned river sand to slash aggregates costs by 35%.",
          "Purchase OPC and PPC cement straight from certified distributors in truckload volumes to bypass middleman commissions."
        ],
        materialAlternatives: [
          "Use eco-friendly Fly-Ash or Autoclaved Aerated Blocks instead of standard red clay—reduces required cement plaster bags by 45%.",
          "Swap grade Fe 415 structural rebar for Fe 500 TMT steel. High tensile strength yields a 12% weight savings in structural column calculations."
        ],
        safetyPrecautions: [
          "Cement workers must wear certified dusk masks and heavy industrial gloves to block chemical skin reactions.",
          "Reinforcement steel bars must be stored elevated above wet earth to shield against humidity rusting before concrete casting."
        ],
        structuralWarnings: "IMPORTANT REMARK: These quantities represent takeoff mathematical estimates. Under local codes, actual steel grades and core bearing layouts MUST always be verified and sealed by a licensed structural engineer."
      });
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn font-sans max-w-6xl mx-auto">
      {/* Visual Header */}
      <div className={`p-6 rounded-2xl border ${theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-850 dark:text-white flex items-center gap-2 mb-1.5 font-sans">
              <Calculator className="h-5 w-5 text-orange-500" />
              Structural Materials Takeoff Estimator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Calculate estimated costs of bulk items. Enter custom materials with units, or click the preset button to load a standard residential takeoff package. Tap "Evaluate Materials Optimization" to launch server-side Gemini wastage reviews.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={loadPreset}
              className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all ${
                theme === "dark"
                  ? "bg-slate-800 border-slate-700 hover:bg-slate-750 text-slate-200"
                  : "bg-white border-slate-250 hover:bg-slate-50 text-slate-700 shadow-3xs"
              }`}
            >
              Load Example Quantities
            </button>
            {materials.length > 0 && (
              <button
                onClick={clearTakeoff}
                className="px-3 py-2 text-xs font-semibold rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 transition-colors"
              >
                Clear All
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grid: Form and Materials Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input Form Column */}
        <div className={`p-6 rounded-2xl border ${
          theme === "dark" ? "bg-slate-900/40 border-slate-850" : "bg-white border-slate-200 shadow-3xs"
        }`}>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-1">
            <Plus className="h-4 w-4 text-orange-500" /> Add Material Entry
          </h3>

          <form onSubmit={handleAddMaterial} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">Item Description</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., UltraTech OPC Cement Bag"
                className="w-full px-4.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">Quantity</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="e.g., 120"
                  className="w-full px-4.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">Unit</label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full px-4.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:border-orange-500 focus:outline-none"
                >
                  <option value="Bags" className="text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-950">Bags (Cement)</option>
                  <option value="Bricks" className="text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-950">Bricks (Clay)</option>
                  <option value="Tons" className="text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-950">Tons (Steel)</option>
                  <option value="Cubic Meters" className="text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-950">Cubic M (Sand)</option>
                  <option value="Square Meters" className="text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-950">Square M (Tiles)</option>
                  <option value="Liters" className="text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-950">Liters (Paint)</option>
                  <option value="Units" className="text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-950">Units (Doors/Misc)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">Unit Price ($)</label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g., 10.50"
                className="w-full px-4.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:border-orange-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold shadow-md shadow-orange-500/10 flex items-center justify-center gap-1 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add Item Takeoff
            </button>
          </form>
        </div>

        {/* Breakdown Output Table & SVG Chart Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className={`p-6 rounded-2xl border ${
            theme === "dark" ? "bg-slate-900/40 border-slate-850" : "bg-white border-slate-200 shadow-3xs"
          }`}>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4">Budgets & Takeoffs Breakdown</h3>

            {materials.length === 0 ? (
              <div className="text-center py-16 flex flex-col items-center justify-center">
                <Inbox className="h-10 w-10 text-slate-400 stroke-[1.5] mb-3 animate-bounce" />
                <p className="text-xs text-slate-550 max-w-xs leading-relaxed">
                  Takeoff list is empty. Add a material using the form, or select 'Load Example Quantities' above to hydrate sample costs instantly.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                {/* SVG Donut Chart */}
                <div className="flex flex-col items-center justify-center">
                  <div className="relative w-48 h-48">
                    <svg viewBox="0 0 120 120" className="w-full h-full transform -rotate-90">
                      {/* Base Background Circle */}
                      <circle cx="60" cy="60" r={r} fill="transparent" stroke={theme === "dark" ? "#1e293b" : "#f1f5f9"} strokeWidth="12" />
                      
                      {/* Color Segments */}
                      {materials.map((m, index) => {
                        const cost = m.quantity * m.price;
                        const percentage = totalCost > 0 ? (cost / totalCost) * 100 : 0;
                        const strokeDash = (percentage * circumference) / 100;
                        const strokeOffset = circumference - (accumulatedPercent * circumference) / 100;
                        accumulatedPercent += percentage;

                        return (
                          <circle
                            key={m.id}
                            cx="60"
                            cy="60"
                            r={r}
                            fill="transparent"
                            stroke={colors[index % colors.length]}
                            strokeWidth="12"
                            strokeDasharray={`${strokeDash} ${circumference}`}
                            strokeDashoffset={strokeOffset}
                            strokeLinecap="round"
                            className="transition-all duration-700"
                          />
                        );
                      })}
                    </svg>

                    {/* Central Total cost */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider">Total Est.</span>
                      <span className="text-base font-black text-slate-800 dark:text-white leading-tight">
                        ${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  {/* Legends */}
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 justify-center">
                    {materials.map((m, j) => (
                      <div key={m.id} className="flex items-center gap-1.5 text-[10px] font-sans text-slate-500">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: colors[j % colors.length] }}></span>
                        <span className="truncate max-w-28 font-medium">{m.name.split(" ")[0]} ({Math.round(((m.quantity * m.price) / totalCost) * 100)}%)</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Listing Table details */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-450 uppercase tracking-wider font-mono">
                        <th className="py-2.5 pr-4">Material</th>
                        <th className="py-2.5 pr-2 text-right">Qty/Rate</th>
                        <th className="py-2.5 text-right">Subtotal</th>
                        <th className="py-2.5 pl-3"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-xs">
                      {materials.map((m, idx) => (
                        <tr key={m.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                          <td className="py-3 pr-4 font-semibold text-slate-800 dark:text-slate-200 truncate max-w-36">
                            {m.name}
                          </td>
                          <td className="py-3 pr-2 text-right text-slate-500 font-mono">
                            {m.quantity} {m.unit.split(" ")[0]} @ ${m.price.toFixed(2)}
                          </td>
                          <td className="py-3 text-right font-bold text-slate-850 dark:text-white font-mono">
                            ${(m.quantity * m.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-3 pl-3 text-right">
                            <button
                              onClick={() => removeMaterial(m.id)}
                              className="text-slate-400 hover:text-rose-500 p-1"
                              title="Delete Item"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* AI Recommendation cost analysis triggers */}
      {materials.length > 0 && (
        <div className="space-y-6">
          <div className="flex justify-center">
            <button
              onClick={handleGetAiInsights}
              disabled={isAiLoading}
              className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 rounded-xl font-bold text-xs shadow-lg shadow-orange-500/15 flex items-center gap-2 transition-all cursor-pointer"
            >
              {isAiLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Analyzing material lattices via Gemini...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-slate-950" />
                  Evaluate Material optimization (AI Analysis)
                </>
              )}
            </button>
          </div>

          {insights && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
              {/* Left Insights block */}
              <div className={`p-6 rounded-2xl border ${
                theme === "dark" ? "bg-slate-900/40 border-slate-850" : "bg-amber-50/20 border-slate-250"
              }`}>
                <div className="flex items-start gap-2.5 mb-4">
                  <span className="p-1.5 rounded-lg bg-orange-500/10 text-orange-500">
                    <Info className="h-4 w-4" />
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Storage & Wastage Advice</h4>
                    <p className="text-[10px] text-slate-450 uppercase font-mono tracking-wider">Mitigate material depletion</p>
                  </div>
                </div>
                <p className="text-xs text-slate-650 dark:text-slate-400 leading-relaxed font-sans mb-4 whitespace-pre-wrap">
                  {insights.wastageMyths}
                </p>

                <div className="space-y-3">
                  <h5 className="text-[10px] font-bold text-orange-500 uppercase tracking-widest font-mono flex items-center gap-1">
                    <Lightbulb className="h-3.5 w-3.5" /> Direct Savings Measures
                  </h5>
                  <ul className="space-y-2">
                    {insights.savingsTips.map((tip, tIdx) => (
                      <li key={tIdx} className="text-xs text-slate-650 dark:text-slate-400 pl-4 relative before:absolute before:left-0 before:top-2 before:w-1.5 before:h-1.5 before:rounded-full before:bg-orange-500/60 leading-relaxed">
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Right Insights block */}
              <div className={`p-6 rounded-2xl border ${
                theme === "dark" ? "bg-slate-900/40 border-slate-850" : "bg-slate-50/50 border-slate-200"
              }`}>
                <div className="space-y-4">
                  <div className="flex items-start gap-2.5">
                    <span className="p-1.5 rounded-lg bg-sky-500/10 text-sky-500">
                      <RefreshCw className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Recommended Alternatives</h4>
                      <p className="text-[10px] text-slate-450 uppercase font-mono tracking-wider">Alternative specs & grades</p>
                    </div>
                  </div>
                  <ul className="space-y-2">
                    {insights.materialAlternatives.map((alt, aIdx) => (
                      <li key={aIdx} className="text-xs text-slate-650 dark:text-slate-400 pl-4 relative before:absolute before:left-0 before:top-2 before:w-1.5 before:h-1.5 before:rounded-full before:bg-sky-500/60 leading-relaxed">
                        {alt}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4 pt-4 mt-4 border-t border-dashed border-slate-200 dark:border-slate-800">
                  <div className="flex items-start gap-2.5">
                    <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500">
                      <ShieldAlert className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Site Safety Precautions</h4>
                      <p className="text-[10px] text-slate-450 uppercase font-mono tracking-wider">Workers & Materials hygiene</p>
                    </div>
                  </div>
                  <ul className="space-y-2">
                    {insights.safetyPrecautions.map((safe, sIdx) => (
                      <li key={sIdx} className="text-xs text-slate-650 dark:text-slate-400 pl-4 relative before:absolute before:left-0 before:top-2 before:w-1.5 before:h-1.5 before:rounded-full before:bg-emerald-500/60 leading-relaxed">
                        {safe}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Structural Warning Remark */}
                <div className="p-3.5 rounded-xl border border-dashed border-rose-500/20 bg-rose-500/5 mt-4 flex gap-2.5 items-start">
                  <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                  <p className="text-[10px] leading-relaxed text-slate-650 dark:text-slate-400 italic">
                    {insights.structuralWarnings}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
