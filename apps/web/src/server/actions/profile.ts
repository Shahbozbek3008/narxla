'use server';

import type { MasterProfileInput, MyMasterProfile, SessionUser } from '@e-master/api';
import { revalidatePath } from 'next/cache';
import { getApi } from '../api';
import { ROUTES } from '@/shared/routes';
import { attempt } from '../result';
import { revalidateRoute } from '../revalidate';

export async function saveProfileAction(input: MasterProfileInput) {
  return attempt<MyMasterProfile>(async () => {
    const profile = await (await getApi()).profile.save(input);
    revalidatePath('/', 'layout');
    return profile;
  });
}

export async function setBusyAction(busy: boolean) {
  return attempt<MyMasterProfile>(async () => {
    const profile = await (await getApi()).profile.setBusy(busy);
    revalidateRoute(ROUTES.masters);
    return profile;
  });
}

export async function renameAction(name: string) {
  return attempt<SessionUser>(async () => {
    const user = await (await getApi()).profile.rename(name);
    revalidatePath('/', 'layout');
    return user;
  });
}
