/**
 * Turns coffee-chat paste into Postgres INSERTs for public.connections.
 *
 * Usage:
 *   node scripts/coffee-chats-to-sql.mjs <YOUR_SUPABASE_AUTH_UUID> [path/to/paste.tsv]
 *
 * If path omitted, reads stdin (UTF-8).
 *
 * Paste format (tabs between Date, Name, first line of notes):
 *   M/D/YYYY<TAB>Name<TAB>notes line 1
 *   notes continuation...
 *
 * Optional header row "Date Name Notes" — stripped automatically.
 */

import { createHash } from "crypto";
import fs from "fs";

function pad2(n) {
  return String(n).padStart(2, "0");
}

function toIsoUtc(mdY) {
  const [m, d, y] = mdY.split("/").map((x) => parseInt(x, 10));
  if (!y || !m || !d) return null;
  return `${y}-${pad2(m)}-${pad2(d)}T17:00:00.000Z`;
}

function dollarQuote(s, tag) {
  let t = tag;
  while (s.includes(`$${t}$`)) t += "x";
  return `$${t}$${s}$${t}$`;
}

function inferRelationship(name, notes) {
  const n = `${name}\n${notes}`.toLowerCase();
  if (/jaime blaustein/.test(name.toLowerCase())) return "advisor";
  if (/chief of staff|executive assistant|behavioral health/.test(n) && /hire|role is|florida based|ceo workstreams/i.test(n))
    return "advisor";
  if (/interned with me|^\s*intern\b/.test(n) || /\bintern(ed)? with\b/i.test(n.slice(0, 500))) return "advisee";
  if (/my buddy!|went to mba|mba at notre dame together|classmate|notre dame.*together/i.test(n)) return "peer";
  if (/counselor connect|counselor\b/i.test(n) && /promot|career|guidance|business case/i.test(n)) return "mentor";
  if (/\b vadim\b.*\b(advice|align|promo)/i.test(n) || /talk to vadim|talk to christine/.test(n)) return "mentor";
  return "colleague";
}

function inferCadence(notes, rel) {
  const n = notes.toLowerCase();
  if (/has since left|left the firm|no longer at the firm|not at the firm anymore|not anymore at ey/i.test(n))
    return "bi-annual";
  if (rel === "advisor") return "quarterly";
  if (/reach out (every|weekly)|same team.*weekly/i.test(n)) return "monthly";
  return "quarterly";
}

function stripToFirstRecord(raw) {
  const m = raw.match(/\d{1,2}\/\d{1,2}\/\d{4}\t/);
  if (!m || m.index == null) return raw.trim();
  return raw.slice(m.index).trim();
}

function parseRows(raw) {
  const body = stripToFirstRecord(raw.replace(/\r\n/g, "\n").replace(/\r/g, "\n"));
  const chunks = body.split(/\n(?=\d{1,2}\/\d{1,2}\/\d{4}\t)/);
  const rows = [];
  for (const chunk of chunks) {
    const c = chunk.trim();
    if (!c) continue;
    const i1 = c.indexOf("\t");
    const i2 = c.indexOf("\t", i1 + 1);
    if (i1 === -1 || i2 === -1) continue;
    const rawDate = c.slice(0, i1).trim();
    const name = c.slice(i1 + 1, i2).trim();
    const notes = c.slice(i2 + 1).trim();
    if (!/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(rawDate) || !name) continue;
    rows.push({ rawDate, name, notes });
  }
  return rows;
}

function stableUuidFrom(seed) {
  const h = createHash("sha256").update(seed).digest();
  const bytes = Buffer.from(h.subarray(0, 16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function main() {
  const userId = process.argv[2];
  const path = process.argv[3];

  if (!userId || !/^[0-9a-f-]{36}$/i.test(userId)) {
    console.error("Usage: node scripts/coffee-chats-to-sql.mjs <supabase-auth-user-uuid> [paste.tsv]");
    console.error("Reads UTF-8 from file or stdin.");
    process.exit(1);
  }

  const raw = path ? fs.readFileSync(path, "utf8") : fs.readFileSync(0, "utf8");

  const parsed = parseRows(raw);
  if (parsed.length === 0) {
    console.error("No rows parsed. Use tabs: M/D/YYYY<TAB>Name<TAB>notes…");
    process.exit(1);
  }

  console.log("-- Generated bulk inserts (deterministic ids). Review before running.");
  console.log(`-- Parsed ${parsed.length} rows.`);
  console.log("BEGIN;");

  parsed.forEach((row, idx) => {
    const iso = toIsoUtc(row.rawDate);
    if (!iso) return;
    const rel = inferRelationship(row.name, row.notes);
    const cad = inferCadence(row.notes, rel);
    const noteHash = createHash("sha256").update(row.notes).digest("hex").slice(0, 16);
    const id = stableUuidFrom(`${userId}|${row.rawDate}|${row.name}|${noteHash}`);
    const qName = dollarQuote(row.name, `nm${idx}`);
    const qNotes = dollarQuote(row.notes, `nt${idx}`);
    console.log(
      `INSERT INTO public.connections (id,user_id,name,company,relationship_type,last_meeting_date,cadence,notes) VALUES ('${id}'::uuid, '${userId}'::uuid, ${qName}, NULL, '${rel}', '${iso}'::timestamptz, '${cad}', ${qNotes}) ON CONFLICT (id) DO NOTHING;`,
    );
  });

  console.log("COMMIT;");
}

main();
