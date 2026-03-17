---
name: Wedding Guest RSVP MVP
overview: Build a production-ready, multi-client wedding guest management app with Next.js App Router, Prisma + cloud PostgreSQL, JWT auth, thin API routes with service layer, and a full UI per docs. The project is greenfield; all code and structure will be created from scratch.
todos: []
isProject: false
---

# Wedding Guest RSVP – V1 MVP Implementation Plan

## 1. Project bootstrap and dependencies

- **Next.js 14+ (App Router)** with TypeScript, ESLint, Tailwind CSS.
- **Prisma** with `prisma generate` and migrations; datasource URL from env (e.g. `DATABASE_URL` for Supabase/Neon).
- **Dependencies**: `bcryptjs` (password hashing), `jsonwebtoken` (JWT), `zod` (validation). Dev: `@types/bcryptjs`, `@types/jsonwebtoken`.
- **Env**: `DATABASE_URL`, `JWT_SECRET`, optional `NEXTAUTH_URL` for base URL. No secrets in repo; `.env.example` only.

---

## 2. Database schema (Prisma) – per [data-models.md](docs/data-models.md)

**File:** `prisma/schema.prisma`

- **User**: `id` (uuid), `weddingId`, `name`, `email` (unique), `passwordHash`, `createdAt`, `updatedAt`. Relation: `User → Wedding`.
- **Wedding**: `id` (uuid), `coupleName`, `createdAt`, `updatedAt`. Relations: `users`, `events`, `families`, `guests`.
- **Event**: `id`, `weddingId`, `name`, `date` (DateTime), `location`, `description` (optional), timestamps. Relation: `invitations`.
- **Family**: `id`, `weddingId`, `name`, timestamps. Relations: `guests`, `invitations`.
- **Guest**: `id`, `weddingId`, `name`, `phone` (optional), `email` (optional), `familyId` (nullable), `isPoc` (default false), timestamps. Relations: `family`, `invitations`.
- **Invitation**: `id`, `eventId`, `familyId` (nullable), `guestId` (nullable), `allowedCount` (Int, ≥ 0), `rsvpStatus` (enum: PENDING, ACCEPTED, DECLINED), `rsvpCount` (nullable Int), timestamps.

**Constraints to enforce:**

- **Invitation**: exactly one of `familyId` or `guestId` (Prisma: two optional FKs; enforce in service layer + optional DB check constraint in migration if supported).
- **Guest**: at most one family (`familyId` nullable).
- **Indexes**: `User.weddingId`, `User.email` (unique); `Event.weddingId`; `Family.weddingId`; `Guest.weddingId`, `Guest.familyId`; `Invitation.eventId`, `Invitation.familyId`, `Invitation.guestId`. Composite unique on `(eventId, familyId)` where `familyId` not null and `(eventId, guestId)` where `guestId` not null to prevent duplicate invitations (per product-rules).

**Migrations:** Initial migration from schema; document that DB is cloud PostgreSQL (Supabase/Neon).

---

## 3. Folder structure – per [architecture.md](docs/architecture.md)

```
/app
  layout.tsx, page.tsx (landing/login or redirect)
  /dashboard    → dashboard page
  /events       → events list + CRUD
  /guests       → guests & families (grouped)
  /invitations  → assign events, allowed_count, filter by event
  /rsvp         → RSVP tracking, filter by status
  /login
  /register
/api
  /auth/register, login
  /events/[...]
  /families/[...]
  /guests/[...]
  /invitations/[...]
  /rsvp/[invitation_id]
/lib
  /db          → Prisma client singleton
  /auth        → JWT issue/verify, password hash/compare, get session from request
  /utils       → Zod schemas, validation helpers, API response formatters
/services     → (optional sibling to /lib or under /lib) event, family, guest, invitation, rsvp, wedding, auth services
/components
  /ui          → Button, Card, Badge, Modal, Input, Table wrappers
  /forms       → EventForm, FamilyForm, GuestForm, InvitationForm, RSVPForm
  /tables      → EventsTable, GuestsFamiliesTable, InvitationsTable, RSVPTable
```

Use **multi-tenant scoping**: all service/API logic scopes by `weddingId` from the authenticated user (from JWT/session). No cross-wedding data access.

---

## 4. Lib layer

- `**lib/db/prisma.ts`**: Singleton `PrismaClient`; avoid multiple instances in dev (Next.js hot reload).
- `**lib/auth/*`**:
  - Hash password (register), compare (login).
  - Issue JWT (e.g. `{ userId, weddingId, email }`), verify and return payload.
  - Helper: get session from request (e.g. `Authorization: Bearer <token>` or cookie) and return user + `weddingId`; return 401 if invalid/missing.
- `**lib/utils/validation.ts**` (or per-domain files): Zod schemas for all API bodies (auth, event, family, guest, invitation, RSVP). Reuse in API routes and optionally in forms.
- `**lib/utils/api.ts**`: Helpers for success `{ data, message }` and error `{ error, message }` with appropriate HTTP status; never expose stack or internal errors (per api-spec and ux-guidelines).

---

## 5. Service layer (business logic)

Thin API routes call into services; services contain all business logic and use Prisma.

- **Auth service**: Register (create Wedding + User), Login (verify credentials, return user + token).
- **Event service**: CRUD scoped by `weddingId`; delete event → delete related invitations (per product-rules).
- **Family service**: CRUD; create/update family must satisfy “at least one POC” (validate when assigning guests to family or when marking POC).
- **Guest service**: CRUD; prevent duplicate email/phone within same wedding (product-rules).
- **Invitation service**: Create (either `familyId` or `guestId`, not both); ensure no duplicate (event + family) or (event + guest). Enforce `allowed_count ≥ 0`. Update: when changing `allowed_count`, if new value < current `rsvp_count` → reject or force adjustment (product-rules). Delete invitation allowed.
- **RSVP service**: PATCH logic for invitation: validate `rsvp_status` and `rsvp_count`; if accepted, require `rsvp_count` and enforce `rsvp_count ≤ allowed_count`; if declined, set count to 0 (product-rules). Block if invitation is for a family with no POC (edge case).
- **Dashboard service**: Aggregate counts (total guests, event-wise counts, RSVP breakdown: pending/accepted/declined) for the current wedding.

All services accept `weddingId` (from auth); no service returns data for another wedding.

---

## 6. API routes – per [api-spec.md](docs/api-spec.md)

- **Auth**: `POST /api/auth/register` (body: name, email, password, coupleName for new Wedding), `POST /api/auth/login` (email, password). Responses: success with token/user; error with message.
- **Events**: `GET/POST /api/events`, `GET/PATCH/DELETE /api/events/[id]`. All require auth; scope by `weddingId`.
- **Families**: `GET/POST /api/families`, `GET/PATCH/DELETE /api/families/[id]`.
- **Guests**: `GET/POST /api/guests`, `GET/PATCH/DELETE /api/guests/[id]`.
- **Invitations**: `GET /api/invitations` (query: eventId filter), `POST /api/invitations`, `PATCH/DELETE /api/invitations/[id]`.
- **RSVP**: `PATCH /api/rsvp/[invitationId]` (body: rsvp_status, rsvp_count). Validate against allowed_count and business rules.

**Standards:** Success: `{ data, message }`; Error: `{ error, message }`. Use proper status codes (400 validation, 401 unauthorized, 403 forbidden, 404 not found, 409 conflict for business-rule violations). Validate all inputs server-side with Zod; do not expose internal errors.

---

## 7. Frontend – per [ux-guidelines.md](docs/ux-guidelines.md)

- **Auth**: Login and Register pages; store token (httpOnly cookie preferred, or secure client storage); redirect to dashboard when authenticated.
- **Layout**: App layout with nav (Dashboard, Events, Guests & Families, Invitations, RSVP) and auth state (logout). Protect routes: redirect unauthenticated users to login.
- **Dashboard**: Summary metrics (total guests, RSVP counts by status, event-wise counts). Use dashboard service/API.
- **Events**: List in table; create/edit/delete with confirmation dialogs; inline or modal forms.
- **Guests & Families**: Table view; group by family; clearly mark POC; create/edit guests and families (ensure POC rule in UI + API).
- **Invitations**: Assign events to families/guests; set `allowed_count` per event; filter by event.
- **RSVP**: Table of invitations per event; filter by pending/accepted/declined; update status and count (inline or modal) with validation.

**UI:** Minimal, clean, table-based, responsive. Status indicators (Pending / Accepted / Declined). Confirmation for destructive actions. User-friendly error messages (no system errors). Reuse components from `components/ui`, `components/forms`, `components/tables`.

---

## 8. Business rules and edge cases – [product-rules.md](docs/product-rules.md)

- Invitation: no record = not invited; `allowed_count = 0` → treat as not invited; no duplicate (event + family or event + guest).
- RSVP: default pending; accepted requires count ≤ allowed_count; declined → count 0.
- Family: at least one POC; only POC can submit RSVP (enforce in service when updating RSVP for family invitation).
- Guest: standalone or in one family; prevent duplicate email/phone per wedding.
- Event: delete → remove related invitations.
- Family delete → remove related guests and invitations (or soft-delete/constraint per product-rules “removes related guests and invitations”).
- Changing `allowed_count` below current `rsvp_count` → reject or require adjustment.
- Missing POC for family → block RSVP for that family’s invitations.
- Guest without contact: allow but can be flagged in UI (e.g. badge).

---

## 9. Documentation

- **README.md**: Project overview, env vars, how to run (`npm install`, `npx prisma migrate dev`, `npm run dev`), deploy (Vercel + cloud DB).
- **docs/architecture.md**: Confirm folder structure and data flow match implementation (add `/services` if used at root).
- **docs/data-models.md**: No change if Prisma schema matches; otherwise note any divergence.
- **docs/api-spec.md**: Optionally add request/response examples for key endpoints after implementation.
- **docs/product-rules.md** and **docs/ux-guidelines.md**: Update only if a feature or workflow is intentionally changed.

---

## 10. Implementation order (recommended)

1. Project init, Prisma schema, migrations, env example.
2. Lib: db client, auth (JWT + password), validation (Zod), API response helpers.
3. Auth service + register/login API + login/register pages and route protection.
4. Event service + Event API + Events page (list, create, edit, delete).
5. Family and Guest services + APIs + Guests & Families page (with POC and duplicate checks).
6. Invitation service + API + Invitations page (assign events, allowed_count, filters).
7. RSVP service + PATCH API + RSVP page (status and count, validation).
8. Dashboard service + API + Dashboard page (metrics).
9. Shared UI components and tables; error handling and confirmations; responsive pass.
10. Final validation against all docs; README and any doc updates.

---

## Data flow (reference)

```mermaid
flowchart LR
  Client[Client]
  API[API Routes]
  Auth[lib/auth]
  Validate[lib/utils]
  Service[Services]
  Prisma[Prisma]
  DB[(PostgreSQL)]

  Client --> API
  API --> Auth
  API --> Validate
  API --> Service
  Service --> Prisma
  Prisma --> DB
  Auth --> Service
```



---

## Deliverables summary


| Deliverable                | Location / Notes                                              |
| -------------------------- | ------------------------------------------------------------- |
| Folder structure           | `/app`, `/api`, `/lib`, `/components` per architecture.md     |
| Prisma schema + migrations | `prisma/schema.prisma`, migrations for cloud PostgreSQL       |
| API routes                 | All endpoints in api-spec.md; thin, delegate to services      |
| Services                   | Events, Families, Guests, Invitations, RSVP, Auth, Dashboard  |
| Frontend pages             | Dashboard, Events, Guests, Invitations, RSVP; Login, Register |
| Components                 | ui/, forms/, tables/                                          |
| Auth & validation          | lib/auth, lib/utils with Zod                                  |
| Documentation              | README; docs updated if structure/features change             |


This plan keeps the app production-ready, multi-tenant, and aligned with requirements, architecture, data models, API spec, product rules, and UX guidelines.