# Metro Store — Backend Development Instructions

## 1. Objective
Deliver a working MVP within seven days with two backend developers. Prefer a modular monolith, minimal dependencies, and end-to-end working features over additional functionality.

## 2. Source of truth
Before any task, inspect the current repository and read `Metro_Store_ERD_v2.json`, `business-rules-v2-id.md`, and the agreed API contracts under `backend/docs/api/`. Locate the files by name if their paths differ. Do not invent tables, columns, roles, status values or business rules. If a source is missing or conflicts with another source, report the issue and request a decision from Developer A before implementing the affected behavior. Never silently change the schema or contract.

## 3. Technical decisions (project baseline)
PHP 8.3, Laravel 12, MySQL 8.4, Eloquent, Composer, Sanctum bearer tokens for web/mobile, Socialite with Microsoft provider, Reverb private channels, FCM, PHPUnit, OpenAPI 3.0, Postman. Use `/api/v1`, modular monolith, UTC timestamps, one lockfile and shared migration history. Developer A owns shared configuration. Never commit secrets; provide `.env.example`. Verify package compatibility before installing.

## 4. Module ownership
- A: foundation, AUTH, USR (including KTM review), MKT (categories, listings, images, saved listings).
- B: NEED, CHAT, NTF, ADM (reports and moderation, excluding KTM review).
- Both: integration and testing. B must reuse A's authentication and verified-student middleware. A exposes shared authorization policies and category lookup contract.
- No cart, inventory, checkout, payment, shipping, auction or need_offers. Metro Store is a student classifieds marketplace.

## 5. API conventions
REST plural resources, snake_case JSON fields aligned with schema, UTC ISO 8601 timestamps, IDR integer amounts where compatible with schema. Success: `{"success":true,"message":"OK","data":{}}`. Errors: `{"success":false,"message":"Validation failed","errors":{"field":["message"]}}`. Paginated responses include `meta` with current_page, per_page, total, last_page; default 20, maximum 100. Use 200, 201, 204 (no body), 401, 403, 404, 409, 422, 429, 500 as appropriate. Document Rule IDs and access rules.

## 6. Implementation decisions
- Require verified active students for publishing, saving and sending chat; allow public browsing of active listings and open needs without exposing private profile fields. Unverified users can onboard.
- KTM private storage; JPEG/PNG/PDF max 5 MB. Listing/chat images JPEG/PNG/WebP max 5 MB; maximum five listing images. Validate actual content. No public KTM URLs.
- Listing transitions follow MKT rules; reserved listings may return to active before editing; completed is terminal. Need fulfilled/closed is terminal for MVP. Validate condition enum against ERD before coding.
- Admin provisioned by secure CLI/seed configuration, no public admin registration. Reports pending/resolved/dismissed; moderation atomic with audit log. No self-review.
- Existing chat remains readable by authorized participants after context closure; no new messages after closure for MVP. No message edit/delete/block. Canonical conversation key, exactly two participants, one context. Read state uses last_read_at.
- In-app notifications for new messages and verification results; FCM push after commit, failures must not roll back writes. No sensitive push payloads.
- No automatic account linking by email. Verify provider identity server-side; require recent authentication for linking/unlinking. Microsoft tenant must be configured and verified against actual UNAND identity setup before enabling; never bypass checks. Use expiring revocable tokens, rate limits and HTTPS.
- Deactivation/suspension revoke tokens, hide profile and disable publishing; no hard delete or automatic reactivation in MVP. KTM and message retention policy requires institutional confirmation before production; use synthetic data for demo. Do not silently invent policy or schema fields.
- Implement local email/password, verification, listings, Need It, chat and moderation first; social login and push remain required scope but may be reported incomplete if external credentials unavailable. Do not claim full MVP if required features are missing.

## 7. Git workflow
Use the existing repository. Branch from `develop` into `feature/<module>` (e.g. `feature/auth`, `feature/products`). Pull latest integration changes before starting work; do not overwrite another developer's changes. Use focused commits (e.g. `feat(products): add product listing endpoint`). Open a pull request, include tests and migration notes, obtain peer review, then merge. Do not force-push or commit secrets. Keep `main` stable.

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
- Days 2–3: implement authentication/user/verification and Need It/chat foundations in parallel.
- Days 4–5: implement listings, chat, notifications and moderation; test cross-module dependencies. Freeze new features at end of day 5.
- Day 6: integrate web/mobile clients and run end-to-end tests.
- Day 7: fix blockers, verify clean installation, prepare demo and deploy if required.

## 10. Definition of done
A module is done only when its approved endpoints work, validation and access control are enforced, relevant tests pass, documentation matches implementation, and the peer-reviewed changes are merged. Verify the agreed MVP listing-to-chat and Need It-to-chat flows end to end. Record any remaining limitations explicitly.
