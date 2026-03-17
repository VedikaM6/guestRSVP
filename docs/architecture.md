# docs/architecture.md

## Overview
This application is a **cloud-ready, multi-client full-stack web application** for managing guests across multi-event Indian weddings.

## Tech Stack
- Frontend: Next.js (App Router)
- Backend: Next.js API routes
- Database: Cloud-hosted PostgreSQL (Supabase or Neon recommended)
- ORM: Prisma
- Authentication: JWT-based (email/password)
- Hosting: Vercel for frontend + API, cloud PostgreSQL managed

## Project Structure

```
/app
  /dashboard          # Protected dashboard layout and summary
  /dashboard/events
  /dashboard/guests
  /dashboard/invitations
  /dashboard/rsvp
  /login
  /register

/api
  /auth               # register, login, logout, me
  /dashboard          # GET summary metrics
  /events
  /families
  /guests
  /invitations
  /rsvp

/lib
  /db                 # Prisma client (singleton)
  /auth               # JWT issue/verify, password hash/compare, session from request
  /utils              # Zod validation schemas, API response helpers

/services             # Business logic (auth, event, family, guest, invitation, rsvp, dashboard)

/components
  /ui                 # Button, Card, Badge, Modal
  ProtectedRoute.tsx
  LogoutButton.tsx
```

## Architecture Principles
- Monolithic structure for V1
- Clear separation of concerns:
  - UI (React components)
  - API routes (thin, delegate to service layer)
  - Service layer (business logic)
  - Prisma ORM (database access)
- Stateless API design
- Reusable UI components
- Centralized validation and authentication in `/lib`

## Data Flow

Client → API Route → Service Layer → Prisma → Cloud PostgreSQL

- Validation and authentication handled in `/lib`
- API routes remain thin and only delegate requests
- Service layer handles business logic, constraints, and database calls

## Constraints
- Cloud-hosted database from day one
- No local-only database setup
- No additional frameworks outside defined stack
- No real-time features for V1
- Documentation must be updated to reflect any future changes

---