# Hapa Emoji Keyboard · contract v1

Stage: standalone local prototype. Owner: `hapa-emoji-keyboard`.

## Run and stop

The self-contained Mac desktop palette is documented in [DESKTOP.md](DESKTOP.md).
Its restricted `hapa-emoji://app/` protocol reads bundled data and opens no port.
The optional web API/CLI below remain independent integrations.

`node server.mjs` serves http://127.0.0.1:8796. Ctrl-C stops it.
`HAPA_EMOJI_PORT=8797 node server.mjs` chooses another literal-loopback port.
No package install required; Node 22+ is the only runtime dependency.

## Search and integration

- `GET /health`: service, stage, version and catalog total.
- `GET /capabilities`: contract and discoverable routes.
- `GET /api/catalog`: entire generated catalog, provenance and hashes.
- `GET /api/meanings`: append-only assertions, including supersession.
- `GET /api/search?q=loom&form=all`: all results, total, `truncated:false`.
- Parameters: `q`, `group`, `scope` (all/hapa), `form` (recommended/all or a
  status), `tone` (all/none/light/medium-light/medium/medium-dark/dark).
- Deep link: `http://127.0.0.1:8796/?q=%3Aloom%3A`.
- `/integration.html` is an executable integration example.

Hapa browser apps can expose an ordinary deep link in a new window. Users select
and copy in the keyboard, then paste into the app. Server-side Hapa adapters can
use the read-only loopback API. Exact Host is required; cross-origin browser
requests are rejected. No permissive CORS. For in-process components, reuse
`src/catalog.mjs` and the pinned catalog data.

Writer's Room at http://127.0.0.1:8795/writers-room/ remains independent; no app has
been patched. No keystroke injection, callback URLs, autosend or cross-window
messages. This shipped reference catalog exposes no private owner API, grant or
auth/session capability. Drafts/pins/recents never reach the server. A future
private owner bridge must implement Hapa's bounded session protocol separately.

## CLI parity

`node cli.mjs search ':blue:'` uses the same ranking as the UI, with all forms.
`node cli.mjs inspect FILE` returns detection and decoded data; `strip FILE`
returns only a valid recognized carrier. `compose JSON_FILE` accepts
`{carrier,content,kind}` and returns the sidecar and inline forms. Commands print
JSON, write no clipboard, execute no recovered data, and exit nonzero on command
failure. Malformed/unknown inspection is a successful observation, not recovery.

## Completeness

All 5,244 official Emoji 18.0 test rows: 3,963 fully-qualified, 1,029 minimally-
qualified, 243 unqualified and 9 components. Footer counts asserted. All 742
standardized presentation rows unioned by exact code points add 535 distinct
forms, giving 5,779 Unicode entries. One extra Hapa composite, 🪨🔥, is labeled
separately. The recommended set is cross-checked against expanded official
emoji-sequences.txt and emoji-zwj-sequences.txt. No result or sequence caps.

Recommended forms are the UI default; All forms exposes every alternate encoding.
Names/groups/subgroups follow official test data in CLDR order. Every skin tone,
ZWJ family, gender, keycap, regional flag and subdivision flag is preserved.
Emoji is a Unicode subset, not an all-character picker. Data presence does not
guarantee macOS font support; newer glyphs may be boxes but copy exact bytes.
Hapa aliases are local search conveniences, not global reservations. Pins and
recents begin empty. Namespace records never fabricate usage history.

## Envelope format: custom proposal v1

This is a new prototype, not a deployed agent channel or Unicode extension. Tags,
joiners and variation selectors already have semantics. There is no freely
assignable emoji space. Custom variation sequences are not used. Invisibility is
neither privacy nor encryption; do not include secrets or credentials.

Primary explicit JSON sidecar has exact keys:
`{format:"hapa.emoji.envelope/v1",payload:{v:1,carrier,kind,content},sha256}`.
`kind` is note/pointer/json (json added in v0.3; earlier clients reject it). Composer serializes payload keys in that order. SHA-256
hashes the unpadded base64url of UTF-8 JSON payload. Preserve payload key order
covered by the digest. No extra fields, unknown versions, compression or nesting.
Sidecars must be transferred explicitly alongside their carriers.

Opt-in inline form: exact carrier + U+2063 INVISIBLE SEPARATOR + ASCII frame
encoded as U+E0020..U+E007E tag characters + U+E007F CANCEL TAG. ASCII frame:
`hapa1.<unpadded-base64url-payload>.<64-lowercase-hex-sha256>`.
One complete terminal frame only; canonical base64url, fatal UTF-8, exact schema,
digest and carrier equality are required. Anyone can replace data and digest.
The UI therefore says **integrity matched; sender unverified**.

This tag transport is outside valid standard emoji tag sequences (UTS #51 has a
32-codepoint limit). Separator/payload may appear as extra glyphs, be removed, or
affect layout. No portability or invisibility promise. Exact carrier, codepoints,
byte counts, decoded text and sidecar are human-auditable before explicit copy.

Budgets: 2,048 UTF-8 bytes content, 1,024 bytes carrier, 8,192 ASCII frame characters,
65,536 bytes inspector input. These bound parser/UI work and tag expansion.
Over-limit requests fail visibly without truncation. For larger content use a
short pointer to an independently authorized source. Pointers are never fetched.

States: supported, no supported envelope, unknown invisibles, malformed, oversize.
Pasted inline content shows a signal before decoded text is revealed. No detected
frame is not proof that no concealed data exists. The detector removes known
Unicode sequences from a temporary scan copy longest-first, preserving valid
flag tags, VS and ZWJ. Inspection never changes original text.

Strip only removes a recognized integrity-matched Hapa frame and preserves the
exact carrier. Unknown/malformed data cannot be stripped by this action. A valid
frame with additional unknown carrier invisibles warns and preserves them.

Decoded content uses textContent only; invisible and bidi codepoints are escaped
in the audit. No HTML, execution, agent instruction injection, authority, auto-
send, tool calls or pointer fetching. Drafts live only in page memory and never
enter recents/browser storage. Ordinary NFC/NFD/NFKC/NFKD normalization differs
from default-ignorable removal; NFKC_Casefold or sanitization may remove payloads.
Normalization of visible carrier text can break binding. Complete removal may
leave no detectable trace. The explicit sidecar is the durable fallback.

## Standards

- https://www.unicode.org/reports/tr51/#Emoji_Tag_Sequences
- https://unicode.org/faq/vs.html
- https://www.unicode.org/reports/tr31/#NFKC_Modifications
- https://blog.unicode.org/2026/09/announcing-unicode-standard-version-180.html

## Ownership and process review

Unicode owns upstream data. Native Hapa sources own meaning assertions; this app
owns only its projection/preferences, not a central allocator or agent memory.
Meaning corrections append events with supersedes IDs; owner content is untouched.
Server is read-only, no private grants installed. App source edits remain normal
versioned implementation changes.

Web spawn graph: Terminal → Node, fan-out 1/depth 1. Server has no
child, thread, worker or inference creation. Launcher installs no daemon. Node’s test runner owns one test-file worker (fan-out 1, depth 1), which exits
with the runner; the test file spawns no children. HTTP tests use one server
inside that worker with finally cleanup. Browser inspection uses
tool-managed tabs, no custom browser launcher. No retries or chooser automation.
The native Electron process/packaging review is in DESKTOP.md.

## v0.3 reference entries and local authoring

`/api/search` and CLI search include 5,779 Unicode forms, one existing Hapa
composite, one text Mark and two user-suggested composition templates (5,783
reference entries); no caps. `/api/marks` returns the attributed Mark snapshot.
User-created strings and custom terms remain in their desktop/browser profile,
not this read-only API. `src/strings.mjs`, `src/details.mjs` and `src/memory.mjs`
define exact local record contracts. Named string metadata attaches to the whole
carrier; JSON is inert and supported by `kind:json` in this codec version. See
[Strings and memory](MEMORY.md). Native memory uses bounded main-process IPC;
there is no web write endpoint. Viewing/search never writes Second Brain. Explicit copies of user-added hidden text schedule the authorized durable ledger event; see MEMORY.md.
