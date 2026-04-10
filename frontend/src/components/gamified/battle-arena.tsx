"use client";

import { motion, AnimatePresence } from "framer-motion";
import { AgentAvatar } from "./agent-avatar";
import { MaterialIcon } from "@/components/shell/material-icon";
import { cn } from "@/lib/utils";

interface BattleRound {
  round: number;
  bull: string;
  bear: string;
}

interface BattleArenaProps {
  rounds: BattleRound[];
  winner?: string;
  reasoning?: string;
}

export function BattleArena({ rounds, winner, reasoning }: BattleArenaProps) {
  const totalRounds = Math.max(rounds.length, 3);

  return (
    <div className="space-y-4">
      {/* Arena Header */}
      <div className="bg-surface-container rounded-lg p-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <AgentAvatar icon="trending_up" tone="secondary" confidence={100} size="sm" />
          <div>
            <span className="text-[10px] font-headline font-bold uppercase tracking-widest text-secondary">
              Bull Researcher
            </span>
            <div className="h-1.5 w-20 bg-surface-container-highest rounded-full overflow-hidden mt-1">
              <motion.div
                className="h-full bg-secondary rounded-full"
                initial={{ width: 0 }}
                animate={{
                  width: winner === "bull" ? "100%" : winner === "bear" ? "30%" : "50%",
                }}
                transition={{ duration: 1, delay: 0.3 }}
              />
            </div>
          </div>
        </div>

        {/* Center badge */}
        <div className="flex flex-col items-center">
          <span className="text-[9px] font-headline font-bold uppercase tracking-[0.2em] text-on-surface-variant/50">
            Rounds
          </span>
          <span className="text-xl font-headline font-black text-on-surface tabular-nums">
            {rounds.length}
            <span className="text-on-surface-variant/30">/{totalRounds}</span>
          </span>
        </div>

        <div className="flex items-center gap-4 flex-row-reverse">
          <AgentAvatar icon="trending_down" tone="tertiary" confidence={100} size="sm" />
          <div className="text-right">
            <span className="text-[10px] font-headline font-bold uppercase tracking-widest text-tertiary">
              Bear Researcher
            </span>
            <div className="h-1.5 w-20 bg-surface-container-highest rounded-full overflow-hidden mt-1 ml-auto">
              <motion.div
                className="h-full bg-tertiary rounded-full"
                initial={{ width: 0 }}
                animate={{
                  width: winner === "bear" ? "100%" : winner === "bull" ? "30%" : "50%",
                }}
                transition={{ duration: 1, delay: 0.3 }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Debate Rounds */}
      <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
        <AnimatePresence>
          {rounds.length === 0 && (
            <motion.div
              className="text-center py-10 text-on-surface-variant/40 text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <MaterialIcon icon="swords" size={32} className="mb-2 opacity-30" />
              <p>Awaiting debate rounds…</p>
            </motion.div>
          )}

          {rounds.map((round, i) => (
            <motion.div
              key={round.round}
              className="space-y-2"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              {/* Round label */}
              <div className="flex items-center gap-2 px-2">
                <span className="text-[9px] font-headline font-bold uppercase tracking-[0.15em] text-on-surface-variant/40">
                  Round {round.round}
                </span>
                <div className="flex-1 h-px bg-outline-variant/10" />
              </div>

              {/* Bull message */}
              <div className="flex gap-3 items-start">
                <div className="w-7 h-7 rounded bg-secondary/10 grid place-items-center shrink-0 border border-secondary/20">
                  <MaterialIcon icon="trending_up" className="text-secondary" size={14} />
                </div>
                <div className="flex-1 bg-secondary/5 border border-secondary/10 p-3 rounded-r-lg rounded-bl-lg">
                  <p className="text-[12px] leading-relaxed text-on-surface">{round.bull}</p>
                </div>
              </div>

              {/* Bear message */}
              <div className="flex gap-3 items-start flex-row-reverse">
                <div className="w-7 h-7 rounded bg-tertiary/10 grid place-items-center shrink-0 border border-tertiary/20">
                  <MaterialIcon icon="trending_down" className="text-tertiary" size={14} />
                </div>
                <div className="flex-1 bg-tertiary/5 border border-tertiary/10 p-3 rounded-l-lg rounded-br-lg">
                  <p className="text-[12px] leading-relaxed text-on-surface text-left">{round.bear}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Winner announcement */}
      <AnimatePresence>
        {winner && (
          <motion.div
            className={cn(
              "rounded-lg p-5 border text-center",
              winner === "bull"
                ? "bg-secondary/5 border-secondary/20"
                : "bg-tertiary/5 border-tertiary/20"
            )}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, type: "spring" }}
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <MaterialIcon
                icon="emoji_events"
                className={winner === "bull" ? "text-secondary" : "text-tertiary"}
                size={20}
              />
              <span
                className={cn(
                  "text-[10px] font-headline font-black uppercase tracking-[0.2em]",
                  winner === "bull" ? "text-secondary" : "text-tertiary"
                )}
              >
                {winner === "bull" ? "Bull" : "Bear"} Case Prevails
              </span>
            </div>
            {reasoning && (
              <p className="text-xs text-on-surface-variant mt-2 leading-relaxed max-w-lg mx-auto">
                {reasoning}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
