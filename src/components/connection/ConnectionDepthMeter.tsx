import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

type Props = {
  /** 1–10 relationship depth (may blend objective + your check-in) */
  depthLevel: number;
  /** 1–10 objective-only estimate */
  objectiveDepthLevel?: number;
  /** Your latest Log chat rating, if saved */
  userBondRating?: number | null;
  tierLabel?: string;
  variant?: "full" | "compact" | "header";
  dense?: boolean;
  className?: string;
};

function clampLevel(n: number) {
  return Math.min(10, Math.max(1, Math.round(n)));
}

/** Ten equal segments — no staggered heights that repeat mid-scale */
function TenSegments({ level, compact }: { level: number; compact?: boolean }) {
  const w = compact ? "w-1.5" : "w-1";
  const h = compact ? "h-7" : "h-6";
  return (
    <div className={cn("flex gap-0.5 justify-center items-end", compact ? "h-10" : "h-8")} aria-hidden>
      {Array.from({ length: 10 }, (_, i) => (
        <motion.div
          key={i}
          initial={compact ? { opacity: 0.35 } : false}
          animate={{ opacity: 1 }}
          transition={compact ? { delay: i * 0.02 } : undefined}
          className={cn(
            "rounded-full shrink-0",
            w,
            h,
            i < level ? "bg-primary" : "bg-muted-foreground/22",
          )}
        />
      ))}
    </div>
  );
}

export function ConnectionDepthMeter({
  depthLevel,
  objectiveDepthLevel,
  userBondRating,
  tierLabel,
  variant = "full",
  dense,
  className,
}: Props) {
  const level = clampLevel(depthLevel);
  const fillPct = (level / 10) * 100;
  const obj = objectiveDepthLevel != null ? clampLevel(objectiveDepthLevel) : null;
  const showSplit =
    obj != null && typeof userBondRating === "number" && userBondRating >= 1 && userBondRating <= 10;

  const nativeTitle = showSplit
    ? `Relationship depth ${level}/10 — objective ~${obj}/10, your check-in ${userBondRating}/10`
    : `Relationship depth ${level}/10`;

  if (variant === "header") {
    return (
      <div
        className={cn(
          "flex items-center gap-2.5 rounded-xl border border-border/50 bg-muted/20 px-3 py-2 shrink-0",
          className,
        )}
        title={nativeTitle}
      >
        <TenSegments level={level} compact />
        <div className="text-left leading-tight min-w-0">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Depth</p>
          <p className="font-serif font-semibold tabular-nums text-primary text-xl sm:text-2xl leading-none">
            {level}
            <span className="text-muted-foreground text-xs sm:text-sm font-normal"> /10</span>
          </p>
          {tierLabel ? (
            <p className="text-[10px] text-muted-foreground truncate max-w-[7rem]">{tierLabel}</p>
          ) : null}
        </div>
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div
        className={cn("flex flex-col items-stretch gap-1.5 shrink-0 min-w-[4.5rem]", className)}
        title={nativeTitle}
      >
        <span className="text-[9px] uppercase tracking-wide text-muted-foreground text-center">Depth</span>
        <TenSegments level={level} compact />
        <div className="text-center leading-none">
          <span className="text-xs font-semibold tabular-nums text-primary">{level}</span>
          <span className="text-[9px] text-muted-foreground">/10</span>
        </div>
        {tierLabel ? (
          <span className="text-[9px] text-muted-foreground text-center leading-tight line-clamp-2">{tierLabel}</span>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "border border-border/50 bg-card/80 shadow-sm relative overflow-hidden flex flex-col text-left",
        dense ? "rounded-xl px-4 py-5" : "rounded-2xl px-5 py-6 sm:px-6 sm:py-8",
        className,
      )}
      title={nativeTitle}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(99,102,241,0.08)_0%,transparent_55%)]" />

      <div className="relative z-10 flex w-full flex-col gap-4">
        <h2
          className={cn(
            "font-serif font-semibold text-card-foreground tracking-tight",
            dense ? "text-sm" : "text-base sm:text-lg",
          )}
        >
          Relationship depth
        </h2>

        <div className="flex flex-wrap items-end gap-2">
          <span
            className={cn(
              "font-serif font-semibold tabular-nums text-primary leading-none",
              dense ? "text-4xl" : "text-5xl sm:text-6xl",
            )}
          >
            {level}
          </span>
          <span className={cn("text-muted-foreground font-medium pb-1", dense ? "text-sm" : "text-base")}>/ 10</span>
          {tierLabel ? (
            <span
              className={cn(
                "ml-auto rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary",
                dense && "ml-0 mt-1 w-full text-center",
              )}
            >
              {tierLabel}
            </span>
          ) : null}
        </div>

        {showSplit ? (
          <p className="text-[11px] text-muted-foreground leading-snug">
            Objective ~{obj}/10 · Your check-in {userBondRating}/10
          </p>
        ) : null}

        <div
          className={cn(
            "relative rounded-xl bg-muted/80 border border-border/50 overflow-hidden shadow-inner",
            dense ? "h-3" : "h-3.5",
          )}
          role="meter"
          aria-valuenow={level}
          aria-valuemin={1}
          aria-valuemax={10}
          aria-label={`Relationship depth ${level} out of 10`}
        >
          <motion.div
            className="absolute inset-y-0 left-0 rounded-lg bg-gradient-to-r from-primary/90 to-primary"
            initial={{ width: 0 }}
            animate={{ width: `${fillPct}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
        </div>

        <div className="flex justify-between gap-1" aria-hidden>
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              className={cn(
                "flex-1 text-center text-[9px] tabular-nums",
                i < level ? "text-primary font-medium" : "text-muted-foreground/40",
              )}
            >
              {i + 1}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
