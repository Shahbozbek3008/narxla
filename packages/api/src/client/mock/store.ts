import type { Media } from '../../model';
import { type Database, seedDatabase } from './fixtures';

type MockState = { version: number; db: Database; sessions: Map<string, string>; uploads: Map<string, Media>; sequence: number };

const GLOBAL_KEY = Symbol.for('e-master.mock');
const LATENCY_MS = 220;
/** Bump when fixtures change shape: a dev server that kept the old seed on globalThis reseeds the data and keeps its sessions. */
const SEED_VERSION = 3;

function state(): MockState {
  const holder = globalThis as typeof globalThis & { [GLOBAL_KEY]?: MockState };
  const current = holder[GLOBAL_KEY];
  if (!current) {
    const fresh: MockState = { version: SEED_VERSION, db: seedDatabase(), sessions: new Map(), uploads: new Map(), sequence: 100 };
    holder[GLOBAL_KEY] = fresh;
    return fresh;
  }
  if (current.version !== SEED_VERSION) {
    current.version = SEED_VERSION;
    current.db = seedDatabase();
  }
  return current;
}

export const database = () => state().db;
export const sessions = () => state().sessions;
export const uploads = () => state().uploads;

export function nextId(prefix: string) {
  const current = state();
  current.sequence += 1;
  return `${prefix}${current.sequence}`;
}

export const delay = <T>(value: T, ms = LATENCY_MS) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));
