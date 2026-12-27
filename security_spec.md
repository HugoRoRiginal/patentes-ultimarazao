# Security Specification — PostosPT Install Counter & Community Polls

## Scope & Rationale
PostosPT has no end-user accounts or PII. It stores:
1. An anonymous aggregate count of installed PWA devices (`/stats/app` + write-once `/installs/{installId}`).
2. Public community polls (`/polls/{pollId}` + `/polls/{pollId}/options/{optionId}` + write-once `/polls/{pollId}/votes/{voteId}`), where anyone can view results and vote once per device anonymously, and only the verified admin (`hugor671@gmail.com`) can create, edit, close, or delete polls/options.

3. Anonymous daily & regional visit aggregates (`/visitDays/{dateKey}` + `/visitCountries/{countryCode}` + write-once `/visitMarkers/{visitId}`), incremented at most once per browser session and read publicly to power the 7-day visits dashboard inside the **Sondagens e Estatísticas** tab.
4. Anonymous community link click aggregates (`/linkClicks/{linkId}` + write-once `/linkClickMarkers/{clickId}`), incremented atomically on outbound clicks to track engagement per social/community link inside **Sondagens e Estatísticas**.

Because voting, install counting, visit counting, and link click counting are anonymous, integrity relies on strict schema validation, write-once deduplication markers, and atomic paired writes (`existsAfter` / `getAfter`). For broad public release, enabling Firebase App Check is recommended to further deter automated scripts.

## 1. Data Invariants
1. `/stats/app` is the only readable root stats document (`get` only; no `list`, no `delete`).
2. `/installs/{installId}` is strictly write-once (`create` only; no `get`, `list`, `update`, `delete`).
3. `/polls/{pollId}` is readable/listable when `status in ['open', 'closed']`; create/update/delete require `isAdmin()` (`email_verified == true` and `email.lower() == 'hugor671@gmail.com'`).
4. `/polls/{pollId}/options/{optionId}` is readable/listable when `votes >= 0`; public updates may ONLY increment `votes` by exactly `+1` atomically with a new `/polls/{pollId}/votes/{lastVoteId}` doc on an open poll.
5. `/polls/{pollId}/votes/{voteId}` is strictly write-once (`create` only; no `get`, `list`, `update`, `delete`).
6. `/visitDays/{dateKey}` (`YYYY-MM-DD`) and `/visitCountries/{countryCode}` (allowlisted coarse region codes) are `get`-only publicly (no `list`, no `delete`); public updates may ONLY increment `visits` by exactly `+1` atomically with a new `/visitMarkers/{lastVisitId}` doc.
7. `/visitMarkers/{visitId}` is strictly write-once (`create` only; no `get`, `list`, `update`, `delete`).
8. `/linkClicks/{linkId}` (allowlisted IDs: `goe`, `quartel`, `tiktok`, `discord`, `github`) is `get`-only publicly (no `list`, no `delete`); public updates may ONLY increment `clicks` by exactly `+1` atomically with a new `/linkClickMarkers/{lastClickId}` doc.
9. `/linkClickMarkers/{clickId}` is strictly write-once (`create` only; no `get`, `list`, `update`, `delete`).
10. All timestamps (`createdAt`, `updatedAt`) on writes must equal `request.time`.
11. Only allowlisted keys may exist on any document (no shadow/ghost fields).

## 2. Adversarial Scenarios Covered
1. Arbitrary counter/vote/visit jump (`+10` or `-1`) -> DENIED.
2. Unpaired vote/install/visit increment without marker doc -> DENIED (`existsAfter` / `getAfter`).
3. Reused `voteId`, `installId`, or `visitId` replay -> DENIED (`!exists`).
4. Voting on a closed poll -> DENIED (`isPollOpenForVoting`).
5. Non-admin creating/editing/closing/deleting a poll or option -> DENIED (`isAdmin()`).
6. Email spoofing without `email_verified == true` -> DENIED.
7. Shadow/ghost fields on polls, options, votes, stats, installs, or visit aggregates -> DENIED (`hasOnly` / `affectedKeys`).
8. ID poisoning (oversized or invalid path chars, invalid date key or non-allowlisted country code) -> DENIED.
9. Forged client timestamps -> DENIED (`== request.time`).
10. Reading or enumerating `/polls/{pollId}/votes`, `/installs`, `/visitMarkers`, `/visitDays` list, or `/visitCountries` list -> DENIED.
11. Modifying immutable fields (`createdAt`, `createdBy`, `label` during vote, `baseVotes` during vote, `errors` during visit) -> DENIED.
12. Querying arbitrary unlisted collections -> DENIED (global default-deny).
