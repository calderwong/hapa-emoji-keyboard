# v0.3.1 Fill, Uncover and copy ledger

Extends V03_VERIFICATION.md without changing catalog completeness or existing
profile keys. Installed path remains ~/Applications/Hapa Emoji Keyboard.app.

Browser UI verified: select Loom → Fill → hidden text Hello Loom → Copy filled
emoji. Explicit clipboard write succeeded, 623 UTF-8 bytes/156 codepoints.
Standalone outbox showed ledger pending/offline separately. Uncover detected the
copied frame automatically; Reveal displayed Hello Loom. The saved queue stayed
inspectable, with exact copied input and namespace hapa:mark. This is isolated
browser QA data; it did not write live Second Brain.

Copy ledger regression covers unknown-after-commit reply, exact immutable retry,
no duplicates, fresh intentional copy event, offline queue/restart, explicit CAS
reconciliation, corrupted-storage preservation and frozen edited-carrier scope.
The staged owner CLI/temporary DB harness verifies outbox register+append with
actual SQLite owner logic, alongside read/retry/conflict/pagination tests.
Native final UI and process observations are in ignored evidence screenshots.
No synthetic live memory writes are made by verification.

Portable Node and Python decoders both decode the deterministic fixture. Complete
canonical codec is byte-identical in portable/envelope.mjs; no npm dependencies.
Exact source was transferred to the parent for cloud recovery. This establishes
local decoder compatibility, NOT ChatGPT paste preservation. Human paste remains
the explicit remaining acceptance test. If tags are stripped, report no recovery.

Smoke report evidence/v031-smoke.json uses canonical ok/run_id/steps_results,
timings/errors and explicitly scopes reference API + codec only. Final regression
TAP is evidence/v031-tests.tap. Mac bundle signature/fuses are recorded in
source-owned packaging receipt. No blanket Hapa protocol compliance claim; see
API.md and FEATURE_PARITY.md for the HTTP first-party session gap.

## Final installed build v0.3.3

The final bundle adds compact Fill spacing and exact allowlisted public doc
routes. **33/33 tests passed**, including those HTTP routes and denial of private
evidence paths. Canonical smoke `evidence/v033-smoke.json` is ok:true; all three
steps pass. Installed bundle reports 0.3.3 and passes deep/strict codesign.
The app folder inode 170859019 remained unchanged, preserving the Desktop Finder
alias target. Existing user profile and seven pins were retained.

Native 400×560 screenshot confirms Copy filled emoji and Copy visible emoji only
are visible without scrolling. Native Uncover accepted the exact harmless
fixture, reported supported/623 bytes/156 codepoints, then explicit Reveal showed
Hello Loom. Final app remains open on Fill with 🧵 + Hello Loom ready, **not copied
or logged by the native app**. This intentionally leaves a harmless unsaved draft
for the user's real chat test; no more automatic upgrade/quit should discard it.

The separate browser QA copy has one pending local-only outbox job; it never
reached the live owner. Write semantics were verified against the temporary
owner-schema DB, not by adding synthetic live memories. Parent materialized the
portable decoder in cloud and independently verified valid fixture, stripped
frame and truncated-frame cases. Human ChatGPT round-trip remains outstanding.

Final screenshots: evidence/v033-native-fill-ready.png and
v033-native-uncover.png. No screenshot was uploaded. Optional preview is stopped
at handoff; native app is intentionally running. Manifest frozen at SHA256
46f08b2a260ed416baafe92dc32c8a75f89a4381823744b0b097627265f29e6b
for the parent's separate guarded registration operation.
