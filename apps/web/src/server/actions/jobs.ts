'use server';

import type { JobInput, MyJob } from '@e-master/api';
import { revalidatePath } from 'next/cache';
import { getApi } from '../api';
import { ROUTES } from '@/shared/routes';
import { attempt } from '../result';

const refresh = () => {
  revalidatePath(ROUTES.profile);
  revalidatePath(ROUTES.jobs);
};

export async function createJobAction(input: JobInput) {
  return attempt<MyJob>(async () => {
    const job = await (await getApi()).jobs.create(input);
    refresh();
    return job;
  });
}

export async function updateJobAction(id: string, input: JobInput) {
  return attempt<MyJob>(async () => {
    const job = await (await getApi()).jobs.update(id, input);
    refresh();
    revalidatePath(ROUTES.job(id));
    return job;
  });
}

export async function closeJobAction(id: string, reason: 'FOUND' | 'NOT_NEEDED') {
  return attempt<MyJob>(async () => {
    const job = await (await getApi()).jobs.close(id, reason);
    refresh();
    return job;
  });
}

export async function extendJobAction(id: string) {
  return attempt<MyJob>(async () => {
    const job = await (await getApi()).jobs.extend(id);
    refresh();
    return job;
  });
}

export async function removeJobAction(id: string) {
  return attempt<null>(async () => {
    await (await getApi()).jobs.remove(id);
    refresh();
    return null;
  });
}
