# docs/requirements.md

## Overview

This project is the initial version (V1) of a **multi-client, cloud-ready web application** designed to simplify guest management for multi-event Indian weddings.

The application will allow couples to:
- Manage guests as individuals or families
- Assign event-specific invitations
- Control how many people from each family can attend each event
- Track RSVP responses in a structured way

This is the foundation of a larger system. Future versions will expand into additional features such as reminders, vendor management, budgeting, and more.

**Note:** Documentation must be updated to reflect any future changes in specifications or business rules.

---

## Goals (V1 Scope)

- Create and manage multiple wedding events per client/couple
- Add and manage guests and families
- Assign invitations per event with limits
- Track RSVP responses per event
- Provide a clear and simple dashboard for overview
- Multi-client support from day one

---

## Users

### Admin (Primary User)
- Each couple or wedding organizer acts as an admin for their wedding
- Full control over their own data

### Guest (Limited in V1)
- Will be expanded in future versions
- Not a primary focus in V1

---

## Core Features

### Event Management
- Create, edit, and delete events
- Each event includes:
  - Name
  - Date and time
  - Location
  - Optional description

---

### Guest and Family Management

#### Families
- Create families (e.g., "Sharma Family")
- Assign multiple guests to a family
- Define 1–2 guests as Points of Contact (POC)

#### Guests
- Add individual guests
- Optional association with a family
- Store:
  - Name
  - Phone
  - Email

---

### Invitation Management

For each guest or family:
- Assign which events they are invited to
- Define allowed number of attendees per event

Examples:
- Family of 4 invited to Wedding (allowed_count = 4)
- Same family invited to Haldi (allowed_count = 2)
- Not invited to Mehndi (no invitation created)

---

### RSVP Tracking

- RSVP is tracked per event per invitation
- Status options:
  - pending
  - accepted
  - declined
- For accepted responses, store number of attendees

---

### Dashboard

Provide a summary view including:
- Total guests
- Event-wise guest counts
- RSVP breakdown (pending, accepted, declined)

---

## Data Relationships (High Level)

- A family can have multiple guests
- A guest may belong to a family or be standalone
- Invitations link events with either a family or a guest
- RSVP is tied to an invitation

---

## Non-Functional Requirements

- Cloud-hosted PostgreSQL database (e.g., Supabase, Neon)  
- Clean and maintainable code
- Scalable architecture for future features
- Secure authentication for admin
- Proper validation and error handling
- Responsive UI (desktop and mobile)
- Multi-client support from day one

---

## Constraints

- Single admin per wedding for V1 (multi-admin can be added later)
- No real-time features required
- No notification system in V1
- Cloud-hosted DB from the start (no local-only setup)
- Documentation must be updated to reflect any future changes in specifications or business rules

---

## Future Enhancements (Out of Scope for V1)

- Automated RSVP reminders (email/SMS/WhatsApp)
- Guest-facing portal
- Vendor management
- Budget tracking
- Seating arrangements
- Multi-admin collaboration
- Analytics and insights