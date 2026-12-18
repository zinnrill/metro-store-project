# Decision register

Approved by user: 12 decisions in project-scope.md.

## Additional technical decisions approved by user
1. API price: integer IDR, minimum Rp0.
2. Maximum five photos per listing and Need It.
3. After transaction completion, chat remains readable but no new messages.
4. Reserve context after price and COD schedule are agreed.
5. Maximum one active deal per listing or Need It.
6. Complete only after both parties confirm.
7. COD rescheduling requires counterparty approval.
8. Release reservation when deal is validly cancelled.
9. No-show may be reported to admin; no automatic sanction.
10. Firebase Cloud Messaging for push.
11. Laravel Reverb for real-time chat.
12. Feature branches from main, via pull request.

## Remaining proposals and blockers
Proposed: decimal storage with whole-rupiah validation; string IDs; Bearer for mobile and web pending security review; authenticated pending marketplace browse only; no message edit/delete; A owns KTM, B moderation.
Open blockers: Microsoft tenant, email domain/eligibility, retention, privacy fields, exact reschedule/cancellation/no-show transitions and authorization, moderation during deal, terms version source, push credentials, frontend auth strategy, exact enums and upload constraints. Team review and Figma comparison pending. No runtime tests performed. Do not merge or start migrations before validation and review.
