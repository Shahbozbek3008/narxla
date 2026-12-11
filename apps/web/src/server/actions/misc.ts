'use server';

import type { CatalogPage, Contact, JobSummary, JobsQuery, MasterSummary, MastersQuery, ReportInput, UploadRequest, UploadTicket } from '@e-master/api';
import { getApi } from '../api';
import { attempt } from '../result';

export async function presignAction(input: UploadRequest) {
  return attempt<UploadTicket>(async () => (await getApi()).uploads.presign(input));
}

export async function reportAction(input: ReportInput) {
  return attempt<null>(async () => {
    await (await getApi()).reports.create(input);
    return null;
  });
}

export async function loadMastersAction(query: MastersQuery) {
  return attempt<CatalogPage<MasterSummary>>(async () => (await getApi()).masters.list(query));
}

export async function loadJobsAction(query: JobsQuery) {
  return attempt<CatalogPage<JobSummary>>(async () => (await getApi()).jobs.list(query));
}

/** The phone behind a catalog card's call button; null when the viewer may not see it (signed out) or the master is gone. */
export async function loadMasterContactAction(id: string) {
  return attempt<Contact | null>(async () => (await (await getApi()).masters.get(id))?.contact ?? null);
}
