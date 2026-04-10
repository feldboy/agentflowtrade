"use client";

import { useState } from "react";

interface AnalysisInputProps {
  onAnalyze: (ticker: string, date?: string) => void;
  isRunning: boolean;
}

export function AnalysisInput({ onAnalyze, isRunning }: AnalysisInputProps) {
  const [ticker, setTicker] = useState("");
  const [date, setDate] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticker.trim()) return;
    onAnalyze(ticker.trim().toUpperCase(), date || undefined);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface-container-low rounded-lg p-6 space-y-4"
    >
      <div className="space-y-2">
        <label className="text-[10px] font-headline font-bold uppercase tracking-widest text-on-surface-variant">
          Ticker
        </label>
        <input
          value={ticker}
          onChange={(e) => setTicker(e.target.value)}
          placeholder="NVDA"
          disabled={isRunning}
          className="w-full bg-surface-container border-0 px-4 py-3 text-on-surface font-mono text-sm uppercase tracking-wider rounded focus:ring-1 focus:ring-primary outline-none disabled:opacity-50"
        />
      </div>
      <div className="space-y-2">
        <label className="text-[10px] font-headline font-bold uppercase tracking-widest text-on-surface-variant">
          Date (optional)
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          disabled={isRunning}
          className="w-full bg-surface-container border-0 px-4 py-3 text-on-surface font-mono text-sm rounded focus:ring-1 focus:ring-primary outline-none disabled:opacity-50"
        />
      </div>
      <button
        type="submit"
        disabled={isRunning || !ticker.trim()}
        className="w-full h-12 bg-gradient-to-br from-primary to-primary-container text-on-primary font-headline font-black uppercase tracking-widest text-xs rounded shadow-[0_0_15px_rgba(173,198,255,0.25)] hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isRunning ? "Analyzing…" : "Run Analysis"}
      </button>
    </form>
  );
}
