# docs/product-rules.md

## Overview
Defines core business logic for the cloud-hosted multi-client wedding guest system.

## Invitation Rules
- No invitation record = not invited
- allowed_count = 0 → not invited
- Invitations must be explicitly created per event

## RSVP Rules
- Default status: pending
- RSVP cannot exceed allowed_count
- RSVP must include count if accepted
- Declined RSVP sets count to 0

## Family Rules
- Family must have at least one POC
- Only POC can submit RSVP for family
- Family RSVP represents total attending count

## Guest Rules
- Guest can exist independently or in family
- Duplicate guests (same email/phone) should be prevented

## Event Rules
- Events are independent
- Invitations must be assigned per event

## Modification Rules
- Changing allowed_count after RSVP:
  - If new limit < RSVP count → reject change or require adjustment
- Deleting event removes related invitations
- Deleting family removes related guests and invitations

## Edge Cases
- Missing POC → block RSVP
- Guest without contact → allow but flag
- Multiple invitations for same entity + event → prevent duplicates

## Documentation Policy
- Any future changes to specifications or business rules must update this document to maintain consistency