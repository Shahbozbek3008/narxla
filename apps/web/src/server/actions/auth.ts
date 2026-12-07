'use server';

import type { OtpResult, Role, SessionUser } from '@e-master/api';
import { revalidatePath } from 'next/cache';
import { getApi } from '../api';
import { attempt } from '../result';
import { clearToken, writeToken } from '../session';

export type VerifyOutcome = { kind: 'signed-in'; user: SessionUser } | { kind: 'needs-role' };

export async function requestOtpAction(phone: string) {
  return attempt<OtpResult>(async () => (await getApi()).auth.requestOtp({ phone }));
}

export async function verifyOtpAction(input: { phone: string; code: string; role?: Exclude<Role, 'ADMIN'> }) {
  return attempt<VerifyOutcome>(async () => {
    const result = await (await getApi()).auth.verifyOtp(input);
    if (result.needsRole || !result.token || !result.user) return { kind: 'needs-role' };
    await writeToken(result.token);
    revalidatePath('/', 'layout');
    return { kind: 'signed-in', user: result.user };
  });
}

export async function logoutAction() {
  await (await getApi()).auth.logout().catch(() => undefined);
  await clearToken();
  revalidatePath('/', 'layout');
}
