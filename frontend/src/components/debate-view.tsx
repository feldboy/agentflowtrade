"use client";

import { MaterialIcon } from "@/components/shell/material-icon";

interface DebateViewProps {
  rounds: { round: number; bull: string; bear: string }[];
  winner?: string;
  reasoning?: string;
}

export function DebateView({ rounds, winner, reasoning }: DebateViewProps) {
  return (
    <section className="bg-surface-container-low rounded-lg overflow-hidden">
      <div className="bg-surface-container p-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <MaterialIcon icon="forum" className="text-primary" />
          <h2 className="font-headline font-bold text-base uppercase tracking-tight">
            Debate Arena
          </h2>
        </div>
        {winner && (
          <span className="px-4 py-1.5 bg-secondary/10 border border-secondary/20 rounded-full text-[10px] font-headline font-bold text-secondary uppercase tracking-widest">
            Verdict: {winner.charAt(0).toUpperCase() + winner.slice(1)} Case Preferred
          </span>
        )}
      </div>

      <div className="p-6 space-y-6 max-h-[600px] overflow-y-auto">
        {rounds.length === 0 && (
          <p className="text-sm text-on-surface-variant text-center py-8">
            Debate rounds will stream in here…
          </p>
        )}

        {rounds.map((round) => (
          <div key={round.round} className="space-y-6">
            {/* Bull */}
            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 rounded bg-secondary/15 grid place-items-center shrink-0 border border-secondary/30">
                <MaterialIcon icon="trending_up" className="text-secondary" size={20} />
              </div>
              <div className="flex-1 space-y-2">
                <span className="font-headline font-bold text-[10px] text-secondary uppercase tracking-wider">
                  Bull Researcher · Round {round.round}
                </span>
                <div className="bg-surface-container-highest p-4 rounded-r-xl rounded-bl-xl border-l-2 border-secondary">
                  <p className="text-sm leading-relaxed text-on-surface whitespace-pre-wrap">
                    {round.bull}
                  </p>
                </div>
              </div>
            </div>

            {/* Bear */}
            <div className="flex gap-4 items-start flex-row-reverse text-right">
              <div className="w-10 h-10 rounded bg-tertiary/15 grid place-items-center shrink-0 border border-tertiary/30">
                <MaterialIcon icon="trending_down" className="text-tertiary" size={20} />
              </div>
              <div className="flex-1 space-y-2">
                <span className="font-headline font-bold text-[10px] text-tertiary uppercase tracking-wider">
                  Bear Researcher · Round {round.round}
                </span>
                <div className="bg-surface-container-highest p-4 rounded-l-xl rounded-br-xl border-r-2 border-tertiary">
                  <p className="text-sm leading-relaxed text-on-surface whitespace-pre-wrap text-left">
                    {round.bear}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}

        {reasoning && (
          <>
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center px-8">
                <div className="w-full border-t border-outline-variant/30" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-surface-container-low px-4 text-[10px] font-headline font-black text-primary uppercase tracking-[0.2em]">
                  Facilitator Synthesis
                </span>
              </div>
            </div>
            <div className="bg-primary/5 border border-primary/15 p-6 rounded-lg flex items-start gap-4">
              <MaterialIcon icon="gavel" className="text-primary" />
              <p className="text-xs text-on-surface-variant leading-relaxed whitespace-pre-wrap">
                {reasoning}
              </p>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
