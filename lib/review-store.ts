import Dexie, { type Table } from "dexie";
import { intervals } from "./practice";

interface LearningEvent {
  id: string;
  round: number;
  step: number;
  due: number;
  at: number;
  recalled?: boolean;
}
interface EncryptedEvent { key: string; iv: Uint8Array<ArrayBuffer>; bytes: ArrayBuffer }

const db = new Dexie("dao-lingua-practice");
db.version(1).stores({ events: "key", keys: "" });
const events: Table<EncryptedEvent, string> = db.table("events");

async function localKey(): Promise<CryptoKey> {
  const keys: Table<CryptoKey, string> = db.table("keys");
  const existing = await keys.get("aes");
  if (existing) return existing;
  const created = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  return db.transaction("rw", keys, async () => {
    const current = await keys.get("aes");
    if (current) return current;
    await keys.put(created, "aes");
    return created;
  });
}

async function encryptEvent(event: LearningEvent) {
  const key = await localKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const bytes = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(event)));
  return { key: event.id + "/" + event.round, iv, bytes };
}

async function append(event: LearningEvent) {
  const entry = await encryptEvent(event);
  try { await events.add(entry); }
  catch (error) { if (!(error instanceof Dexie.ConstraintError)) throw error; }
}
const firstInterval = intervals[0] * 86400000;

let migrated: Promise<void> | null = null;

async function runLegacyMigration() {
  const entries = await events.toArray();
  const legacy = entries.filter(entry => /^\d+-\d+\/\d+$/.test(entry.key));
  if (!legacy.length) return;
  const key = await localKey();
  const reencrypted = await Promise.all(
    legacy.map(async entry => {
      const bytes = await crypto.subtle.decrypt({ name: "AES-GCM", iv: entry.iv }, key, entry.bytes);
      const event: LearningEvent = JSON.parse(new TextDecoder().decode(bytes));
      const migratedId = /^\d+-\d+$/.test(event.id) ? `1-${event.id}` : event.id;
      const newEntry = await encryptEvent({ ...event, id: migratedId });
      return { oldKey: entry.key, newEntry };
    }),
  );
  await db.transaction("rw", events, async () => {
    for (const { oldKey, newEntry } of reencrypted) {
      if (!(await events.get(newEntry.key))) await events.put(newEntry);
      await events.delete(oldKey);
    }
  });
}

function migrateLegacyIds(): Promise<void> {
  if (!migrated) {
    migrated = runLegacyMigration().catch(error => {
      migrated = null;
      throw error;
    });
  }
  return migrated;
}

export async function encounter(id: string) {
  await migrateLegacyIds();
  const now = Date.now();
  return append({ id, at: now, round: 0, step: 0, due: now + firstInterval });
}
export async function grade(card: Pick<LearningEvent, "id" | "round" | "step">, recalled: boolean) {
  await migrateLegacyIds();
  const step = recalled ? Math.min(card.step + 1, intervals.length - 1) : 0;
  const now = Date.now();
  return append({ id: card.id, round: card.round + 1, at: now, step: recalled ? step : -1, due: now + intervals[step] * 86400000, recalled });
}
export async function advanceReviews(cards: LearningEvent[], now: number) {
  await migrateLegacyIds();
  const entries = await Promise.all(cards.filter(card => card.due > now)
    .map(card => encryptEvent({ ...card, due: now })));
  await db.transaction("rw", events, async () => {
    for (const entry of entries) {
      const updated = await events.update(entry.key, { iv: entry.iv, bytes: entry.bytes });
      if (!updated) throw new Error("복습 항목을 찾을 수 없습니다.");
    }
  });
}

export function resetReviewSchedule() {
  return events.clear();
}
export async function queue() {
  await migrateLegacyIds();
  const entries = await events.toArray();
  if (!entries.length) return [];
  const key = await localKey();
  const latest = new Map<string, LearningEvent>();
  for (const entry of entries) {
    const bytes = await crypto.subtle.decrypt({ name: "AES-GCM", iv: entry.iv }, key, entry.bytes);
    const event: LearningEvent = JSON.parse(new TextDecoder().decode(bytes));
    // Older registrations were due immediately. Anchor their first review to the original reading.
    if (event.round === 0 && event.step === -1 && event.due === event.at) {
      event.due = event.at + firstInterval;
      event.step = 0;
    }
    if ((latest.get(event.id)?.round ?? -1) < event.round) latest.set(event.id, event);
  }
  return [...latest.values()].sort((a, b) => a.due - b.due);
}
export { liveQuery } from "dexie";
export type { LearningEvent };
