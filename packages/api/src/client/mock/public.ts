import { CATEGORIES, DEFAULT_JOB_SORT, JOB_LIFETIME_DAYS, masterTermsOf } from "../../dicts";
import {
  ALL_DISTRICTS,
  DEFAULT_REGION,
  nearestDistrict,
  regionOf,
} from "../../regions";
import { approximatePoint } from "../../geo";
import type {
  CatalogPage,
  Category,
  JobDetail,
  JobSort,
  JobSummary,
  MasterDetail,
  MasterSummary,
  MyJob,
  MyMasterProfile,
  Page,
  SessionUser,
} from "../../model";
import type { PublicApi } from "../contract";
import { ApiError } from "../contract";
import {
  buildMedia,
  type JobRow,
  type MasterRow,
  type UserRow,
} from "./fixtures";
import { database, delay, nextId, sessions, uploads } from "./store";

const PAGE_SIZE = 20;
const DAY = 86_400_000;
const CODE_PATTERN = /^\d{6}$/;
const RESEND_SECONDS = 60;

const BUDGET_PATTERN = /(\d+(?:\s\d{3})*(?:[.,]\d+)?)(?:.*?(mln|млн|million|ming|тыс))?/i;
const BUDGET_SCALE: Record<string, number> = { mln: 1e6, млн: 1e6, million: 1e6, ming: 1e3, тыс: 1e3 };

function budgetValue(budget: string | null) {
  const [, amount, unit = ""] = budget?.match(BUDGET_PATTERN) ?? [];
  if (!amount) return null;
  return Number(amount.replace(/\s/g, "").replace(",", ".")) * (BUDGET_SCALE[unit.toLowerCase()] ?? 1);
}

const byNewest = (a: JobRow, b: JobRow) => b.createdAt.localeCompare(a.createdAt);

const byBudget =
  (direction: 1 | -1) =>
  (a: JobRow, b: JobRow) => {
    const left = budgetValue(a.budget);
    const right = budgetValue(b.budget);
    if (left === right) return byNewest(a, b);
    if (left === null) return 1;
    if (right === null) return -1;
    return (left - right) * direction;
  };

const JOB_ORDER: Record<JobSort, (a: JobRow, b: JobRow) => number> = {
  newest: byNewest,
  "budget-high": byBudget(-1),
  "budget-low": byBudget(1),
};

const toSession = (user: UserRow): SessionUser => ({
  id: user.id,
  phone: user.phone,
  name: user.name,
  role: user.role,
});

function paginate<T>(items: T[], cursor?: string): Page<T> {
  const start = cursor ? Number(cursor) : 0;
  const slice = items.slice(start, start + PAGE_SIZE);
  const next = start + PAGE_SIZE;
  return {
    items: slice,
    nextCursor: next < items.length ? String(next) : null,
    total: items.length,
  };
}

function catalog<R extends { category: Category }, T>(
  rows: R[],
  category: Category | undefined,
  map: (row: R) => T,
  cursor?: string,
): CatalogPage<T> {
  const categoryCounts = Object.fromEntries(
    CATEGORIES.map((category) => [
      category,
      rows.filter((row) => row.category === category).length,
    ]),
  ) as Record<Category, number>;
  const filtered = category
    ? rows.filter((row) => row.category === category)
    : rows;
  return { ...paginate(filtered.map(map), cursor), categoryCounts };
}

const shortName = (name: string | null) => {
  const [first, last] = (name ?? "").split(" ");
  return first ? `${first}${last ? ` ${last[0]}.` : ""}` : null;
};

const fullPhone = (digits: string) =>
  `+998${digits.replace(/\D/g, "").slice(-9)}`;

export function createMockPublicApi(token: string | null): PublicApi {
  const db = database();
  const viewer = () => {
    const id = token ? sessions().get(token) : undefined;
    const user = id ? db.users.find((item) => item.id === id) : undefined;
    return user && user.status !== "BLOCKED" ? user : null;
  };
  const requireViewer = () => {
    const user = viewer();
    if (!user)
      throw new ApiError(401, "UNAUTHENTICATED", "Authentication required");
    return user;
  };
  const userOf = (id: string) => db.users.find((item) => item.id === id)!;

  const termsOf = masterTermsOf;

  const masterSummary = (row: MasterRow): MasterSummary => ({
    id: row.userId,
    name: userOf(row.userId).name ?? "",
    category: row.category,
    experience: row.experience,
    priceFrom: row.priceFrom,
    priceUnit: row.priceUnit,
    districts: row.districts,
    busy: row.busy,
    thumbs: row.media.slice(0, 3),
    services: row.services.slice(0, 3),
    rating: row.rating,
  });

  const jobSummary = (row: JobRow, exact: boolean): JobSummary => ({
    id: row.id,
    category: row.category,
    title: row.title,
    district: row.district,
    area: row.area,
    budget: row.budget,
    cover: row.media[0] ?? null,
    photoCount: row.media.length,
    location: exact ? row.location : approximatePoint(row.id, row.location),
    approximate: !exact,
    createdAt: row.createdAt,
  });

  const myJob = (row: JobRow): MyJob => ({
    id: row.id,
    title: row.title,
    district: row.district,
    status: row.status,
    rejection: row.rejection,
    createdAt: row.createdAt,
    expiresAt: row.expiresAt,
  });

  const myProfile = (row: MasterRow): MyMasterProfile => ({
    ...termsOf(row),
    name: userOf(row.userId).name ?? "",
    experience: row.experience,
    category: row.category,
    about: row.about,
    priceFrom: row.priceFrom,
    priceUnit: row.priceUnit,
    telegram: row.telegram,
    districts: row.districts,
    mediaIds: row.media.map((item) => item.id),
    media: row.media,
    status: row.status,
    rejection: row.rejection,
    busy: row.busy,
  });

  const ownJob = (id: string) => {
    const user = requireViewer();
    const row = db.jobs.find(
      (item) => item.id === id && item.ownerId === user.id,
    );
    if (!row) throw new ApiError(404, "NOT_FOUND", "Job not found");
    return row;
  };

  const ownMaster = () => {
    const user = requireViewer();
    if (user.role !== "MASTER")
      throw new ApiError(403, "FORBIDDEN", "Masters only");
    return {
      user,
      row: db.masters.find((item) => item.userId === user.id) ?? null,
    };
  };

  return {
    auth: {
      requestOtp: async ({ phone }) => {
        if (phone.replace(/\D/g, "").length < 9)
          throw new ApiError(422, "INVALID_PHONE", "Invalid phone number");
        return delay({ resendIn: RESEND_SECONDS });
      },
      verifyOtp: async ({ phone, code, role }) => {
        if (!CODE_PATTERN.test(code))
          throw new ApiError(422, "INVALID_CODE", "Invalid code");
        const number = fullPhone(phone);
        let user = db.users.find((item) => item.phone === number);
        if (user?.status === "BLOCKED")
          throw new ApiError(403, "BLOCKED", "Account is blocked");
        if (!user && !role)
          return delay({ token: null, user: null, needsRole: true });
        if (!user) {
          user = {
            id: nextId("u"),
            phone: number,
            name: null,
            role: role!,
            status: "ACTIVE",
            createdAt: new Date().toISOString(),
          };
          db.users.push(user);
        }
        const issued = crypto.randomUUID();
        sessions().set(issued, user.id);
        return delay({
          token: issued,
          user: toSession(user),
          needsRole: false,
        });
      },
      me: async () => {
        const user = viewer();
        return user ? toSession(user) : null;
      },
      logout: async () => {
        if (token) sessions().delete(token);
      },
    },
    masters: {
      list: async ({ region, category, district, q, cursor }) => {
        const term = q?.trim().toLowerCase();
        const rows = db.masters
          .filter(
            (row) =>
              row.status === "ACTIVE" && userOf(row.userId).status === "ACTIVE",
          )
          .filter((row) => !region || masterInRegion(row.districts, region))
          .filter(
            (row) =>
              !district ||
              district === ALL_DISTRICTS ||
              row.districts.includes(district) ||
              row.districts.includes(ALL_DISTRICTS),
          )
          .filter(
            (row) =>
              !term ||
              `${userOf(row.userId).name} ${row.about} ${(row.skills ?? []).join(" ")}`
                .toLowerCase()
                .includes(term),
          )
          .sort((a, b) => Number(a.busy) - Number(b.busy));
        return delay(catalog(rows, category, masterSummary, cursor));
      },
      get: async (id) => {
        const row = db.masters.find((item) => item.userId === id);
        const owner = viewer();
        if (!row || (row.status !== "ACTIVE" && owner?.id !== id))
          return delay(null);
        const user = userOf(row.userId);
        const detail: MasterDetail = {
          ...masterSummary(row),
          ...termsOf(row),
          about: row.about,
          memberSince: user.createdAt,
          verified: row.status === "ACTIVE",
          media: row.media,
          services: row.services,
          contact: owner ? { phone: user.phone, telegram: row.telegram } : null,
        };
        return delay(detail);
      },
    },
    jobs: {
      list: async ({ region, category, district, sort, cursor }) => {
        const exact = viewer() !== null;
        const rows = db.jobs
          .filter((row) => row.status === "ACTIVE")
          .filter((row) => !region || regionOf(row.district) === region)
          .filter(
            (row) =>
              !district ||
              district === ALL_DISTRICTS ||
              row.district === district,
          )
          .sort(JOB_ORDER[sort ?? DEFAULT_JOB_SORT]);
        return delay(
          catalog(rows, category, (row) => jobSummary(row, exact), cursor),
        );
      },
      get: async (id) => {
        const row = db.jobs.find((item) => item.id === id);
        const user = viewer();
        const isOwner = !!user && row?.ownerId === user.id;
        if (!row || (row.status !== "ACTIVE" && !isOwner)) return delay(null);
        const owner = userOf(row.ownerId);
        const detail: JobDetail = {
          ...jobSummary(row, !!user),
          description: row.description,
          start: row.start,
          media: row.media,
          ownerName: shortName(owner.name),
          address: user ? row.address : null,
          contact: user ? { phone: owner.phone, telegram: null } : null,
          isOwner,
          status: row.status,
        };
        return delay(detail);
      },
      mine: async () => {
        const user = requireViewer();
        return delay(
          db.jobs
            .filter((row) => row.ownerId === user.id)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .map(myJob),
        );
      },
      create: async (input) => {
        const user = requireViewer();
        if (user.role !== "USER")
          throw new ApiError(403, "FORBIDDEN", "Masters cannot post jobs");
        const now = Date.now();
        const row: JobRow = {
          id: nextId("j"),
          ownerId: user.id,
          category: input.category,
          title: input.title,
          description: input.description,
          budget: input.budget,
          area: null,
          start: null,
          district: nearestDistrict(input.location).slug,
          address: input.address,
          location: input.location,
          status: "PENDING",
          rejection: null,
          media: input.mediaIds.flatMap((id) => uploads().get(id) ?? []),
          createdAt: new Date(now).toISOString(),
          expiresAt: new Date(now + JOB_LIFETIME_DAYS * DAY).toISOString(),
        };
        db.jobs.unshift(row);
        return delay(myJob(row));
      },
      update: async (id, input) => {
        const row = ownJob(id);
        const media = input.mediaIds.flatMap(
          (mediaId) =>
            row.media.find((item) => item.id === mediaId) ??
            uploads().get(mediaId) ??
            [],
        );
        Object.assign(row, {
          category: input.category,
          title: input.title,
          description: input.description,
          budget: input.budget,
          address: input.address,
          location: input.location,
          district: nearestDistrict(input.location).slug,
          media,
          status: "PENDING",
          rejection: null,
        });
        return delay(myJob(row));
      },
      close: async (id) => {
        const row = ownJob(id);
        row.status = "CLOSED";
        return delay(myJob(row));
      },
      extend: async (id) => {
        const row = ownJob(id);
        row.expiresAt = new Date(
          Math.max(Date.now(), new Date(row.expiresAt).getTime()) +
            JOB_LIFETIME_DAYS * DAY,
        ).toISOString();
        if (row.status === "EXPIRED") row.status = "ACTIVE";
        return delay(myJob(row));
      },
      remove: async (id) => {
        const row = ownJob(id);
        db.jobs.splice(db.jobs.indexOf(row), 1);
        return delay(undefined);
      },
    },
    profile: {
      get: async () => {
        const { row } = ownMaster();
        return delay(row ? myProfile(row) : null);
      },
      save: async (input) => {
        const { user, row } = ownMaster();
        user.name = input.name;
        const media = input.mediaIds.flatMap(
          (id) =>
            row?.media.find((item) => item.id === id) ??
            uploads().get(id) ??
            [],
        );
        const next: MasterRow = {
          ...termsOf(input),
          userId: user.id,
          category: input.category,
          experience: input.experience,
          priceFrom: input.priceFrom,
          priceUnit: input.priceUnit,
          telegram: input.telegram,
          about: input.about,
          districts: input.districts,
          busy: row?.busy ?? false,
          status: !row || row.status === "REJECTED" ? "PENDING" : row.status,
          rejection: null,
          media,
          services: row?.services ?? [],
          rating: row?.rating ?? null,
        };
        if (row) Object.assign(row, next);
        else db.masters.push(next);
        return delay(myProfile(row ?? next));
      },
      setBusy: async (busy) => {
        const { row } = ownMaster();
        if (!row)
          throw new ApiError(404, "NOT_FOUND", "Profile is not filled yet");
        row.busy = busy;
        return delay(myProfile(row));
      },
      rename: async (name) => {
        const user = requireViewer();
        user.name = name;
        return delay(toSession(user));
      },
    },
    uploads: {
      presign: async ({ kind }) => {
        const id = nextId("media");
        const [sample] = buildMedia(
          id,
          "GENERAL",
          kind === "VIDEO" ? 2 : 1,
          kind === "VIDEO" ? 1 : 0,
        ).slice(kind === "VIDEO" ? 2 : 0);
        const media = { ...sample!, id };
        uploads().set(id, media);
        return delay({ uploadUrl: "", media });
      },
    },
    reports: {
      create: async (input) => {
        const user = requireViewer();
        database().reports.unshift({
          id: nextId("r"),
          reporterId: user.id,
          status: "OPEN",
          createdAt: new Date().toISOString(),
          ...input,
        });
        return delay(undefined);
      },
    },
  };
}

/**
 * A master serves a region when any of their districts lies in it. Mock rows that only say "all"
 * predate regions and are all Tashkent masters, so they count for the default region.
 */
function masterInRegion(districts: string[], region: string) {
  if (districts.some((slug) => regionOf(slug) === region)) return true;
  return districts.includes(ALL_DISTRICTS) && region === DEFAULT_REGION;
}
