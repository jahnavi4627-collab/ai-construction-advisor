import React, { useState, useEffect } from "react";
import { 
  Sun, 
  Moon, 
  Bookmark, 
  History, 
  Clock, 
  Copy, 
  Trash2,
  X,
  Search,
  Check
} from "lucide-react";
import { BookmarkedAnswer, RecentQuestion } from "../types";

interface HeaderProps {
  activeTab: string;
  theme: "light" | "dark";
  setTheme: (theme: "light" | "dark") => void;
  bookmarks: BookmarkedAnswer[];
  removeBookmark: (id: string) => void;
  recentQuestions: RecentQuestion[];
  clearHistory: () => void;
  toast: (message: string) => void;
}

export default function Header({ 
  activeTab, 
  theme, 
  setTheme, 
  bookmarks, 
  removeBookmark, 
  recentQuestions, 
  clearHistory,
  toast
}: HeaderProps) {
  const [time, setTime] = useState("");
  const [isFavOpen, setIsFavOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Sync client time clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString("en-US", { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const getBreadcrumb = () => {
    switch (activeTab) {
      case "home": return { parent: "Advisor Main", current: "Home Dashboard" };
      case "chat": return { parent: "AI Core", current: "AI Assistant Chat" };
      case "compare": return { parent: "Materials Engineering", current: "Material Comparison Matrix" };
      case "estimator": return { parent: "Quantity Takeoff", current: "Material Cost Estimator" };
      case "checklist": return { parent: "Operations", current: "Site Construction Checklists" };
      case "knowledge": return { parent: "Reference Sheets", current: "Construction Knowledge Base" };
      case "recommendations": return { parent: "AI Core", current: "AI Recommendation Hub" };
      case "report": return { parent: "Publishing", current: "Professional Project Report" };
      default: return { parent: "Advisor Suite", current: "Suite Menu" };
    }
  };

  const breadcrumb = getBreadcrumb();

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast("Copied context directly to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <>
      <header className={`h-16 px-6 md:px-8 border-b flex items-center justify-between sticky top-0 z-30 transition-colors ${
        theme === "dark" 
          ? "bg-slate-900/90 border-slate-800 text-slate-100 backdrop-blur-md" 
          : "bg-white/90 border-slate-200 text-slate-800 backdrop-blur-md shadow-sm"
      }`}>
        {/* Title and Breadcrumbs */}
        <div className="flex flex-col justify-center ml-10 md:ml-0">
          <div className="flex items-center gap-1 text-[10px] md:text-xs font-mono text-slate-500">
            <span>{breadcrumb.parent}</span>
            <span>/</span>
            <span className="text-orange-500 font-medium">{breadcrumb.current}</span>
          </div>
          <h2 className="font-sans font-bold text-sm md:text-base tracking-tight truncate max-w-xs md:max-w-none">
            {breadcrumb.current}
          </h2>
        </div>

        {/* Global Action Bar */}
        <div className="flex items-center gap-2 md:gap-4">
          {/* Dynamic UTC Clock in Header */}
          <div className={`hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono text-xs ${
            theme === "dark" ? "bg-slate-950/60 border-slate-800 text-slate-400" : "bg-slate-50 border-slate-200 text-slate-600"
          }`}>
            <Clock className="h-3.5 w-3.5 text-slate-400 animate-pulse" />
            <span>LOCAL: {time || "00:00:00"}</span>
          </div>

          {/* Bookmarks Folder Selector */}
          <button
            onClick={() => setIsFavOpen(true)}
            className={`p-2 rounded-lg border relative transition-colors ${
              theme === "dark" 
                ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700" 
                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 focus:bg-slate-100"
            }`}
            title="Bookmarked / Favorite AI Responses"
          >
            <Bookmark className="h-4 w-4" />
            {bookmarks.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 text-white rounded-full text-[9px] flex items-center justify-center font-bold">
                {bookmarks.length}
              </span>
            )}
          </button>

          {/* Recent History Button */}
          <button
            onClick={() => setIsHistoryOpen(true)}
            className={`p-2 rounded-lg border relative transition-colors ${
              theme === "dark" 
                ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700" 
                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
            title="Chat History Room"
          >
            <History className="h-4 w-4" />
            {recentQuestions.length > 0 && (
              <span className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-orange-500 rounded-full"></span>
            )}
          </button>

          {/* Dark / Light Toggle */}
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className={`p-2 rounded-lg border transition-colors ${
              theme === "dark" 
                ? "bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700" 
                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
            title="Change Visual Theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Global Pinned Favorites Side Drawer */}
      {isFavOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden font-sans">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity" onClick={() => setIsFavOpen(false)} />
          <div className={`absolute inset-y-0 right-0 max-w-md w-full border-l shadow-2xl flex flex-col transition-all transform ${
            theme === "dark" ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-850"
          }`}>
            <div className={`p-6 border-b flex items-center justify-between ${theme === "dark" ? "border-slate-800" : "border-slate-100"}`}>
              <div className="flex items-center gap-2">
                <Bookmark className="h-5 w-5 text-orange-500 fill-orange-500/20" />
                <h3 className="text-base font-bold">Saved Favorites & Bookmarks</h3>
              </div>
              <button onClick={() => setIsFavOpen(false)} className="text-slate-400 hover:text-orange-500 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {bookmarks.length === 0 ? (
                <div className="text-center py-12 flex flex-col items-center justify-center">
                  <Bookmark className="h-10 w-10 text-slate-400 stroke-[1.5] mb-3" />
                  <p className="text-xs text-slate-550 max-w-xs leading-relaxed">
                    No bookmarked advice yet. Browse the Chat Assistant or Material Comparison sheets to save useful recommendations.
                  </p>
                </div>
              ) : (
                bookmarks.map((bookmark) => (
                  <div key={bookmark.id} className={`p-4 rounded-xl border relative group ${
                    theme === "dark" ? "bg-slate-950/60 border-slate-800 hover:border-slate-700" : "bg-slate-50/70 border-slate-200 hover:border-slate-300"
                  }`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider bg-orange-500/10 text-orange-500 px-2 py-0.5 rounded-md font-semibold">
                        {bookmark.type}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {bookmark.date}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-150 mb-1.5 leading-tight">
                      {bookmark.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-4 leading-relaxed whitespace-pre-wrap">
                      {bookmark.text}
                    </p>
                    <div className="mt-3 pt-2.5 border-t border-dashed border-slate-250 dark:border-slate-800 flex justify-end gap-3 opacity-90 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleCopy(bookmark.text, bookmark.id)} 
                        className="text-slate-450 hover:text-orange-500 p-1 flex items-center gap-1 text-[11px] font-medium"
                      >
                        {copiedId === bookmark.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        Copy response
                      </button>
                      <button 
                        onClick={() => {
                          removeBookmark(bookmark.id);
                          toast("Removed bookmarked content.");
                        }} 
                        className="text-slate-450 hover:text-rose-500 p-1 flex items-center gap-1 text-[11px] font-medium"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Global Questions History Drawer */}
      {isHistoryOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden font-sans">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity" onClick={() => setIsHistoryOpen(false)} />
          <div className={`absolute inset-y-0 right-0 max-w-md w-full border-l shadow-2xl flex flex-col transition-all transform ${
            theme === "dark" ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-850"
          }`}>
            <div className={`p-6 border-b flex items-center justify-between ${theme === "dark" ? "border-slate-800" : "border-slate-100"}`}>
              <div className="flex items-center gap-2">
                <History className="h-5 w-5 text-orange-500" />
                <h3 className="text-base font-bold">Recent Questions History</h3>
              </div>
              <button onClick={() => setIsHistoryOpen(false)} className="text-slate-400 hover:text-orange-500 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {recentQuestions.length === 0 ? (
                <div className="text-center py-12 flex flex-col items-center justify-center">
                  <History className="h-10 w-10 text-slate-400 stroke-[1.5] mb-3 animate-pulse" />
                  <p className="text-xs text-slate-550 max-w-xs leading-relaxed">
                    No search queries logged yet. Chat with the AI advisor to establish a recent search room history.
                  </p>
                </div>
              ) : (
                recentQuestions.map((q) => (
                  <div key={q.id} className={`p-4 rounded-xl border text-left ${
                    theme === "dark" ? "bg-slate-950/60 border-slate-800" : "bg-slate-50/70 border-slate-200"
                  }`}>
                    <div className="flex justify-between items-center gap-2 text-[10px] font-mono text-slate-400 mb-1.5">
                      <span>USER SEARCH</span>
                      <span>{q.date}</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-150 mb-1.5 line-clamp-1">
                      "{q.question}"
                    </p>
                    <p className="text-xs text-slate-650 dark:text-slate-450 line-clamp-2">
                      {q.answer}
                    </p>
                  </div>
                ))
              )}
            </div>

            {recentQuestions.length > 0 && (
              <div className={`p-4 border-t ${theme === "dark" ? "border-slate-800 bg-slate-950/40" : "border-slate-100 bg-slate-50/40"}`}>
                <button
                  onClick={() => {
                    clearHistory();
                    toast("Cleared consultation search logs.");
                  }}
                  className="w-full py-2.5 text-xs font-semibold rounded-lg bg-rose-500/10 hover:bg-rose-500/25 text-rose-500 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Question Logs
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
