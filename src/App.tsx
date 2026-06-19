import React, { useState, useEffect } from "react";
import { 
  X, 
  MapPin, 
  User, 
  Sparkles, 
  Bookmark, 
  Trash2, 
  Check, 
  AlertCircle 
} from "lucide-react";
import { MaterialItem, BookmarkedAnswer, RecentQuestion } from "./types";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import ChatBot from "./components/ChatBot";
import MaterialCompare from "./components/MaterialCompare";
import CostEstimator from "./components/CostEstimator";
import Checklists from "./components/Checklists";
import KnowledgeBase from "./components/KnowledgeBase";
import Recommendations from "./components/Recommendations";
import ReportGenerator from "./components/ReportGenerator";

// Initial standard presets to populate the estimator on first startup
const initialTakeoffs: MaterialItem[] = [
  { id: "mat-init-1", name: "Ordinary Portland Cement (53-Grade)", quantity: 120, unit: "Bags", price: 11.50 },
  { id: "mat-init-2", name: "Autoclaved Aerated (AAC) Blocks", quantity: 8000, unit: "Bricks", price: 0.55 },
  { id: "mat-init-3", name: "Reinforcement Steel (Fe 500 TMT)", quantity: 2, unit: "Tons", price: 780.00 },
  { id: "mat-init-4", name: "Washed Construction M-Sand", quantity: 15, unit: "Cubic Meters", price: 42.00 }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("home");
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Stored States with local storage hydration
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [savedChecklists, setSavedChecklists] = useState<Record<string, string[]>>({});
  const [bookmarks, setBookmarks] = useState<BookmarkedAnswer[]>([]);
  const [recentQuestions, setRecentQuestions] = useState<RecentQuestion[]>([]);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Trigger floating feedback Toast
  const triggerToast = (message: string) => {
    setToastMessage(message);
    const timeout = setTimeout(() => {
      setToastMessage(null);
    }, 3500);
    return () => clearTimeout(timeout);
  };

  // Run Hydration on startup
  useEffect(() => {
    // 1. Theme Configuration
    const cachedTheme = localStorage.getItem("advisor_theme") as "light" | "dark" | null;
    if (cachedTheme) {
      setTheme(cachedTheme);
    } else {
      setTheme("dark"); // Default theme is dark as requested for engineering suite premium vibe
    }

    // 2. Materials Takeoff Database
    const cachedMaterials = localStorage.getItem("advisor_materials");
    if (cachedMaterials) {
      setMaterials(JSON.parse(cachedMaterials));
    } else {
      setMaterials(initialTakeoffs); // Pre-load standard quantities requested in prompt
    }

    // 3. Saved Site Checklists
    const cachedChecklists = localStorage.getItem("advisor_checklists");
    if (cachedChecklists) {
      setSavedChecklists(JSON.parse(cachedChecklists));
    } else {
      // Warm welcome checklist tick
      setSavedChecklists({
        "Site Preparation": [
          "Acquire necessary building permits and municipality approvals",
          "Clear all existing trees, brush, roots, and loose topsoil"
        ]
      });
    }

    // 4. Stored Bookmarks / Favorites
    const cachedBookmarks = localStorage.getItem("advisor_bookmarks");
    if (cachedBookmarks) {
      setBookmarks(JSON.parse(cachedBookmarks));
    }

    // 5. Stored Recent Questions History
    const cachedHistory = localStorage.getItem("advisor_history");
    if (cachedHistory) {
      setRecentQuestions(JSON.parse(cachedHistory));
    }
  }, []);

  // Persist Materials on edit
  useEffect(() => {
    localStorage.setItem("advisor_materials", JSON.stringify(materials));
  }, [materials]);

  // Persist bookmarks
  const addBookmark = (b: BookmarkedAnswer) => {
    setBookmarks((prev) => {
      const updated = [...prev, b];
      localStorage.setItem("advisor_bookmarks", JSON.stringify(updated));
      return updated;
    });
  };

  const removeBookmark = (id: string) => {
    setBookmarks((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      localStorage.setItem("advisor_bookmarks", JSON.stringify(updated));
      return updated;
    });
  };

  // Clear Bookmarks completely
  const clearBookmarks = () => {
    setBookmarks([]);
    localStorage.removeItem("advisor_bookmarks");
  };

  // Persist history questions
  const addRecentQuestion = (q: RecentQuestion) => {
    setRecentQuestions((prev) => {
      const updated = [q, ...prev].slice(0, 20); // Keep only last 20 questions
      localStorage.setItem("advisor_history", JSON.stringify(updated));
      return updated;
    });
  };

  const clearHistory = () => {
    setRecentQuestions([]);
    localStorage.removeItem("advisor_history");
  };

  // Calculate master progress metrics for checklists across 10 categories
  const checklistTotalCount = 50; // Total milestone list across categories
  const checklistCompletedCount = Object.values(savedChecklists).reduce<number>((sum, current) => sum + (current as string[]).length, 0);
  const checklistProgressPct = (checklistCompletedCount / checklistTotalCount) * 100;

  const totalCost = materials.reduce((sum, item) => sum + (item.quantity * item.price), 0);

  // Render correct active tab layout
  const renderCurrentTab = () => {
    switch (activeTab) {
      case "home":
        return (
          <Dashboard 
            setActiveTab={setActiveTab} 
            itemsCount={materials.length} 
            totalCost={totalCost} 
            checklistProgressPct={checklistProgressPct} 
            bookmarksCount={bookmarks.length}
            theme={theme}
          />
        );
      case "chat":
        return (
          <ChatBot 
            theme={theme} 
            addBookmark={addBookmark} 
            bookmarks={bookmarks} 
            addRecentQuestion={addRecentQuestion} 
            toast={triggerToast}
          />
        );
      case "compare":
        return (
          <MaterialCompare 
            theme={theme} 
            addBookmark={addBookmark} 
            bookmarks={bookmarks} 
            toast={triggerToast}
          />
        );
      case "estimator":
        return (
          <CostEstimator 
            theme={theme} 
            materials={materials} 
            setMaterials={setMaterials} 
            toast={triggerToast}
          />
        );
      case "checklist":
        return (
          <Checklists 
            theme={theme} 
            savedChecklists={savedChecklists} 
            setSavedChecklists={setSavedChecklists} 
            toast={triggerToast}
          />
        );
      case "knowledge":
        return (
          <KnowledgeBase 
            theme={theme} 
            toast={triggerToast}
          />
        );
      case "recommendations":
        return (
          <Recommendations 
            theme={theme} 
            addBookmark={addBookmark} 
            bookmarks={bookmarks} 
            toast={triggerToast}
          />
        );
      case "report":
        return (
          <ReportGenerator 
            theme={theme} 
            materials={materials} 
            checklistCompletedCount={checklistCompletedCount} 
            checklistTotalCount={checklistTotalCount} 
            checklistProgressPct={checklistProgressPct}
            toast={triggerToast}
            setActiveTab={setActiveTab}
          />
        );
      default:
        return <div>Section not found.</div>;
    }
  };

  return (
    <div className={`min-h-screen flex transition-colors overflow-x-hidden ${
      theme === "dark" ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-800"
    }`}>
      {/* 1. Sidebar Nav */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen} 
        theme={theme}
      />

      {/* 2. Main Content Boundary */}
      <div className="flex-1 flex flex-col md:pl-72 min-w-0">
        <Header 
          activeTab={activeTab} 
          theme={theme} 
          setTheme={(t) => {
            setTheme(t);
            localStorage.setItem("advisor_theme", t);
          }} 
          bookmarks={bookmarks}
          removeBookmark={removeBookmark}
          recentQuestions={recentQuestions}
          clearHistory={clearHistory}
          toast={triggerToast}
        />

        {/* Dynamic Inner Panel Viewport */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {renderCurrentTab()}
        </main>
      </div>

      {/* 3. Floating User Toast Popup */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-slate-800 dark:bg-slate-950 text-white px-4.5 py-4.5 rounded-2xl shadow-xl flex items-center gap-3 animate-slideIn max-w-sm font-sans text-xs select-none">
          <div className="p-1.5 bg-orange-500/10 text-orange-500 rounded-lg">
            <Sparkles className="h-4 w-4 text-orange-500 animate-pulse" />
          </div>
          <p className="font-semibold text-slate-200">{toastMessage}</p>
        </div>
      )}
    </div>
  );
}
