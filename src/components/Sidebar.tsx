import React from "react";
import { 
  HardHat, 
  MessageSquare, 
  Scale, 
  Calculator, 
  ClipboardList, 
  BookOpen, 
  Sparkles, 
  FileText,
  Menu,
  X,
  History,
  BookmarkCheck
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  theme: "light" | "dark";
}

export default function Sidebar({ activeTab, setActiveTab, isOpen, setIsOpen, theme }: SidebarProps) {
  const menuItems = [
    { id: "home", label: "Home Dashboard", icon: HardHat },
    { id: "chat", label: "AI Advisor Chat", icon: MessageSquare },
    { id: "compare", label: "Material Comparison", icon: Scale },
    { id: "estimator", label: "Cost Estimator", icon: Calculator },
    { id: "checklist", label: "Construction Checklists", icon: ClipboardList },
    { id: "knowledge", label: "Knowledge Base", icon: BookOpen },
    { id: "recommendations", label: "AI Recommendations", icon: Sparkles },
    { id: "report", label: "Report Generator", icon: FileText },
  ];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button 
        id="sidebar-toggle-btn"
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed top-4 left-4 z-50 p-2 rounded-lg md:hidden transition-colors ${
          theme === "dark" 
            ? "bg-slate-800 text-white hover:bg-slate-700" 
            : "bg-white text-slate-800 hover:bg-slate-100 shadow-md"
        }`}
      >
        {isOpen ? <X className="h-6 w-6 text-orange-500" /> : <Menu className="h-6 w-6" />}
      </button>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`fixed top-0 left-0 bottom-0 z-45 w-72 transform md:translate-x-0 transition-transform duration-350 ease-in-out border-r flex flex-col ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } ${
          theme === "dark" 
            ? "bg-slate-900 border-slate-850 text-slate-100" 
            : "bg-slate-900 border-slate-800 text-slate-100" // We'll keep sidebar deep charcoal in light/dark for that professional dark header premium contrast!
        }`}
      >
        {/* Sidebar Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-amber-500 to-orange-500 rounded-lg text-slate-950 shadow-inner">
              <HardHat className="h-6 w-6 text-slate-950" />
            </div>
            <div>
              <h1 className="font-sans font-bold text-lg tracking-tight text-white leading-none">
                AI Advisor
              </h1>
              <span className="font-sans text-[10px] tracking-wider text-orange-400 font-medium uppercase">
                Construction Suite
              </span>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)} 
            className="md:hidden text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sidebar Nav Items */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-tab-${item.id}`}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false); // Close on mobile navigation
                }}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all ${
                  isActive 
                    ? "bg-gradient-to-r from-orange-500/15 via-orange-500/10 to-transparent border-l-4 border-orange-500 text-orange-400 font-semibold"
                    : "text-slate-350 hover:bg-slate-850 hover:text-white"
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? "text-orange-500" : "text-slate-400 group-hover:text-white"}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 text-center">
          <div className="flex items-center justify-center gap-2 text-[11px] text-slate-450 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>GEMINI 3.5 INTELLIGENCE</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1 font-sans">
            Consult qualified engineers before execution.
          </p>
        </div>
      </aside>
    </>
  );
}
