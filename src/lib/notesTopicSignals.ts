/**
 * Lightweight signal extraction from meeting notes (no external LLM).
 * Replace or augment with an API route + OpenAI later for richer semantics.
 */

export type NotesTopicExtraction = {
  /** Per topic key: blended target affinity when notes contain signals */
  affinities: Partial<Record<string, number>>;
  /** Evidence lines pulled from the notes for UI snippets */
  snippetsByKey: Partial<Record<string, string[]>>;
};

/** Order matches keys used in connectionInsights blueprints */
const TOPIC_PATTERNS: Record<string, RegExp[]> = {
  music: [
    /\b(music|musical|musician|song|songs|album|spotify|playlist|concert|gig|jazz|soul|neo-?soul|band|piano|guitar|drums|singing)\b/gi,
  ],
  dance: [/\b(dance|dancing|dancer|choreo|studio|ballet|hip\s*-?\s*hop|fusion)\b/gi],
  jewishness: [
    /\b(jewish|judaism|hebrew|shabbat|shabbos|synagogue|temple|passover|pesach|hanukkah|chanukah|rosh\s+hashanah|yom\s+kippur|torah|kosher|birthright|israel)\b/gi,
  ],
  fitness: [
    /\b(gym|work\s*out|workout|lifting|weights|run|running|trainer|peloton|crossfit|marathon|5k|cardio|fitness|training|steps)\b/gi,
  ],
  work: [
    /\b(work|job|role|office|team|manager|report|company|startup|linkedin|career|promotion|roadmap|sales|gtm|engineering|product|meeting)\b/gi,
  ],
  family: [
    /\b(family|kids|children|parent|mom|mother|dad|father|sibling|brother|sister|wife|husband|partner|spouse|baby|daycare)\b/gi,
  ],
  creative: [
    /\b(book|books|read(ing)?|film|movie|show|art|design|photo|writing|podcast|museum|fiction)\b/gi,
  ],
  community: [
    /\b(community|volunteer|nonprofit|meetup|church|mosque|club|organization|board|fundraiser)\b/gi,
  ],
  growth: [
    /\b(learn|learning|course|class|degree|mba|coach|mentor|skill|skills|growth|habit|therapy)\b/gi,
  ],
};

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 6);
}

function countPatternHits(text: string, patterns: RegExp[]): number {
  let hits = 0;
  for (const re of patterns) {
    const flags = re.flags.includes("g") ? re.flags : `${re.flags}g`;
    const g = new RegExp(re.source, flags);
    const m = text.match(g);
    if (m) hits += m.length;
  }
  return hits;
}

function sentenceMatchesTopic(sentence: string, patterns: RegExp[]): boolean {
  return patterns.some((re) => {
    const t = new RegExp(re.source, re.flags.includes("i") ? re.flags : `${re.flags}i`);
    return t.test(sentence);
  });
}

/**
 * Scan notes for topical language and derive affinity hints + quote snippets.
 */
export function extractFromMeetingNotes(notes: string): NotesTopicExtraction {
  const raw = notes.trim();
  if (!raw) return { affinities: {}, snippetsByKey: {} };

  const lower = raw.toLowerCase();
  const sentences = splitSentences(raw);

  const affinities: Partial<Record<string, number>> = {};
  const snippetsByKey: Partial<Record<string, string[]>> = {};

  for (const [key, patterns] of Object.entries(TOPIC_PATTERNS)) {
    const hits = countPatternHits(lower, patterns);
    if (hits === 0) continue;

    affinities[key] = clamp(44 + Math.min(hits, 12) * 5, 44, 96);

    const evidence = sentences
      .filter((s) => sentenceMatchesTopic(s, patterns))
      .slice(0, 2)
      .map((s) => (s.length > 160 ? `${s.slice(0, 157)}…` : s));

    if (evidence.length > 0) snippetsByKey[key] = evidence;
  }

  return { affinities, snippetsByKey };
}
