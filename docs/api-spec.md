# docs/api-spec.md

## Overview

Defines REST API endpoints and behavior.

## Auth

POST /api/auth/register
POST /api/auth/login

---

## Events

GET /api/events
POST /api/events
GET /api/events/:id
PATCH /api/events/:id
DELETE /api/events/:id

---

## Families

GET /api/families
POST /api/families
GET /api/families/:id
PATCH /api/families/:id
DELETE /api/families/:id

---

## Guests

GET /api/guests
POST /api/guests
GET /api/guests/:id
PATCH /api/guests/:id
DELETE /api/guests/:id

---

## Invitations

GET /api/invitations
POST /api/invitations
PATCH /api/invitations/:id
DELETE /api/invitations/:id

---

## RSVP

PATCH /api/rsvp/:invitation_id

### Request

* rsvp_status
* rsvp_count

### Behavior

* Validate against allowed_count
* Reject invalid submissions

---

## Response Standards

* Success: { data, message }
* Error: { error, message }

---

## Validation

* All inputs validated server-side
* Return proper HTTP status codes
* Do not expose internal errors

---