import { createHttpAdminApi, type AdminApi } from '@e-master/api';
import { createMockAdminApi } from '@e-master/api/mock';

const createAdminApi = (): AdminApi =>
  import.meta.env.VITE_API_MODE === 'http' ? createHttpAdminApi({ baseUrl: import.meta.env.VITE_API_BASE_URL ?? '' }) : createMockAdminApi();

export const adminApi = createAdminApi();
