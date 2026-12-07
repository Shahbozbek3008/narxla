import type { Media } from '../../model';
import { type Database, seedDatabase } from './fixtures';

type MockState = { db: Database; sessions: Map<string, string>; uploads: Map<string, Media>; sequence: number };

const GLOBAL_KEY = Symbol.for('e-master.mock');
const LATENCY_MS = 220;

function state(): MockState {
  const holder = globalThis as typeof globalThis & { [GLOBAL_KEY]?: MockState };
  holder[GLOBAL_KEY] ??= { db: seedDatabase(), sessions: new Map(), uploads: new Map(), sequence: 100 };
  return holder[GLOBAL_KEY];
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
