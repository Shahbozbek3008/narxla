# @e-master/api — backend contract

This package is the single source of truth for the e-master REST API. The Laravel backend must implement exactly what is described here; the frontends (`apps/web`, `apps/admin`) consume it through `createHttpPublicApi` / `createHttpAdminApi` and run against an in-memory mock (`@e-master/api/mock`) until the backend is ready.

TypeScript types in `src/model.ts` and `src/admin.ts` are normative. Field names are camelCase in JSON.

## Conventions

| Topic | Rule |
|---|---|
| Base URL | `{API_BASE_URL}/api` (e.g. `https://api.e-master.uz/api`) |
| Format | JSON in and out, `Accept: application/json` |
| Success body | Either the bare resource or `{ "data": <resource> }` — both are accepted |
| Empty success | `204 No Content` |
| Errors | `{ "code": "UPPER_SNAKE", "message": "English text", ...details }` with a proper HTTP status |
| Labels | The API never returns translated labels. It returns codes (`TILING`, `PENDING`, `FRAUD` …); the UI translates them |
| Dates | ISO 8601 UTC strings (`2026-12-07T10:15:00Z`) |
| Money | `priceFrom` is an integer in so‘m. Job `budget` is free text written by the owner |
| Phones | E.164, Uzbekistan only: `+998901234567` |
| IDs | Opaque strings |

### Authentication

- **Public site (`apps/web`)** — server-to-server. `POST /auth/verify` returns a personal access token; the Next.js server keeps it in an httpOnly cookie and sends `Authorization: Bearer <token>` on every request. Guests send no header.
- **Admin (`apps/admin`)** — Sanctum SPA cookie auth: `GET /sanctum/csrf-cookie`, then requests with `credentials: include` and the `X-XSRF-TOKEN` header. Admin sessions expire after 12 hours; logout revokes all admin sessions.

### Error codes

| Code | Status | When |
|---|---|---|
| `UNAUTHENTICATED` | 401 | Missing/expired token or session |
| `FORBIDDEN` | 403 | Wrong role (e.g. MASTER posting a job, non-owner editing) |
| `NOT_FOUND` | 404 | Unknown id, or a resource the caller may not see |
| `VALIDATION` | 422 | Payload invalid; include `errors: { field: [code] }` |
| `INVALID_PHONE` | 422 | OTP request with a malformed phone |
| `INVALID_CODE` | 422 | Wrong or expired OTP |
| `BLOCKED` | 403 | Account is blocked |
| `REASON_REQUIRED` | 422 | Admin reject without a reason |
| `INVALID_CREDENTIALS` | 422 | Admin login failed |

`GET` endpoints that return a single resource answer `404` (or `401`) when it is not visible; the client maps both to `null`.

## Dictionaries

| Type | Values |
|---|---|
| `Role` | `USER`, `MASTER`, `ADMIN` |
| `Category` | `TILING`, `ELECTRICAL`, `PLUMBING`, `DRYWALL`, `PAINTING`, `AIR_CONDITIONING` |
| `PriceUnit` | `SQUARE_METER`, `PIECE`, `POINT`, `DAY`, `METER` |
| `ModStatus` (masters, users) | `PENDING`, `ACTIVE`, `REJECTED`, `BLOCKED` |
| `JobStatus` | `PENDING`, `ACTIVE`, `CLOSED`, `EXPIRED`, `REJECTED`, `BLOCKED` |
| `ReportStatus` | `OPEN`, `RESOLVED` |
| `ReportReason` | `FRAUD`, `FALSE_INFO`, `RUDE_BEHAVIOR`, `OTHER` |
| `RejectReason` | `INSUFFICIENT_INFO`, `WRONG_CATEGORY`, `SPAM`, `FAKE_CONTENT`, `RULES_VIOLATION` |
| `MediaKind` | `PHOTO`, `VIDEO` |
| District slugs | see `DISTRICTS` in `src/dicts.ts` (the 12 Tashkent districts) plus `all` meaning "whole city" |

Category values appear lowercased with dashes in web URLs (`air-conditioning`); the API always uses the enum value.

## Privacy and redaction (must be enforced server-side)

For **guests** (no token):

- `contact` is `null` on masters and jobs — no phone, no Telegram.
- Job `address` is `null`.
- Job `location` is replaced by an **approximate point** and `approximate: true`. The point is a deterministic offset of 350–450 m from the real one, seeded by the job id, so it never moves between requests. Use the exact algorithm in `src/geo.ts` (`approximatePoint`); the UI draws a 700 m circle around it.
- Job `ownerName` is shortened: first name + initial of the last name (`Nodira X.`).

For **signed-in users**: exact `location`, `address` and `contact` are returned, `approximate: false`.

Only `ACTIVE` masters and jobs are publicly visible. The owner can still `GET` their own non-active job or master profile (`isOwner: true`, `status` set).

## Public API

### Auth

| Method | Path | Body | Response |
|---|---|---|---|
| POST | `/auth/otp` | `{ phone }` | `{ resendIn: 60 }` — sends a 6-digit SMS code |
| POST | `/auth/verify` | `{ phone, code, role? }` | `{ token, user: SessionUser, needsRole: false }` or `{ token: null, user: null, needsRole: true }` |
| GET | `/me` | — | `SessionUser` (`404/401` → guest) |
| PATCH | `/me` | `{ name }` | `SessionUser` |
| POST | `/auth/logout` | — | `204` |

First login of an unknown phone: respond `needsRole: true` without creating the user. The client repeats `/auth/verify` with the same code and `role: "USER" | "MASTER"`, and only then the user is created. The code stays valid for that second call (5 minutes).

### Masters

| Method | Path | Query / body | Response |
|---|---|---|---|
| GET | `/masters` | `category?`, `district?` (`all` = no filter), `q?` (name + about), `cursor?` | `CatalogPage<MasterSummary>` |
| GET | `/masters/{id}` | — | `MasterDetail` |

A master's `id` is the user's id. Busy masters (`busy: true`) are sorted last. A master with district `all` matches every district filter.

```ts
type CatalogPage<T> = { items: T[]; nextCursor: string | null; total: number; categoryCounts: Record<Category, number> };
```

`categoryCounts` is computed with every filter applied **except** `category`, so the category menu can show counts.

### Jobs

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/jobs` | query `category?`, `district?`, `cursor?` | `CatalogPage<JobSummary>`, newest first |
| GET | `/jobs/{id}` | — | `JobDetail` |
| GET | `/me/jobs` | — | `MyJob[]` (USER only) |
| POST | `/jobs` | `JobInput` | `MyJob` with `status: PENDING` |
| PUT | `/jobs/{id}` | `JobInput` | `MyJob`; owner only; puts the job back to `PENDING` and clears `rejection` |
| POST | `/jobs/{id}/close` | `{ reason: "FOUND" \| "NOT_NEEDED" }` | `MyJob` with `status: CLOSED` |
| POST | `/jobs/{id}/extend` | — | `MyJob`; `expiresAt = now + 30 days`, `EXPIRED` → `ACTIVE` |
| DELETE | `/jobs/{id}` | — | `204` |

```ts
type JobInput = {
  category: Category;
  title: string;              // 1–120
  description: string | null; // ≤ 2000
  budget: string | null;      // ≤ 60, free text
  address: string | null;     // ≤ 200
  location: { lat: number; lng: number };
  mediaIds: string[];         // ≤ 8, ids from /uploads
};
```

The server derives `district` from `location` (nearest district centre; see `nearestDistrict` in `src/dicts.ts`). Jobs expire automatically 30 days after approval (`EXPIRED`). MASTER accounts get `403 FORBIDDEN` on create.

### Master profile (MASTER only)

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/me/master-profile` | — | `MyMasterProfile`, or `404` if not created yet |
| PUT | `/me/master-profile` | `MasterProfileInput` | `MyMasterProfile`; every save sets `PENDING` and clears `rejection` |
| PATCH | `/me/master-profile/busy` | `{ busy: boolean }` | `MyMasterProfile`; no re-moderation |

```ts
type MasterProfileInput = {
  name: string;               // 1–60, also updates the user's name
  experience: number;         // 0–60
  category: Category;
  about: string;              // ≤ 1000
  priceFrom: number;          // > 0
  priceUnit: PriceUnit;
  telegram: string | null;    // "@handle"
  districts: string[];        // ≥ 1 slug
  mediaIds: string[];         // ≤ 20
};
```

### Uploads

`POST /uploads` with `{ kind: MediaKind, contentType, size }` returns `{ uploadUrl, media: Media }`. The client `PUT`s the file to `uploadUrl` (S3-compatible presigned URL) with the same `Content-Type`, then sends `media.id` in `mediaIds`. If `uploadUrl` is an empty string the upload step is skipped. Limits: photos ≤ 10 MB (`image/jpeg|png|webp`), videos ≤ 100 MB and ≤ 60 s (`video/mp4|quicktime`). For videos the backend provides `posterUrl` and `duration`. Unattached uploads may be deleted after 24 hours.

### Reports

`POST /reports` with `{ targetType: "MASTER" | "JOB", targetId, reason: ReportReason, comment: string | null }` → `204`. Signed-in users only.

## Admin API (`/admin/*`, ADMIN only)

| Method | Path | Body / query | Response |
|---|---|---|---|
| POST | `/admin/auth/login` | `{ email, password }` | `AdminSession` |
| GET | `/admin/me` | — | `AdminSession` |
| POST | `/admin/auth/logout` | — | `204` |
| GET | `/admin/stats` | — | `AdminStats` |
| GET | `/admin/queue` | — | `QueueItem[]`: pending masters, pending jobs, open reports — **oldest first** |
| GET | `/admin/{kind}` | `status?`, `q?` | `AdminList<kind>` |
| GET | `/admin/{kind}/{id}` | — | `AdminRecord[kind]` |
| POST | `/admin/{kind}/{id}/approve` | — | `204` → `ACTIVE` |
| POST | `/admin/{kind}/{id}/block` | — | `204` → `BLOCKED` |
| POST | `/admin/{kind}/{id}/activate` | — | `204` → `ACTIVE` |
| POST | `/admin/{masters\|jobs}/{id}/reject` | `{ reason: RejectReason, comment: string \| null }` | `204` → `REJECTED` |
| POST | `/admin/reports/{id}/resolve` | `{ blockTarget: boolean }` | `204`; report → `RESOLVED`, target → `BLOCKED` when `blockTarget` |

`kind` is `masters | jobs | users | reports`. `AdminList` is `{ items, counts }` where `counts` holds the number of records per status plus `ALL`, computed **without** the `status` filter. `q` searches every text field.

The rejection (`reason` + `comment`) is shown to the owner in their profile and should also be sent by SMS/Telegram. Every admin action is written to an audit log: `adminId, action, targetType, targetId, reason, at`.

## Running the frontends against the backend

| App | Variables |
|---|---|
| `apps/web` | `API_MODE=http`, `API_BASE_URL=https://api.e-master.uz` |
| `apps/admin` | `VITE_API_MODE=http`, `VITE_API_BASE_URL=https://api.e-master.uz` |

CORS must allow the admin origin with credentials. With `mock` (the default) both apps run without a backend; the admin mock keeps its data in browser memory, so it resets on reload.
