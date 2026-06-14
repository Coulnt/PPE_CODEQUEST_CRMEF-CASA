import type { AppDB } from '../types';
import DATABASE_JSON from '../data/database.json';

const INIT_DB     = DATABASE_JSON as unknown as AppDB;
const INIT_PHASES = INIT_DB.phases;

export async function loadDB(): Promise<AppDB> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch('/api/db', { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const stored = await res.json() as AppDB;
      return { ...stored, phases: { ...INIT_PHASES, ...(stored.phases ?? {}) } };
    }
  } catch {}
  return structuredClone(INIT_DB);
}

export async function saveDB(db: AppDB): Promise<void> {
  try {
    await fetch('/api/db', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(db),
    });
  } catch {}
}
