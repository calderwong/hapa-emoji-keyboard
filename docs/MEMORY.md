# Strings, Marks, details and memory · v0.3

Use **＋ String** to name a composition, add exact catalog tokens or pasted
emoji/marks, reorder/remove components, add aliases, and save. Unicode grapheme
clusters (ZWJ, tones, flags, keycaps) are atomic; a selected known text mark is
also atomic. Names have an 80-character limit, up to 12 aliases (60 each), whole
carrier 1,024 UTF-8 bytes and attached content 2,048 bytes. Budgets are explicit;
overflow fails without truncation. Arbitrary text marks are allowed; this does
not claim that every Unicode character is an emoji.

Two shipped examples are CJ's requested compositions: `🔥🪑🪑🪑` **Campfires** and
`🪨🔥🪑🪑🪑` **Cairn’s Campfire + 3 chairs**. They are templates attributed to the
request, separate from the sourced `🪨🔥` Cairn bootstrap mark. Editing an example
creates a new local record. `¯\_(ツ)_/¯` is an exact 9-codepoint Hapa text mark,
with U+005C backslash preserved. It has no standard emoji variants and is not a
replacement for Blue's separate sourced emoji meaning.

Local strings use `hapa.emoji.string/v1`: stable `recordId`, immutable revision
`id`, sequential `revision`, `supersedes`, timestamp, name, aliases, ordered
`components[{id,text}]`, metadata and origin. Edits append to
`hapa-emoji-strings-v1`; prior revisions remain inspectable. A stale concurrent
edit refuses to overwrite. Bad storage is preserved and saving blocked. Strings
appear in search, Strings, pins and recents with explicit one-click copy.

Details list actual catalog relatives, not generated appearance variants. Shirt
color is generally font/platform rendering. All indexed fields and query matches
are inspectable. User terms append under `hapa-emoji-terms-v1` for the **exact
entry ID** only; search/dedup use NFKC, lowercase and collapsed whitespace while
the original display term stays unchanged. Terms never replace Unicode names or
silently propagate to variants. Unsaved string/term/memory-note changes guard
native quit; local pending writes survive restart. Ordinary unsaved editor
contents remain in session memory unless saved.

Metadata is attached to the **whole string**, never secretly to each component.
The v1 codec additionally accepts `kind:json`, validates JSON syntax and retains
its exact text. Contents remain inert; they are neither executed nor fetched.
Older v1 clients that only support note/pointer reject JSON explicitly. Emoji-only
copy is the default. Sidecar copy is explicit; inline copy requires opt-in. A
visible badge indicates attached/valid/damaged metadata. Human audit expands
contents and codepoints. The custom tag frame is not standard Unicode, private,
authenticated, or guaranteed to survive receiving apps. Agents need this codec.

## Local Second Brain integration

The desktop detail panel offers **Load memory**. The web companion reports that
this local bridge is desktop-only and continues to search/save/copy independently.
The Electron main process pins the same-user owner script and existing DB; see
DESKTOP.md for exact paths and process safety. There is no HTTP write route,
network token, persistent grant, background synchronization or write-on-view.

The owner contract is `hapa.emoji-memory/v1`. Keys are exact `{namespace,text}`;
`identityId = 'emoji:' + sha256(UTF8(namespace + '\0' + text))`. Namespace choices:
`unicode:emoji`, `hapa:mark`, `user:emoji-string`. Sourced Hapa glyphs visibly offer
**Hapa meaning memory / Unicode sequence memory**. Their histories are separate.
Presentation selectors/tones/ZWJ are not normalized. Same text in two named local
strings shares carrier memory but retains each composition/revision in sources.
Editing the carrier resolves a different identity; old history is retained.

Reads show loading, offline, unlinked, complete or partial history, total counts,
head revision and owner hash/parent verification. Every event is expandable as
inert JSON. Page size 50 is explicit; Load next retrieves the remainder with no
lifetime cap. Cross-namespace exact-text collisions are disclosed.

Register and Append buttons are explicit writes. Notes, current custom terms and
current local definitions append revisions. Unicode definitions can only be
created/revised through the owner's verified catalog importer. Each UI write
records source entry/revision and caller-asserted actor/instance (not authenticated
human identity). Notes accept plain text or inert JSON objects. A pending exact
operation is saved locally before dispatch. Retry retains ID and payload; stale
revision/digest conflicts never silently rewrite. A pending operation can be
retired to local audit history, then the user reloads before a fresh write.

The backend owner is a separate task/repository. This app does not migrate owner
schemas, import definitions or issue security grants. Its bridge is a logical
same-user route, not a system-wide SQLite access-control boundary. The full
owner contract is `<second-brain>/docs/EMOJI_MEMORY.md`.

## Verification

`npm test` covers all catalog entries/hashes, codec, terms, atomic clusters,
revision preservation, exact Mark, real variants, HTTP and fixed bridge policy.
`node scripts/verify-memory-bridge.mjs` uses only a temporary fixture DB and the
staged owner script to test registration/append, retry/conflict and pagination.
`node scripts/verify-live-memory.mjs` is read-only against the installed owner;
it checks all 5,779 Unicode identities via namespace totals and reads both Loom
contexts, the shrug, Cairn, and both user compositions. Runtime receipts remain
in ignored `evidence/`. Live memory is not polluted with QA writes.

## Explicit copied-text ledger (v0.3.1)

CJ explicitly authorized logging text added and copied through this keyboard.
**Copy filled emoji**, composed sidecar/inline copies and saved-string metadata
copies first write the requested clipboard bytes, then append an immutable local
outbox event. Ordinary emoji-only copy, typing, viewing, received-content reveal
and clipboard content in other apps do not log. Empty added text refuses before
copying or queuing. No global clipboard monitoring or secret scanning exists.

The UI displays the exact carrier's namespace destination. Hapa-bearing Unicode
glyphs offer Hapa meaning or Unicode memory; saved strings use user:emoji-string.
Each intentional new copy has a fresh copyEventId. Its added text, exact clipboard
input, format, timestamp, source entry/revision and actor attribution are frozen.
After clipboard success, status reports **ledger recorded / pending / failed**
separately. The local outbox must persist before any memory request dispatch.
Storage failure does not undo clipboard success and is reported as not queued.

Journal `hapa-emoji-copy-ledger-v1` is append-only: queued job, immutable request
plan, receipts/errors/reconciliation. Retries reuse the exact complete request,
including CAS, operation ID, actor, sources and timestamp after unknown outcomes.
The app verifies receipt identity/operation/body before marking recorded. A
new-carrier registration has its own durable request; registered/append-pending
is distinct. Successful append retries never create another event for that copy.

A typed revision_conflict proves that attempt did not commit; an explicit
**Reconcile latest head & retry** preserves the old attempt and creates a new
CAS request with a new operation ID but the same copy event/body. No uncertain
failure is automatically rebased. One job runs at a time; all user retries are
explicit. Queued jobs survive restart, without an automatic startup dispatch.
The Ledger button exposes every job and request; there is no hidden history cap.

The owner receives append kind note body eventType:hapa.emoji.copy/v1,
copyEventId, carrier{namespace,text,identityId}, addedText, copiedText,
copyFormat:inline|sidecar, copiedAt, clipboardResult:write-call-succeeded,
payloadKind, codec, optional localCompositionId/localRevisionId. Attribution is
caller-asserted, not an authenticated claim that a particular human authored it.

Standalone web copies queue in that browser origin but have no owner bridge.
They do not silently migrate into the native profile. Native app is the intended
copy-and-memory workflow. Transport bytes use existing 4 MiB request/16 MiB
response bounds; content itself retains the visible prototype budgets.
