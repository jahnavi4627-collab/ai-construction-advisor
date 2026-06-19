export interface MaterialItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  price: number;
}

export interface BookmarkedAnswer {
  id: string;
  date: string;
  type: "chat" | "comparison" | "recommendation";
  title: string;
  text: string;
}

export interface RecentQuestion {
  id: string;
  date: string;
  question: string;
  answer: string;
}

export interface ComparisonDetail {
  materialA: string;
  materialB: string;
  advantagesA: string[];
  disadvantagesA: string[];
  advantagesB: string[];
  disadvantagesB: string[];
  costComparison: string;
  durability: string;
  maintenance: string;
  bestUseCases: string;
  aiRecommendation: string;
}

export interface EstimatorInsight {
  wastageMyths: string;
  savingsTips: string[];
  materialAlternatives: string[];
  safetyPrecautions: string[];
  structuralWarnings: string;
}

export interface ReportSuggestions {
  projectSuggestions: string[];
  materialRecomendations: string[];
  criticalWarnings: string[];
}

export interface KnowledgeItem {
  category: "Grades" | "Types" | "Components" | "Terminology" | "Safety";
  title: string;
  subtitle?: string;
  description: string;
  bullets?: string[];
}
