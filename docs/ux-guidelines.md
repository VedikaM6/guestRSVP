# docs/ux-guidelines.md

## Overview
Defines UI structure and behavior for a **cloud-hosted, multi-client wedding guest application**.

## Design Principles
- Minimal and clean interface
- Table-based layouts for familiarity
- Mobile responsive
- Clear visual hierarchy

## Pages

### Dashboard
- Summary metrics per wedding:
  - Total guests
  - RSVP status counts
  - Event-wise counts

### Events Page
- List of events
- Create/edit/delete events

### Guests & Families Page
- Table view
- Group by family
- Identify POC clearly

### Invitations Page
- Assign events to families/guests
- Define allowed_count per event
- Filter by event

### RSVP Tracking Page
- View RSVP status per event
- Filter by pending / accepted / declined

## UI Behavior
- Tables with sorting and filtering
- Inline editing where possible
- Confirmation dialogs for destructive actions

## Status Indicators
- Pending
- Accepted
- Declined

## Error Handling
- Show clear, user-friendly messages
- Do not expose system errors

## Documentation Policy
- Any changes in UI/UX or workflow must update this document to maintain consistency