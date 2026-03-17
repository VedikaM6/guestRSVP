# Wedding Guest RSVP

A production-ready, multi-client web application for managing guests and RSVPs across multi-event Indian weddings.

## Features (V1 MVP)

- **Multi-client**: Each couple has their own wedding and data (scoped by `weddingId`).
- **Events**: Create, edit, and delete wedding events (name, date, location, description).
- **Guests & Families**: Add families and guests; assign 1–2 points of contact (POC) per family.
- **Invitations**: Assign events to families or individual guests with an allowed attendee count per event.
- **RSVP**: Track status (pending, accepted, declined) and attendee count per invitation.
- **Dashboard**: Summary of total guests, RSVP breakdown, and event-wise counts.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API routes, service layer, Prisma ORM
- **Database**: Cloud PostgreSQL (Supabase or Neon recommended)
- **Auth**: JWT (email/password), httpOnly cookie or Bearer token

## Project Structure

```
/app              # App Router pages (dashboard, events, guests, invitations, rsvp, login, register)
/api              # API routes (auth, events, families, guests, invitations, rsvp, dashboard)
/components       # UI, forms, tables, protected route, logout
/lib              # db (Prisma client), auth (JWT, password), utils (validation, API helpers)
/services         # Business logic (auth, event, family, guest, invitation, rsvp, dashboard)
/prisma           # Schema and migrations
/docs             # Requirements, architecture, data models, API spec, product rules, UX
```

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL (cloud: Supabase or Neon; or local for development)

### Setup

1. **Clone and install**

   ```bash
   cd weddingGuestRSVP
   npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env` and set:

   - `DATABASE_URL`: PostgreSQL connection string (e.g. from Supabase or Neon).
   - `JWT_SECRET`: A long random string (at least 32 characters) for signing JWTs.

   ```bash
   cp .env.example .env
   ```

3. **Database**

   Run migrations (requires a live database):

   ```bash
   npx prisma migrate deploy
   ```

   For local development with a new DB:

   ```bash
   npx prisma migrate dev
   ```

4. **Run**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). Register a new account (creates a wedding and admin user), then use Dashboard, Events, Guests & Families, Invitations, and RSVP.

### Build & Deploy

- **Build**: `npm run build`
- **Start**: `npm start`
- **Deploy**: Use Vercel for the Next.js app; point `DATABASE_URL` to your cloud PostgreSQL. Run `prisma migrate deploy` as part of your deploy or CI.

## API Overview

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Events**: `GET/POST /api/events`, `GET/PATCH/DELETE /api/events/[id]`
- **Families**: `GET/POST /api/families`, `GET/PATCH/DELETE /api/families/[id]`
- **Guests**: `GET/POST /api/guests`, `GET/PATCH/DELETE /api/guests/[id]`
- **Invitations**: `GET/POST /api/invitations` (GET supports `?eventId=`), `PATCH/DELETE /api/invitations/[id]`
- **RSVP**: `PATCH /api/rsvp/[invitationId]` (body: `rsvp_status`, `rsvp_count`)
- **Dashboard**: `GET /api/dashboard`

All endpoints except auth register/login require authentication (cookie or `Authorization: Bearer <token>`). See `docs/api-spec.md` and `docs/` for full details.

## Documentation

- [Requirements](docs/requirements.md)
- [Architecture](docs/architecture.md)
- [Data models](docs/data-models.md)
- [API spec](docs/api-spec.md)
- [Product rules](docs/product-rules.md)
- [UX guidelines](docs/ux-guidelines.md)

## License

ISC
