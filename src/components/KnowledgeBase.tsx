import React, { useState } from "react";
import { 
  BookOpen, 
  Search, 
  Copy, 
  Check, 
  HelpCircle,
  Tag,
  ArrowRight
} from "lucide-react";
import { KnowledgeItem } from "../types";

interface KnowledgeBaseProps {
  theme: "light" | "dark";
  toast: (message: string) => void;
}

export default function KnowledgeBase({ theme, toast }: KnowledgeBaseProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // High-fidelity construction corpus
  const rawData: KnowledgeItem[] = [
    {
      category: "Grades",
      title: "M20 Concrete Nominal Mix Ratio",
      subtitle: "Comp compressive strength: 20 N/mm² @ 28 Days",
      description: "M20 is the default minimum grade of structural concrete specified for basic RCC (Reinforced Cement Concrete) works like slabs, rafters, and low-load beams in residential architectures.",
      bullets: [
        "Nominal Mix Ratio: 1 : 1.5 : 3 (1 part Cement, 1.5 parts Sand, 3 parts aggregate Stone Crushed).",
        "Average Volume of water per bag: 25 - 30 Liters.",
        "Comp compressive strength after 7 days: ~13.5 N/mm²."
      ]
    },
    {
      category: "Grades",
      title: "M25 High-Strength Concrete Mix",
      subtitle: "Comp compressive strength: 25 N/mm² @ 28 Days",
      description: "M25 concrete is specified for rigorous structural column foundations and beams under high transverse loads or severe environmental weathering.",
      bullets: [
        "Nominal Mix Ratio: 1 : 1 : 2 (1 part Cement, 1 part Sand, 2 parts aggregate Stone Crushed).",
        "Water cement ratio typically stands at 0.40 - 0.45.",
        "Crucial for heavy bearing floor pillars and subsolid foundations."
      ]
    },
    {
      category: "Grades",
      title: "Fe 500 TMT Steel Reinforcement",
      subtitle: "Standard grade for seismic and heavy layouts",
      description: "Fe 500 TMT (Thermo-Mechanically Treated) steel represents the sweet spot between structural tension yield strength and percentage ductility. Highly suitable for general concrete rebar grids.",
      bullets: [
        "Tensile Yield Strength: Minimum 500 N/mm².",
        "Excellent bendability and weldability on site without joint cracks.",
        "Outer tempered layer resists rust; inner ferrite core cushions seismic oscillations."
      ]
    },
    {
      category: "Grades",
      title: "Fe 550 Extra High Strength Steel",
      subtitle: "Ideal for high-rises and deep vaults",
      description: "Fe 550 yields ultra-high tensile capacities, optimized for heavily loaded multi-story pillars or industrial spans, cutting down overall rebar tonnage requirements.",
      bullets: [
        "Tensile Yield Strength: Minimum 550 N/mm².",
        "Reduces layout steel congestion in joints, speeding up concrete pour flows.",
        "Demands certified bend operators to avoid stress fractures during hook turns."
      ]
    },
    {
      category: "Types",
      title: "OPC (Ordinary Portland Cement)",
      subtitle: "Available in Grades 43 and 53",
      description: "Ordinary Portland Cement sets rapidly, generating substantial heat during early chemical hydration. Excellent for columns and fast formwork stripping.",
      bullets: [
        "Grade 53 is used for structural columns, beams where 28-day cure is 53 MPa.",
        "Fast initial hardening speeds up construction workflows.",
        "Not ideal for massive dam slabs or soils with hostile chemical sulfates."
      ]
    },
    {
      category: "Types",
      title: "PPC (Portland Pozzolana Cement)",
      subtitle: "Eco-friendly pozzolanic cement variety",
      description: "PPC is mixed with siliceous fly-ash materials. It results in a highly dense, chemical-resistant lattice with minimal concrete voids. Excellent for plasters.",
      bullets: [
        "Lower heat of hydration virtually eliminates early concrete temperature cracks.",
        "Shields steel reinforcement bars against rust dampness and ground carbonation.",
        "Sets slower than OPC; demands continuous wet-curing for 10-14 days."
      ]
    },
    {
      category: "Terminology",
      title: "Plinth Level Damping",
      subtitle: "Ground level moisture barrier boundary",
      description: "The Plinth Level is the horizontal intersection floor plane situated between the raw ground soil and the finished masonry building. Installing a Plinth Beam protects the superstructure.",
      bullets: [
        "Seals moisture from climbing masonry wall bricks via capillary action.",
        "Ties all columns together, preventing base settlement cracks.",
        "Height is typically kept at least 450mm above street drainage to prevent storm flood seeps."
      ]
    },
    {
      category: "Terminology",
      title: "Concrete Water Curing",
      subtitle: "Hydration strength booster control",
      description: "Curing maintains humidity and dampness on the surface of freshly poured concrete. This enables continuous hydration chemical reactions between cement grains and water.",
      bullets: [
        "Premature drying cuts final compressive structural strength by up to 50%.",
        "Slabs require water pondings (mini brick dams) for 7 to 10 days.",
        "Horizontal walls are cured by wrapping continuously wet hessian bags."
      ]
    },
    {
      category: "Terminology",
      title: "RCC (Reinforced Concrete)",
      subtitle: "Strength-balanced composite matrix",
      description: "Reinforced Cement Concrete integrates normal concrete (great at compression, terrible at tension) with steel rebars (incredible at tension, weak at buckling).",
      bullets: [
        "Concrete guards internal steel from fire, oxygen, and acidic weathering.",
        "Steel anchors take up high stretching bending loads under heavy trusses.",
        "Demands minimum cover margins (e.g. 40mm for columns) of concrete surrounding rebar."
      ]
    },
    {
      category: "Components",
      title: "Structural Columns & Footings",
      subtitle: "Primary vertical load transmission route",
      description: "Footing pads distribute vertical structural loads directly from columns onto the underlying soil. Columns act in heavy vertical compression.",
      bullets: [
        "Footing depth must plunge below weak topsoil layers to reach hard bearing strata.",
        "Footing sizes are calculated directly from soil load capacity surveys.",
        "Columns under extreme lateral loads must feature rigorous lateral steel stirrups."
      ]
    },
    {
      category: "Safety",
      title: "Certified PPE Protocols",
      subtitle: "Onsite worker hygiene boundaries",
      description: "Personal Protective Equipment is non-negotiable. Major construction sites enforce mandatory yellow card rules for violation of basic gear parameters.",
      bullets: [
        "HardHat: Defends skull columns from falling tools or concrete lumps.",
        "Steel-Toe Boot: Shield from sharp reinforcement wire scrap or heavy dropping blocks.",
        "High-Dust Mask: Blocks fine silica and dry cement dust from breathing passageways."
      ]
    },
    {
      category: "Safety",
      title: "Scaffold & Fall Protection",
      subtitle: "Height safety margins",
      description: "Falls are the leading root cause of injury on building sites. Secure wooden or metal scaffolding platforms are mandatory for any tasks elevated over 1.8m.",
      bullets: [
        "Scaffold planks must support at least 4x their maximum designed worker load.",
        "Safety harnesses must hook into dedicated independent structural anchor cables.",
        "Install secure toe-boards along floor lines to block tool drop incidents."
      ]
    }
  ];

  // Filtering based on search query AND category tabs
  const filteredData = rawData.filter((item) => {
    const matchesSearch = 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.bullets || []).some((b) => b.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = 
      selectedFilter === "All" || 
      (selectedFilter === "Grades" && item.category === "Grades") ||
      (selectedFilter === "Types" && item.category === "Types") ||
      (selectedFilter === "Terminology" && item.category === "Terminology") ||
      (selectedFilter === "Components" && item.category === "Components") ||
      (selectedFilter === "Safety" && item.category === "Safety");

    return matchesSearch && matchesCategory;
  });

  const handleCopyCode = (item: KnowledgeItem, id: string) => {
    const txt = `${item.title} (${item.subtitle || ''}):
${item.description}
${(item.bullets || []).map(b => `- ${b}`).join("\n")}`;
    navigator.clipboard.writeText(txt);
    setCopiedId(id);
    toast("Copied lexicon entry to clipboard.");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const categoriesList = ["All", "Grades", "Types", "Terminology", "Components", "Safety"];

  return (
    <div className="space-y-8 animate-fadeIn font-sans max-w-5xl mx-auto">
      {/* Top Search bar */}
      <div className={`p-6 rounded-2xl border ${theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-850 dark:text-white flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-orange-500" />
              Civil Engineering Reference Sheets
            </h2>
            <p className="text-xs text-slate-550 dark:text-slate-400">
              Instantly search through Concrete Mix Ratios, OPC specifications, TMT rebar bending parameters, plinth waterproofing norms, and safety gear guides.
            </p>
          </div>

          {/* Core Input Search box */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search grades, cement, safety..."
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-xs focus:border-orange-500 focus:outline-none placeholder-slate-400 text-slate-850 dark:text-slate-100"
            />
          </div>
        </div>
      </div>

      {/* Category Selection Tags */}
      <div className="flex flex-wrap gap-2 pb-1 border-b border-dashed border-slate-250 dark:border-slate-800">
        {categoriesList.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedFilter(cat)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
              selectedFilter === cat 
                ? "bg-orange-500/10 border border-orange-500 text-orange-500 font-bold" 
                : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-850 border border-transparent"
            }`}
          >
            <Tag className="h-3 w-3" />
            {cat === "All" ? "All References" : cat}
          </button>
        ))}
      </div>

      {/* Grid List output */}
      {filteredData.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/5 dark:bg-slate-950/20 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
          <BookOpen className="h-8 w-8 text-slate-400 stroke-[1.5] mb-2 mx-auto" />
          <p className="text-xs text-slate-500 dark:text-slate-400">No matching construction terminologies found in search index.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredData.map((item, idx) => {
            const currentId = `knowledge-${idx}`;
            return (
              <div
                key={idx}
                className={`p-5 rounded-2xl border flex flex-col justify-between hover:border-slate-350 dark:hover:border-slate-700 transition-all ${
                  theme === "dark" ? "bg-slate-900/40 border-slate-850" : "bg-white border-slate-200 shadow-3xs"
                }`}
              >
                <div>
                  <div className="flex justify-between items-center gap-2 mb-3.5">
                    <span className="text-[9px] font-mono font-bold tracking-wider px-2 py-0.5 rounded-lg bg-orange-500/10 text-orange-500 uppercase">
                      {item.category}
                    </span>
                    <button
                      onClick={() => handleCopyCode(item, currentId)}
                      className="text-slate-400 hover:text-orange-500 p-1 flex items-center gap-1 text-[10px]"
                      title="Copy Reference definition"
                    >
                      {copiedId === currentId ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                      Copy
                    </button>
                  </div>

                  <h3 className="font-sans font-black text-sm md:text-base text-slate-850 dark:text-white leading-tight">
                    {item.title}
                  </h3>
                  <span className="text-[10px] text-slate-400 font-mono italic block mt-1">
                    {item.subtitle}
                  </span>

                  <p className="text-xs text-slate-550 dark:text-slate-400 mt-3 leading-relaxed">
                    {item.description}
                  </p>

                  {item.bullets && item.bullets.length > 0 && (
                    <div className="mt-4 space-y-1.5 pt-3 border-t border-dashed border-slate-100 dark:border-slate-850">
                      {item.bullets.map((b, n) => (
                        <div key={n} className="flex gap-2 items-start text-xs text-slate-650 dark:text-slate-400">
                          <ArrowRight className="h-3 w-3 text-orange-400 shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{b}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
