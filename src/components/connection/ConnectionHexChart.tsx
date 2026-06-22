import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";

import type { InsightTopic } from "@/lib/connectionInsights";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const SIDES = 6;

function vertex(index: number, radius: number) {
  const a = -Math.PI / 2 + (index * 2 * Math.PI) / SIDES;
  return { x: Math.cos(a) * radius, y: Math.sin(a) * radius };
}

function pointsAttr(pts: { x: number; y: number }[]) {
  return pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");
}

type Props = {
  topics: InsightTopic[];
  className?: string;
  /** Much smaller chart (e.g. profile beside status) */
  mini?: boolean;
  /** Smaller chart for tight layouts */
  dense?: boolean;
  /** Wider chart for profile full-width row */
  wide?: boolean;
};

export function ConnectionHexChart({ topics, className, mini, dense, wide }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<InsightTopic | null>(null);

  const R = 92;
  const rLabel = 118;

  const { outerHex, innerPoly, spokes, labels } = useMemo(() => {
    const outer = Array.from({ length: SIDES }, (_, i) => vertex(i, R));
    const inner = Array.from({ length: SIDES }, (_, i) => {
      const t = topics[i];
      const pct = t ? Math.max(0.12, Math.min(1, t.affinity / 100)) : 0.2;
      return vertex(i, R * pct);
    });
    const sp = Array.from({ length: SIDES }, (_, i) => ({
      x1: 0,
      y1: 0,
      x2: outer[i].x,
      y2: outer[i].y,
    }));
    const lab = Array.from({ length: SIDES }, (_, i) => {
      const p = vertex(i, rLabel);
      return { ...p, text: topics[i]?.label ?? `Axis ${i + 1}`, topic: topics[i] };
    });
    return { outerHex: outer, innerPoly: inner, spokes: sp, labels: lab };
  }, [topics, R, rLabel]);

  function openTopic(t: InsightTopic) {
    setActive(t);
    setOpen(true);
  }

  return (
    <>
      <div
        className={cn(
          "relative rounded-xl border border-border/50 bg-card/80 shadow-sm",
          mini ? "overflow-visible flex flex-col h-full min-h-0" : "overflow-hidden",
          mini ? "p-4 sm:p-5" : wide ? "p-5 sm:p-8" : dense ? "p-3 sm:p-4" : "p-6 sm:p-8",
          className,
        )}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(79,70,229,0.12)_0%,_transparent_65%)]" />
        <div
          className={cn(
            "relative z-10 flex flex-col items-center text-center shrink-0",
            mini ? "mb-2" : wide ? "mb-4 sm:mb-5" : dense ? "mb-2" : "mb-4",
          )}
        >
          <h2
            className={cn(
              "font-serif font-semibold text-card-foreground tracking-tight",
              mini ? "text-xs sm:text-sm" : wide ? "text-lg sm:text-xl" : dense ? "text-sm sm:text-base" : "text-lg",
            )}
          >
            Shared affinity map
          </h2>
        </div>

        <div
          className={cn(
            "relative z-10 w-full",
            mini
              ? "flex flex-1 items-center justify-center min-h-[200px] px-1"
              : "mx-auto",
          )}
        >
          <div
            className={cn(
              "relative mx-auto aspect-square w-full",
              mini
                ? "max-w-[min(100%,280px)] sm:max-w-[min(100%,310px)]"
                : wide
                  ? "max-w-[min(100%,520px)] sm:max-w-[min(100%,620px)] md:max-w-[min(100%,720px)]"
                  : dense
                    ? "max-w-[min(100%,200px)] sm:max-w-[220px]"
                    : "max-w-[min(100%,380px)]",
            )}
          >
            <svg viewBox="-130 -130 260 260" className="w-full h-full drop-shadow-md">
            <defs>
              <linearGradient id="hexFill" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgb(99, 102, 241)" stopOpacity="0.55" />
                <stop offset="55%" stopColor="rgb(6, 182, 212)" stopOpacity="0.35" />
                <stop offset="100%" stopColor="rgb(168, 85, 247)" stopOpacity="0.45" />
              </linearGradient>
              <linearGradient id="hexStroke" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="rgb(129, 140, 248)" stopOpacity="0.9" />
                <stop offset="100%" stopColor="rgb(34, 211, 238)" stopOpacity="0.7" />
              </linearGradient>
              <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {spokes.map((s, i) => (
              <line
                key={i}
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                className="stroke-border/60"
                strokeWidth={0.75}
                strokeDasharray="4 6"
              />
            ))}

            <polygon
              points={pointsAttr(outerHex)}
              fill="none"
              className="stroke-primary/35"
              strokeWidth={1.5}
            />

            <motion.polygon
              points={pointsAttr(innerPoly)}
              fill="url(#hexFill)"
              stroke="url(#hexStroke)"
              strokeWidth={1.5}
              filter="url(#softGlow)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            />

            {labels.map((L, i) => {
              const t = L.topic;
              if (!t) return null;
              return (
                <g key={i}>
                  <circle
                    cx={outerHex[i].x}
                    cy={outerHex[i].y}
                    r={mini ? 4 : 5}
                    className="fill-primary/90 stroke-background stroke-[1.5] cursor-pointer hover:fill-primary"
                    onClick={() => openTopic(t)}
                  />
                </g>
              );
            })}
          </svg>

          {labels.map((L, i) => {
            const leftPct = 50 + (L.x / 130) * 50;
            const topPct = 50 + (L.y / 130) * 50;
            return (
              <button
                key={`lbl-${i}`}
                type="button"
                onClick={() => L.topic && openTopic(L.topic)}
                className={cn(
                  "absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-2 py-0.5 font-medium leading-tight text-white shadow-sm transition-colors",
                  "border-indigo-950/80 bg-[#0f2744] hover:bg-[#153559] hover:text-white",
                  mini
                    ? "max-w-[3.5rem] px-1.5 py-0.5 text-[8px] sm:max-w-[4rem] sm:text-[9px]"
                    : wide
                      ? "max-w-[6rem] text-[10px] sm:text-xs"
                      : dense
                        ? "max-w-[4.25rem] text-[9px] sm:text-[10px]"
                        : "max-w-[5.5rem] text-[10px] sm:text-[11px]",
                )}
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              >
                {L.text}
              </button>
            );
          })}
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md border-border/60 bg-card">
          <DialogHeader>
            <DialogTitle className="font-serif">{active?.label ?? "Interest"}</DialogTitle>
            <DialogDescription>
              Pulled from your logged conversations — replace with real NLP later.
            </DialogDescription>
          </DialogHeader>
          <ul className="space-y-3 text-sm text-card-foreground/90">
            {(active?.snippets?.length ? active.snippets : ["No snippets yet — keep logging meetings."]).map(
              (line, idx) => (
                <li
                  key={idx}
                  className="rounded-lg border border-border/40 bg-muted/30 px-3 py-2 leading-relaxed"
                >
                  {line}
                </li>
              ),
            )}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  );
}
