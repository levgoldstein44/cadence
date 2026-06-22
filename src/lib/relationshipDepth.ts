/**
 * Heuristic relationship depth (1–10) from data you already store in Cadence.
 * Replaces the old ID-hash "depth" that looked high after a single meeting.
 */

export type RelationshipDepthInput = {
  /** When this person was first saved in Cadence */
  createdAt: Date;
  lastMeetingDate: Date;
  notes: string;
  linkedinUrl?: string | null;
  education?: string | null;
  relationshipType: string;
  /** Chats logged in Cadence (incremented when you save “Log chat” on an existing connection). Minimum 1. */
  chatLogCount?: number;
  /** Optional 1–10 from your latest check-in (Log chat form). Blends gently with the objective estimate. */
  userBondRating?: number | null;
  /** For tests */
  now?: Date;
};

export type RelationshipDepthResult = {
  /** 0–100 smooth score after optional user blend */
  score: number;
  /** 1–10 shown in the UI (blend when you’ve set a check-in rating) */
  level: number;
  /** 1–10 from signals only (notes, tenure, chats logged, etc.) */
  objectiveLevel: number;
  /** Short headline for `level`, e.g. "Growing" */
  tierLabel: string;
  /** Helper when only objective signals are used */
  summaryLine: string;
  /** Copy when a personal check-in rating is blended in */
  summaryLineBlended: string;
  /** Echo of stored rating, if any */
  userBondRating: number | null;
  hasUserBlend: boolean;
};

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}

/** Read depth-related fields stored on `connections.insights` */
export function parseDepthMeta(raw: unknown): { userBondRating: number | null; chatLogCount: number } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { userBondRating: null, chatLogCount: 1 };
  }
  const o = raw as Record<string, unknown>;
  const ur = o.user_bond_rating ?? o.userBondRating;
  const cc = o.chat_log_count ?? o.chatLogCount;

  let userBondRating: number | null = null;
  if (typeof ur === "number" && Number.isFinite(ur)) {
    userBondRating = clamp(Math.round(ur), 1, 10);
  }

  let chatLogCount = 1;
  if (typeof cc === "number" && Number.isFinite(cc) && cc >= 1) {
    chatLogCount = Math.min(500, Math.floor(cc));
  }

  return { userBondRating, chatLogCount };
}

function daysBetween(a: Date, b: Date): number {
  return Math.floor((b.getTime() - a.getTime()) / 86_400_000);
}

function wordCount(s: string): number {
  const t = s.trim();
  if (!t) return 0;
  return t.split(/\s+/).filter(Boolean).length;
}

/** Language that usually signals trust / life beyond pure work updates */
const PERSONAL_SIGNAL =
  /\b(feel|feeling|felt|anxious|worried|excited|grateful|struggl|therapy|mental health|divorc|married|wedding|kid|children|child|parent|mom|dad|mother|father|family|partner|spouse|home|personal|life|faith|religion|believe|values?|scared|loss|grief|proud|honest|vulnerable|trust|dream|birthday|anniversary|health)\b/gi;

function personalSignalStrength(notes: string): number {
  if (!notes.trim()) return 0;
  const m = notes.match(PERSONAL_SIGNAL);
  if (!m) return 0;
  return clamp(m.length * 3.5, 0, 20);
}

function tenurePoints(createdAt: Date, now: Date): number {
  const d = Math.max(0, daysBetween(createdAt, now));
  return clamp((d / 365) * 18, 0, 18);
}

function notesPoints(notes: string): number {
  const w = wordCount(notes);
  return clamp(w * 0.32, 0, 30);
}

function recencyPoints(lastMeeting: Date, now: Date): number {
  const d = daysBetween(lastMeeting, now);
  if (d <= 7) return 8;
  if (d <= 21) return 6;
  if (d <= 45) return 5;
  if (d <= 90) return 3;
  if (d <= 180) return 2;
  return 1;
}

function contextPoints(linkedin?: string | null, education?: string | null): number {
  let p = 0;
  if (linkedin?.trim()) p += 6;
  if (education?.trim()) p += 6;
  return clamp(p, 0, 12);
}

function relationshipIntent(relationshipType: string): number {
  const r = relationshipType.toLowerCase();
  if (r === "mentor" || r === "advisor" || r === "advisee") return 8;
  if (r === "collaborator") return 5;
  if (r === "peer") return 4;
  return 3;
}

/** Extra when first save and last meeting are clearly not the same instant relationship story */
function spanBonus(createdAt: Date, lastMeeting: Date): number {
  const span = Math.max(0, daysBetween(createdAt, lastMeeting));
  if (span <= 1) return 0;
  return clamp(span / 45, 0, 4);
}

/** More chats logged → modest bump (cap so it can’t dominate) */
function meetingCountPoints(chatLogCount: number): number {
  const c = Math.max(1, Math.floor(chatLogCount));
  return clamp((c - 1) * 2.75, 0, 14);
}

function tierLabelForLevel(level: number): string {
  if (level <= 1) return "First touch";
  if (level <= 3) return "Early";
  if (level <= 5) return "Growing";
  if (level <= 7) return "Solid";
  if (level <= 9) return "Deep";
  return "Trusted";
}

function levelFromScore(score: number): number {
  return clamp(Math.round(1 + (score / 100) * 9), 1, 10);
}

export function computeRelationshipDepth(input: RelationshipDepthInput): RelationshipDepthResult {
  const now = input.now ?? new Date();
  const created = input.createdAt;
  const last = input.lastMeetingDate;

  const t = tenurePoints(created, now);
  const n = notesPoints(input.notes);
  const p = personalSignalStrength(input.notes);
  const rp = recencyPoints(last, now);
  const r = input.notes.trim().length < 12 ? rp * 0.35 : rp;
  const c = contextPoints(input.linkedinUrl, input.education);
  const i = relationshipIntent(input.relationshipType);
  const s = spanBonus(created, last);
  const m = meetingCountPoints(input.chatLogCount ?? 1);

  const rawObj = t + n + p + r + c + i + s + m;
  const objectiveScore = clamp(Math.round(rawObj), 0, 100);
  const objectiveLevel = levelFromScore(objectiveScore);

  const rating = input.userBondRating;
  const hasUserBlend = typeof rating === "number" && rating >= 1 && rating <= 10;

  let finalScore = objectiveScore;
  if (hasUserBlend) {
    const userScore = (rating / 10) * 100;
    finalScore = clamp(Math.round(objectiveScore * 0.72 + userScore * 0.28), 0, 100);
  }

  const score = finalScore;
  const level = levelFromScore(finalScore);
  const tierLabel = tierLabelForLevel(level);

  const summaryLine = "";
  const summaryLineBlended = "";

  return {
    score,
    level,
    objectiveLevel,
    tierLabel,
    summaryLine,
    summaryLineBlended,
    userBondRating: hasUserBlend && typeof rating === "number" ? clamp(Math.round(rating), 1, 10) : null,
    hasUserBlend,
  };
}
