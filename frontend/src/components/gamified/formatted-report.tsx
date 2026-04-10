"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { MaterialIcon } from "@/components/shell/material-icon";
import { cn } from "@/lib/utils";

interface FormattedReportProps {
  content: string;
  className?: string;
}

interface ParsedBlock {
  type: "heading" | "subheading" | "paragraph" | "bullet" | "numbered" | "bold-lead" | "key-value";
  level?: number;
  text: string;
  boldPrefix?: string;
}

function parseReportContent(raw: string): ParsedBlock[] {
  const lines = raw.split("\n");
  const blocks: ParsedBlock[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // H3 headings: ### 1. Rating: Buy
    const h3Match = line.match(/^###\s*\d*\.?\s*(.*)/);
    if (h3Match) {
      blocks.push({ type: "subheading", level: 3, text: h3Match[1].trim() });
      continue;
    }

    // H2 headings: ## Something
    const h2Match = line.match(/^##\s+(.*)/);
    if (h2Match) {
      blocks.push({ type: "heading", level: 2, text: h2Match[1].trim() });
      continue;
    }

    // H1 headings: # Something
    const h1Match = line.match(/^#\s+(.*)/);
    if (h1Match) {
      blocks.push({ type: "heading", level: 1, text: h1Match[1].trim() });
      continue;
    }

    // Numbered list: 1. Something or 1. **Bold**: text
    const numberedMatch = line.match(/^\d+\.\s+\*\*(.*?)\*\*[:\s]*(.*)/);
    if (numberedMatch) {
      blocks.push({
        type: "numbered",
        boldPrefix: numberedMatch[1],
        text: numberedMatch[2].trim(),
      });
      continue;
    }

    // Regular numbered list: 1. Something
    const numberedPlain = line.match(/^\d+\.\s+(.*)/);
    if (numberedPlain) {
      blocks.push({ type: "numbered", text: numberedPlain[1].trim() });
      continue;
    }

    // Bullet with bold prefix: * **Key**: value or - **Key**: value
    const bulletBold = line.match(/^[*\-]\s+\*\*(.*?)\*\*[:\s]*(.*)/);
    if (bulletBold) {
      blocks.push({
        type: "key-value",
        boldPrefix: bulletBold[1],
        text: bulletBold[2].trim(),
      });
      continue;
    }

    // Regular bullet: * text or - text
    const bulletMatch = line.match(/^[*\-]\s+(.*)/);
    if (bulletMatch) {
      blocks.push({ type: "bullet", text: bulletMatch[1].trim() });
      continue;
    }

    // Bold lead paragraph: **Something:** rest of text
    const boldLeadMatch = line.match(/^\*\*(.*?)\*\*[:\s]*(.*)/);
    if (boldLeadMatch && boldLeadMatch[2].length > 0) {
      blocks.push({
        type: "bold-lead",
        boldPrefix: boldLeadMatch[1],
        text: boldLeadMatch[2].trim(),
      });
      continue;
    }

    // Regular paragraph
    blocks.push({ type: "paragraph", text: line });
  }

  return blocks;
}

/** Renders inline **bold** and *italic* markers */
function renderInlineMarkdown(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    // Bold: **text**
    const boldMatch = remaining.match(/\*\*(.*?)\*\*/);
    if (boldMatch && boldMatch.index !== undefined) {
      if (boldMatch.index > 0) {
        parts.push(remaining.slice(0, boldMatch.index));
      }
      parts.push(
        <strong key={`b${key++}`} className="text-on-surface font-semibold">
          {boldMatch[1]}
        </strong>
      );
      remaining = remaining.slice(boldMatch.index + boldMatch[0].length);
      continue;
    }

    // Italic: *text*
    const italicMatch = remaining.match(/\*(.*?)\*/);
    if (italicMatch && italicMatch.index !== undefined) {
      if (italicMatch.index > 0) {
        parts.push(remaining.slice(0, italicMatch.index));
      }
      parts.push(
        <em key={`i${key++}`} className="text-on-surface-variant italic">
          {italicMatch[1]}
        </em>
      );
      remaining = remaining.slice(italicMatch.index + italicMatch[0].length);
      continue;
    }

    // No more matches
    parts.push(remaining);
    break;
  }

  return <>{parts}</>;
}

export function FormattedReport({ content, className }: FormattedReportProps) {
  const blocks = useMemo(() => parseReportContent(content), [content]);

  if (blocks.length === 0) {
    return (
      <pre className="text-[11px] font-mono text-on-surface-variant bg-surface-container p-3 rounded overflow-auto max-h-52 whitespace-pre-wrap leading-relaxed">
        {content}
      </pre>
    );
  }

  return (
    <div className={cn("space-y-3 max-h-[500px] overflow-y-auto pr-1", className)}>
      {blocks.map((block, i) => {
        switch (block.type) {
          case "heading":
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-center gap-2 pt-3 first:pt-0"
              >
                <div className="h-px flex-1 max-w-[16px] bg-primary/30" />
                <h3 className="text-[13px] font-headline font-black uppercase tracking-wider text-primary">
                  {renderInlineMarkdown(block.text)}
                </h3>
                <div className="h-px flex-1 bg-primary/10" />
              </motion.div>
            );

          case "subheading":
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="pt-2 first:pt-0"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-secondary shrink-0" />
                  <h4 className="text-[12px] font-headline font-bold text-on-surface tracking-wide">
                    {renderInlineMarkdown(block.text)}
                  </h4>
                </div>
              </motion.div>
            );

          case "key-value":
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex gap-3 items-start pl-3"
              >
                <MaterialIcon
                  icon="chevron_right"
                  size={14}
                  className="text-primary/60 shrink-0 mt-px"
                />
                <div className="text-[12px] leading-relaxed">
                  <span className="inline-flex items-center gap-1 text-on-surface font-semibold bg-primary/8 px-1.5 py-0.5 rounded text-[11px]">
                    {block.boldPrefix}
                  </span>
                  {block.text && (
                    <span className="text-on-surface-variant ml-1.5">
                      {renderInlineMarkdown(block.text)}
                    </span>
                  )}
                </div>
              </motion.div>
            );

          case "numbered":
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex gap-3 items-start pl-2"
              >
                <div className="w-5 h-5 rounded bg-surface-container-highest grid place-items-center shrink-0 mt-px">
                  <span className="text-[9px] font-mono font-bold text-on-surface-variant">
                    {i + 1}
                  </span>
                </div>
                <div className="text-[12px] leading-relaxed text-on-surface-variant">
                  {block.boldPrefix && (
                    <span className="text-on-surface font-semibold mr-1">
                      {block.boldPrefix}:
                    </span>
                  )}
                  {renderInlineMarkdown(block.text)}
                </div>
              </motion.div>
            );

          case "bullet":
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex gap-2.5 items-start pl-3"
              >
                <div className="w-1 h-1 rounded-full bg-on-surface-variant/30 shrink-0 mt-[7px]" />
                <p className="text-[12px] leading-relaxed text-on-surface-variant">
                  {renderInlineMarkdown(block.text)}
                </p>
              </motion.div>
            );

          case "bold-lead":
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="bg-surface-container/60 rounded-lg p-3 border-l-2 border-primary/30"
              >
                <p className="text-[12px] leading-relaxed">
                  <span className="text-on-surface font-bold">{block.boldPrefix}: </span>
                  <span className="text-on-surface-variant">
                    {renderInlineMarkdown(block.text)}
                  </span>
                </p>
              </motion.div>
            );

          case "paragraph":
          default:
            return (
              <motion.p
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="text-[12px] leading-relaxed text-on-surface-variant"
              >
                {renderInlineMarkdown(block.text)}
              </motion.p>
            );
        }
      })}
    </div>
  );
}
