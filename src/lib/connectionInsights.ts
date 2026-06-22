import { extractFromMeetingNotes } from "@/lib/notesTopicSignals";
import { computeRelationshipDepth, type RelationshipDepthInput } from "@/lib/relationshipDepth";

export type InsightTopic = {
  key: string;
  label: string;
  /** 0–100 — pull toward this axis on the affinity hex */
  affinity: number;
  snippets?: string[];
};

export type ConnectionInsightsPayload = {
  topics?: InsightTopic[];
  /** 0–100 — objective connection depth */
  depthScore?: number;
  /** Label for what “depth” measures (shown in UI) */
  depthMetricLabel?: string;
};

export type ResolvedConnectionInsights = {
  topics: InsightTopic[];
  /** 0–100 internal blend (charts / future use) */
  depthScore: number;
  /** 1–10 relationship depth shown in the UI (includes optional check-in blend) */
  depthLevel: number;
  /** 1–10 objective-only (before your “how close it feels” rating) */
  objectiveDepthLevel: number;
  /** Latest saved check-in rating from Log chat, if any */
  userBondRating: number | null;
  /** e.g. "Growing" */
  depthTierLabel: string;
  depthMetricLabel: string;
};

export type { RelationshipDepthInput } from "@/lib/relationshipDepth";
export { parseDepthMeta } from "@/lib/relationshipDepth";

function applyMeetingNotesToTopics(topics: InsightTopic[], meetingNotes?: string | null): InsightTopic[] {
  const n = meetingNotes?.trim();
  if (!n) return topics;

  const { affinities, snippetsByKey } = extractFromMeetingNotes(n);

  return topics.map((t) => {
    const signal = affinities[t.key];
    if (signal == null) return t;

    const blended = Math.round(clamp(0.38 * t.affinity + 0.62 * signal, 14, 100));
    const fromNotes = snippetsByKey[t.key];

    return {
      ...t,
      affinity: blended,
      snippets:
        fromNotes?.length && fromNotes.length > 0
          ? [...fromNotes, ...(t.snippets ?? []).slice(0, 1)]
          : t.snippets,
    };
  });
}

const HEX_COUNT = 6;

function hashToUnit(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return (h % 1000) / 1000;
}

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}

const AVI_TOPICS: Omit<InsightTopic, "affinity">[] = [
  {
    key: "music",
    label: "Music",
    snippets: [
      "Compared playlists — both into live jazz and neo-soul.",
      "They mentioned learning piano again next year.",
    ],
  },
  {
    key: "dance",
    label: "Dance",
    snippets: ["Talked about a fusion workshop downtown.", "Shared favorite studios for weekend classes."],
  },
  {
    key: "jewishness",
    label: "Jewish life",
    snippets: ["Holiday plans overlapped — discussed community events.", "Compared notes on traditions growing up."],
  },
  {
    key: "fitness",
    label: "Working out",
    snippets: ["Training blocks — morning runs vs gym splits.", "Swapped apps for tracking lifts."],
  },
  {
    key: "work",
    label: "Work",
    snippets: ["Aligned on roadmap priorities for Q3.", "They intro’d you to someone on their GTM team."],
  },
  {
    key: "family",
    label: "Family",
    snippets: ["Kids’ schedules came up — similar daycare juggling.", "Sibling traveling overseas this summer."],
  },
];

const DEFAULT_TOPIC_BLUEPRINT: Omit<InsightTopic, "affinity">[] = [
  {
    key: "work",
    label: "Work",
    snippets: ["Career arc and current role priorities.", "Introduced a mutual on LinkedIn."],
  },
  {
    key: "family",
    label: "Family",
    snippets: ["Talked about parents visiting.", "Kids / siblings briefly came up."],
  },
  {
    key: "fitness",
    label: "Fitness",
    snippets: ["Morning routine vs gym cadence.", "Training for a casual 5K."],
  },
  {
    key: "creative",
    label: "Creative",
    snippets: ["Side projects and hobbies outside work.", "Books or films you both recommend."],
  },
  {
    key: "community",
    label: "Community",
    snippets: ["Volunteering or local groups.", "Conference / meetup overlap."],
  },
  {
    key: "growth",
    label: "Growth",
    snippets: ["Skills you’re both leveling up.", "Coaching or mentorship themes."],
  },
];

function blueprintForName(name: string): Omit<InsightTopic, "affinity">[] {
  const n = name.trim().toLowerCase();
  if (n.includes("avi")) return AVI_TOPICS;
  return DEFAULT_TOPIC_BLUEPRINT;
}

function affinitiesForId(id: string): number[] {
  const u = hashToUnit(id);
  const out: number[] = [];
  for (let i = 0; i < HEX_COUNT; i++) {
    const t = (u + i * 0.17) % 1;
    out.push(Math.round(42 + t * 53));
  }
  return out;
}

export function parseInsightsPayload(raw: unknown): Partial<ConnectionInsightsPayload> {
  if (!raw || typeof raw !== "object") return {};
  const o = raw as Record<string, unknown>;
  const topics = o.topics;
  const depthScore = o.depthScore ?? o.depth_score;
  const depthMetricLabel = o.depthMetricLabel ?? o.depth_metric_label;

  let parsedTopics: InsightTopic[] | undefined;
  if (Array.isArray(topics)) {
    parsedTopics = topics
      .map((t): InsightTopic | null => {
        if (!t || typeof t !== "object") return null;
        const x = t as Record<string, unknown>;
        const key = String(x.key ?? "");
        const label = String(x.label ?? x.key ?? "");
        const aff = Number(x.affinity ?? x.score ?? 50);
        const snippets = Array.isArray(x.snippets)
          ? x.snippets.map((s) => String(s)).filter(Boolean)
          : undefined;
        if (!label) return null;
        return {
          key: key || label.toLowerCase().replace(/\s+/g, "_"),
          label,
          affinity: clamp(Number.isFinite(aff) ? aff : 50, 0, 100),
          snippets,
        };
      })
      .filter((x): x is InsightTopic => x !== null);
  }

  const ds =
    typeof depthScore === "number" && Number.isFinite(depthScore)
      ? clamp(depthScore, 0, 100)
      : undefined;

  const label =
    typeof depthMetricLabel === "string" && depthMetricLabel.trim()
      ? depthMetricLabel.trim()
      : undefined;

  return {
    topics: parsedTopics,
    depthScore: ds,
    depthMetricLabel: label,
  };
}

export function resolveConnectionInsights(
  connectionId: string,
  displayName: string,
  stored?: unknown,
  _depthScoreColumn?: number | null,
  meetingNotes?: string | null,
  relationshipDepthInput?: RelationshipDepthInput | null,
): ResolvedConnectionInsights {
  const fromDb = parseInsightsPayload(stored);
  const blueprint = blueprintForName(displayName);
  const fallbackAff = affinitiesForId(connectionId);

  let topics: InsightTopic[];

  if (fromDb.topics && fromDb.topics.length >= HEX_COUNT) {
    topics = fromDb.topics.slice(0, HEX_COUNT).map((t) => ({
      ...t,
      affinity: clamp(t.affinity, 0, 100),
      snippets: t.snippets?.length ? t.snippets : [`Signals tied to “${t.label}” will surface here.`],
    }));
  } else {
    topics = blueprint.map((b, i) => ({
      ...b,
      affinity: fallbackAff[i] ?? 55,
      snippets: b.snippets ?? [],
    }));

    if (fromDb.topics && fromDb.topics.length > 0) {
      const byKey = new Map(fromDb.topics.map((t) => [t.key, t]));
      topics = topics.map((t, i) => {
        const hit = byKey.get(t.key) ?? fromDb.topics![i];
        if (!hit) return t;
        return {
          ...t,
          label: hit.label || t.label,
          affinity: clamp(hit.affinity, 0, 100),
          snippets: hit.snippets?.length ? hit.snippets : t.snippets,
        };
      });
    }
  }

  if (topics.length !== HEX_COUNT) {
    topics = topics.slice(0, HEX_COUNT);
    while (topics.length < HEX_COUNT) {
      topics.push({
        key: `axis_${topics.length}`,
        label: "Interest",
        affinity: 50,
        snippets: ["Add notes from your conversations to populate this axis."],
      });
    }
  }

  const curatedHex = !!(fromDb.topics && fromDb.topics.length >= HEX_COUNT);
  if (!curatedHex) {
    topics = applyMeetingNotesToTopics(topics, meetingNotes);
  }

  let depthScore: number;
  let depthLevel: number;
  let depthTierLabel: string;
  let depthMetricLabel: string;

  let objectiveDepthLevel: number;
  let userBondRating: number | null;

  if (relationshipDepthInput) {
    const d = computeRelationshipDepth(relationshipDepthInput);
    depthScore = d.score;
    depthLevel = d.level;
    objectiveDepthLevel = d.objectiveLevel;
    userBondRating = d.userBondRating;
    depthTierLabel = d.tierLabel;
    depthMetricLabel = d.hasUserBlend ? d.summaryLineBlended : d.summaryLine;
  } else {
    depthScore = 12;
    depthLevel = 2;
    objectiveDepthLevel = 2;
    userBondRating = null;
    depthTierLabel = "Early";
    depthMetricLabel = fromDb.depthMetricLabel ?? "";
  }

  depthScore = clamp(depthScore, 0, 100);
  depthLevel = clamp(depthLevel, 1, 10);
  objectiveDepthLevel = clamp(objectiveDepthLevel, 1, 10);

  return {
    topics,
    depthScore,
    depthLevel,
    objectiveDepthLevel,
    userBondRating,
    depthTierLabel,
    depthMetricLabel,
  };
}
