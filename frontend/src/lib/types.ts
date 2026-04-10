export interface AnalystReport {
  agent: string;
  signal?: string;
  confidence?: number;
  summary?: string;
  key_indicators?: Record<string, unknown>;
  risks?: string[];
}

export type AgentEvent =
  | { event: "pipeline_started"; ticker: string; date: string | null }
  | { event: "analyst_complete"; agent: string; report: string | AnalystReport }
  | { event: "debate_round"; round: number; bull: string; bear: string }
  | { event: "debate_winner"; winner: string; reasoning: string }
  | { event: "risk_review"; report: string }
  | {
      event: "final_decision";
      decision: string;
      elapsed_ms: number;
    }
  | { event: "error"; message: string };

export type AgentRole =
  | "market"
  | "sentiment"
  | "news"
  | "fundamentals"
  | "bull_researcher"
  | "bear_researcher"
  | "trader"
  | "risk"
  | "fund_manager";

export const ROLE_COLORS: Record<string, string> = {
  market: "bg-blue-100 text-blue-800",
  sentiment: "bg-blue-100 text-blue-800",
  news: "bg-blue-100 text-blue-800",
  fundamentals: "bg-blue-100 text-blue-800",
  bull_researcher: "bg-green-100 text-green-800",
  bear_researcher: "bg-red-100 text-red-800",
  trader: "bg-emerald-100 text-emerald-800",
  risk: "bg-orange-100 text-orange-800",
  fund_manager: "bg-amber-100 text-amber-800",
};

export interface PortfolioData {
  cash: number;
  total_value: number;
  positions: {
    asset: string;
    quantity: number;
    avg_entry_price: number;
    current_price: number | null;
    pnl: number | null;
    status: string;
  }[];
}

export interface AnalysisState {
  sessionId: string | null;
  isRunning: boolean;
  events: AgentEvent[];
  error: string | null;
}
