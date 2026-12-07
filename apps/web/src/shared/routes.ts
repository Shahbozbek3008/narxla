export const ROUTES = {
  home: '/',
  masters: '/masters',
  master: (id: string) => `/masters/${id}`,
  jobs: '/jobs',
  job: (id: string) => `/jobs/${id}`,
  postJob: '/jobs/new',
  editJob: (id: string) => `/jobs/${id}/edit`,
  profile: '/profile',
  terms: '/terms',
  privacy: '/privacy',
} as const;

const DETAIL_ROUTE = /^\/(masters|jobs)\/(?!new$)[^/]+$/;

export const isDetailRoute = (pathname: string) => DETAIL_ROUTE.test(pathname);
