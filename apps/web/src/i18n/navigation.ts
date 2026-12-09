import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

const navigation = createNavigation(routing);

export const { Link, redirect, usePathname, getPathname } = navigation;
export const useIntlRouter = navigation.useRouter;
export { useRouter } from './progress-router';
