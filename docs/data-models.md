# docs/data-models.md

## Overview
Defines database schema and relationships for a **cloud-hosted, multi-client wedding guest management system**.

## Models

### User (Admin per wedding)
- id (UUID, PK)
- wedding_id (FK, for multi-client support)
- name
- email (unique)
- password_hash
- created_at
- updated_at

### Wedding
- id (UUID, PK)
- couple_name
- created_at
- updated_at

### Event
- id (UUID, PK)
- wedding_id (FK → Wedding.id)
- name
- date
- location
- description (optional)
- created_at
- updated_at

### Family
- id (UUID, PK)
- wedding_id (FK → Wedding.id)
- name
- created_at
- updated_at

### Guest
- id (UUID, PK)
- wedding_id (FK → Wedding.id)
- name
- phone (optional)
- email (optional)
- family_id (nullable)
- is_poc (boolean, default false)
- created_at
- updated_at

### Invitation
- id (UUID, PK)
- event_id (FK → Event.id)
- family_id (nullable, FK → Family.id)
- guest_id (nullable, FK → Guest.id)
- allowed_count (integer)
- rsvp_status (enum: pending, accepted, declined)
- rsvp_count (integer, nullable)
- created_at
- updated_at

## Relationships
- Wedding → Users / Events / Families / Guests
- Family → Guests (1 to many)
- Event → Invitations (1 to many)
- Family/Guest → Invitations (one of the two must exist)

## Constraints
- Guest belongs to only one family OR none
- Family must have at least one guest marked as POC
- Invitation must reference either family_id OR guest_id (not both)
- allowed_count ≥ 0
- rsvp_count ≤ allowed_count
- Documentation must be updated to reflect any future changes