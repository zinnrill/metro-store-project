# Metro Store — Backend Development Instructions

## 1. Objective
Deliver a working MVP within seven days with two backend developers. Prefer a modular monolith, minimal dependencies, and end-to-end working features over additional functionality.

## 2. Source of truth
Before any task, inspect the current repository and read `Metro_Store_ERD_v2.json`, `business-rules-v2-id.md`, and the agreed API contracts under `backend/docs/api/`. Locate the files by name if their paths differ. Do not invent tables, columns, roles, status values or business rules. If a source is missing or conflicts with another source, report the issue and request a decision before implementing the affected behavior. Never silently change the schema or contract.

## 3. Shared technical decisions
The team must fill in and approve these settings before implementation. Do not independently select alternatives.

| Setting | Decision |
|---|---|
| Language/runtime and version | TBD |
| Framework and version | TBD |
| Database and version | TBD |
| ORM/migration tool | TBD |
| Authentication mechanism | TBD |
| Test framework | TBD |
| Package manager | TBD |
| API base path | Proposed: `/api/v1` |
| Integration branch | Proposed: `develop` |

Use one backend project, one dependency lockfile, and one shared migration history. Each developer uses a local development database. Commit `.env.example`, never actual credentials or `.env`.

## 4. Module ownership (proposed; verify against ERD and MVP)
- Developer 1: shared foundation, authentication, authorization, user/profile, address, order/checkout, payment.
- Developer 2: store, category, product, inventory, cart.
- Both: API review, integration tests, bug fixes, release readiness.
- Unlisted modules are not automatically in scope. Do not implement an assigned module if the approved requirements do not support it; flag it for review.
- Developer 1 coordinates changes to shared configuration, dependencies, middleware, schema and migration ordering. Both developers approve breaking contract changes.

## 5. API conventions (proposed defaults; approve before coding)
Use REST, plural resource names, JSON, and consistent naming aligned with the existing contract. Document method, path, access rules, request, response, validation, errors and dependencies for each endpoint. Use appropriate HTTP status codes: 200, 201, 204 (no body), 400, 401, 403, 404, 409, 422 and 500 as applicable. Never expose stack traces or sensitive fields.

Success example:
```json
{"success":true,"message":"Product retrieved successfully","data":{}}
```
Error example:
```json
{"success":false,"message":"Validation failed","errors":[{"field":"name","message":"Name is required"}]}
```
Agree on pagination, ID types, date/time format, currency representation and error codes before implementation. Preserve any already approved API contract over these proposed examples.

## 6. Implementation rules
- Reuse existing framework conventions, middleware, services and utilities. Keep HTTP handling, business logic and persistence appropriately separated.
- Validate all untrusted input on the server; enforce authentication, role and resource ownership checks. Use parameterized queries or the ORM. Hash passwords using the framework's secure password hashing facility.
- Do not trust client-supplied prices, totals, ownership or transaction status. Calculate totals on the server according to approved rules.
- Coordinate cart, inventory and checkout interfaces before coding. Use database transactions and concurrency-safe stock updates where required; prevent negative stock and duplicate processing.
- Payment simulation is allowed only if approved for MVP; clearly distinguish simulated payment from actual payment. Never store raw card data.
- Do not add packages, change shared files, rename tables, edit another developer's module, or perform destructive migrations without coordination.

## 7. Git workflow
Use the existing repository. If approved, branch from `develop` into `feature/<module>` (e.g. `feature/auth`, `feature/products`). Pull latest integration changes before starting work; do not overwrite another developer's changes. Use focused commits (e.g. `feat(products): add product listing endpoint`). Open a pull request, include tests and migration notes, obtain peer review, then merge. Do not force-push or commit secrets. Keep `main` stable.

## 8. AI task protocol
For every task:
1. Read this file and relevant source documents; inspect current code and git status.
2. Identify assigned scope, dependencies, affected files and blockers.
3. Propose a short implementation plan. Stop for approval if shared files, schema, dependencies or contracts need changes.
4. Implement only the assigned task using existing conventions. Do not regenerate the entire project.
5. Run relevant tests, lint/build checks and verify API behavior. Include invalid input and unauthorized access tests where relevant.
6. Report changed files, commands, actual test results, unresolved issues and next integration steps. Never claim tests passed if not executed.

## 9. Seven-day delivery plan
- Day 1: agree scope, stack, shared API conventions; draft endpoint contracts; initialize project and database migrations; push shared foundation.
- Days 2–3: implement core authentication/user and catalog/product modules in parallel.
- Days 4–5: implement cart, inventory, checkout and approved payment flow; test cross-module dependencies. Freeze new features at end of day 5.
- Day 6: integrate web/mobile clients and run end-to-end tests.
- Day 7: fix blockers, verify clean installation, prepare demo and deploy if required.

## 10. Definition of done
A module is done only when its approved endpoints work, validation and access control are enforced, relevant tests pass, documentation matches implementation, and the peer-reviewed changes are merged. Verify the agreed MVP purchase flow end to end. Record any remaining limitations explicitly.
