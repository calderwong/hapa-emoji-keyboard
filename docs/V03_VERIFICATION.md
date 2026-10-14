# v0.3.0 verification · 2026-10-04

Installed and running: `~/Applications/Hapa Emoji Keyboard.app`.
Source: `/Users/calderwong/Documents/Codex/2026-10-04/task-5/hapa-emoji-keyboard`.
Versioned build: `release/v0.3.0/Hapa Emoji Keyboard-darwin-arm64/Hapa Emoji Keyboard.app`.
Ad-hoc signature deep/strict verification passed; not Developer ID/notarized.
Old stopped v0.2.3 retained in ignored evidence. Existing user profile untouched
by install; all six prior pins (including chair) and On top survived.

## Automated and owner integration

- `npm run check`: all application/bridge syntax checks passed.
- `npm test`: **28 passed, zero failures**. Complete upstream byte hashes, all
  5,244 test rows, 742 presentation rows, exact 5,779 union, independent 3,972
  RGI set equality, envelope adversarial input, Unicode text/terms, revisions,
  actual variant families, HTTP boundaries and native IPC policy.
- `scripts/verify-memory-bridge.mjs`: temporary DB only. Fixed subprocess,
  single flight, exact backslash/identity, register/read/append, idempotent retry,
  stale-revision refusal, pagination and child/temp cleanup passed.
- `scripts/verify-live-memory.mjs`: **read-only** installed owner, 5,787 identities,
  5,788 events, namespace counts Unicode 5,779 / Hapa 6 / compositions 2. Readback
  verified Loom's two distinct namespaces, exact shrug, Cairn and both requested
  Campfire compositions. Parent's supplied identity digests match.
- Native UI readback: Hapa Loom complete 2/2 events at v2; changing context to
  Unicode thread yields distinct complete 1/1 history at v1. No live QA writes.
- Owner backend performed its separate full import/preservation verification;
  that is not claimed as keyboard-owned work. Owner docs retain that evidence.

## Browser UI

- Reordered/removed/added components, saved v1 and v2, verified immutable history.
- Saved inert JSON attachment, explicit opt-in inline copy and CLI decode match:
  `🔥🪑🪑🪑`, JSON kind, exact contents, valid digest, 231 codepoints / 923 bytes.
- `Café 焚き火` term matched decomposed/case-varied query; persisted after reload.
- Exact Hapa Mark copy returned `¯\_(ツ)_/¯`, including U+005C.
- Full-form DOM has 5,784 tiles = 5,783 reference entries plus one local browser
  test string. No silent cap. All 30 shrug-family variants rendered, with actual
  tones/gender/qualification forms. Matching fields identified Hapa name,
  namespace and aliases for `:blue:`; no invented shirt-color variant.
- Standalone memory state clearly says desktop bridge unavailable; local features
  remain usable. No browser-to-owner write route.

## Installed native UI

- Compact 400×560 palette with Strings collection, metadata badge, persistent
  fixed copy bar and visible Unicode 18.0. Local screenshot inspected.
- Saved the requested Campfires composition locally; v1 emoji-only and v2 with
  inert `{ "name": "Campfires", "chairs": 3 }` attachment retained. Added exact
  local search term `campfire gathering` and pinned it. This is a local example,
  not a Second Brain mutation. Existing six pins preserved; now seven total.
- Quit with an unsaved template showed native Keep editing / Quit without saving;
  Keep editing preserved the draft. Saving cleared the guard.
- Clean quit returned to zero matching installed-app helpers and memory CLI
  children. Reopened the installed bundle; custom query found the saved v2
  string and pin. Enter copied; manual Cmd-V into search yielded exactly fire
  and three chairs (no hidden metadata on default copy).
- Final app remains open on Strings with On top enabled. Parent/backend task
  independently created the Desktop Finder alias to this unchanged app path.

## Evidence and boundaries

Ignored local evidence: `v03-tests.tap`, `v03-memory-bridge.json`,
`v03-live-memory.json`, `v03-browser-inline.txt`, `desktop-build.json`,
`v03-native-strings.png`, `v03-native-memory.png`. Screenshots were kept local;
no upload or publication. Test browser data is separate from native profile.
Optional 8797 verification server is stopped at handoff; native app needs no port.

Known limits: exact UTF-8 carrier/payload budgets documented in MEMORY.md;
newer glyph display depends on macOS font; inline tag compatibility varies;
receivers need the Hapa codec. Unsaved editor drafts remain session-local and
quit-guarded; saved revisions and pending writes persist. Browser storage is
profile-local, not automatic cross-app synchronization. Native memory bridge
pins CJ's local owner location and reports offline elsewhere. No OS input hook,
accessibility/input-monitoring grant, persistent security grant, daemon, paid
service, external deploy, or live test-memory writes were added.
