import { ApiError } from '@e-master/api';

export type ActionFailure = { ok: false; code: string; status: number };

export type ActionResult<T = null> = { ok: true; data: T } | ActionFailure;

export async function attempt<T>(run: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await run() };
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, code: error.code, status: error.status };
    return { ok: false, code: 'generic', status: 500 };
  }
}
