import React, { useMemo, useState } from "react";
import { Link } from "wouter";
import { addMonths, format } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  buildPulseEventsForMonth,
  getMonthGridDays,
  groupEventsByDayKey,
  isInDisplayedMonth,
  isToday,
  type PulseConnectionInput,
} from "@/lib/relationshipCalendarDates";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const MAX_LABELS_PER_CELL = 2;

export function RelationshipPulseCalendar({
  connections,
  profileHrefPrefix,
}: {
  connections: PulseConnectionInput[];
  profileHrefPrefix: "/connections" | "/mock/connections";
}) {
  const today = useMemo(() => new Date(), []);
  const [visibleMonth, setVisibleMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));

  const events = useMemo(
    () => buildPulseEventsForMonth(connections, visibleMonth),
    [connections, visibleMonth],
  );

  const byDay = useMemo(() => groupEventsByDayKey(events), [events]);
  const gridDays = useMemo(() => getMonthGridDays(visibleMonth), [visibleMonth]);

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl sm:text-2xl font-serif font-semibold tracking-tight text-white">Calendar</h2>

        <div
          className="inline-flex items-center self-center rounded-md border border-white/20 bg-background sm:self-auto"
          role="group"
          aria-label="Change month"
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-7 shrink-0 rounded-none rounded-l-md border-0 p-0 text-white hover:bg-white/10 hover:text-white"
            aria-label="Previous month"
            onClick={() => setVisibleMonth((d) => addMonths(d, -1))}
          >
            <ChevronLeft className="size-4 text-white" strokeWidth={2.25} />
          </Button>
          <span className="flex min-w-0 items-center justify-center px-0.5 text-sm font-semibold tabular-nums text-white whitespace-nowrap">
            {format(visibleMonth, "MMMM yyyy")}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-7 shrink-0 rounded-none rounded-r-md border-0 p-0 text-white hover:bg-white/10 hover:text-white"
            aria-label="Next month"
            onClick={() => setVisibleMonth((d) => addMonths(d, 1))}
          >
            <ChevronRight className="size-4 text-white" strokeWidth={2.25} />
          </Button>
        </div>
      </div>

      <div className="rounded-lg bg-white p-px overflow-hidden">
        <div className="border-b-2 border-white bg-white">
          <div className="grid grid-cols-7 gap-px bg-white">
            {WEEKDAYS.map((d) => (
              <div
                key={d}
                className="bg-background px-1 py-2 sm:py-2.5 text-center text-[11px] sm:text-xs font-medium uppercase tracking-wide text-foreground/75"
              >
                {d}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-7 gap-px bg-white">
          {gridDays.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const dayEvents = byDay.get(key) ?? [];
            const inMonth = isInDisplayedMonth(day, visibleMonth);
            const todayCell = isToday(day, today);
            const visibleEvents = dayEvents.slice(0, MAX_LABELS_PER_CELL);
            const overflow = dayEvents.length - visibleEvents.length;

            return (
              <div
                key={key}
                className={[
                  "relative flex min-h-[72px] sm:min-h-[80px] flex-col bg-background p-1.5 sm:p-2 min-w-0",
                  !inMonth ? "opacity-45" : "",
                  todayCell ? "ring-1 ring-inset ring-white/70" : "",
                ].join(" ")}
              >
                <span
                  className={[
                    "text-xs font-semibold tabular-nums shrink-0",
                    inMonth ? "text-foreground" : "text-muted-foreground",
                  ].join(" ")}
                >
                  {format(day, "d")}
                </span>
                {dayEvents.length > 0 ? (
                  <div className="mt-1 flex min-h-0 flex-1 flex-col gap-1 min-w-0">
                    {visibleEvents.map((ev, idx) => (
                      <Link
                        key={`${key}-${ev.connectionId}-${idx}-${ev.kind}`}
                        href={`${profileHrefPrefix}/${ev.connectionId}`}
                        title={ev.title}
                        className="block w-full rounded-sm border border-yellow-400/70 bg-yellow-500/90 px-1 py-0.5 text-[8px] sm:text-[9px] leading-[1.25] font-medium text-white shadow-sm line-clamp-2 break-words transition-colors hover:bg-yellow-500 hover:border-yellow-300"
                      >
                        {ev.title}
                      </Link>
                    ))}
                    {overflow > 0 ? (
                      <span className="inline-flex w-fit items-center rounded-sm border border-yellow-400/70 bg-yellow-500/90 px-1 py-0.5 text-[7px] sm:text-[8px] font-semibold tabular-nums text-white leading-none">
                        +{overflow}
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
