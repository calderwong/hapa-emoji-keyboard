# Hapa Emoji Keyboard

Source repository: [calderwong/hapa-emoji-keyboard](https://github.com/calderwong/hapa-emoji-keyboard).
GitHub contains source and reference data; packaged desktop apps remain local.

Local first, standalone desktop palette for CJ. Open
`~/Applications/Hapa Emoji Keyboard.app` (installed local copy), or
`release/v0.3.3/Hapa Emoji Keyboard-darwin-arm64/Hapa Emoji Keyboard.app`.
The self-contained arm64 Mac app starts at 400×560, stays on top by default, and
quits when its window closes or with ⌘Q. No terminal or server is needed.
See [desktop launch, build and security notes](docs/DESKTOP.md).

The optional web companion still runs with `node server.mjs`, then
http://127.0.0.1:8796/ (Node 22+, no package install needed for web/CLI).

Full Unicode Emoji 18.0 catalog, Hapa meaning records, keyboard search, explicit
copy, local pins/recents, saved Emoji Strings, exact Hapa Marks, editable search
terms, real Unicode variants, and human-auditable metadata envelopes. See the in-app
Guide and `docs/CONTRACT.md`. The desktop app and web companion share one feature
spine. Copy explicitly, then paste with ⌘V in any destination app.

## Ownership and grounding

This standalone repository was initialized before implementation on 2026-10-04.
Reviewed Hapa Shared Grounding, Agent Start, Protocol Standards, Process Boundary
Safety, and the Neoblade standard at `/Users/calderwong/Desktop/hapa` and
`/Users/calderwong/Desktop/hapa-design-system`. UI vendor CSS is adapted from that
local design system. Unicode data belongs to Unicode, Inc.; its license is kept
in `data/unicode/LICENSE.txt`. Hapa namespace evidence is read-only and attributed.
No Second Brain grants, Writer's Room files, or external registries are modified.
The desktop memory panel invokes the owner's fixed CLI only on explicit actions. No external resource request is needed at runtime.

## Commands

```
node server.mjs
node cli.mjs search ':loom:'
node cli.mjs search 'skin tone'
node cli.mjs capabilities
node scripts/build-catalog.mjs
node --test tests/*.test.mjs
```

Data completeness, source URLs, hashes and counts live in `data/catalog.json`.
The official September 16, 2026 release announcement confirms version 18.0;
the version overview page still contains stale draft boilerplate. See provenance.

Pins and recents belong to the desktop profile or browser origin. They begin empty; Hapa priority
is a separate sourced collection. Clicking a tile selects; Copy or Enter in the
search/results writes the clipboard. Paste is manual. No clipboard reads, global
keyboard hooks, accessibility grants, autostart or application keystroke injection.

## Stage and limits

First pass prototype. Font support depends on macOS and receiving apps. Metadata
invisibility offers no privacy. Experimental inline envelopes may be stripped or
visibly rendered by other tools; retain the explicit sidecar for durable transfer.
Decoded content is untrusted data and is never executed or fetched.

Local API is read-only and exposes only this app's shipped reference catalog.
The optional web API has no private owner endpoints or authentication grants.
Pins, recents, saved strings and metadata drafts never enter that server. The
desktop memory panel can read and explicitly append to the existing local Second
Brain emoji route. It creates no persistent grant. See docs/MEMORY.md.

Shared entry path: [Hapa Shared Grounding](https://github.com/calderwong/hapa/blob/main/docs/HAPA_SHARED_GROUNDING.md) → [Agent Start](https://github.com/calderwong/hapa/blob/main/docs/AGENT_START.md) → [Protocol Standards](https://github.com/calderwong/hapa/blob/main/docs/HAPA_PROTOCOL_STANDARDS.md). Consult current sources; local summaries do not replace them.

## Fill, copy and uncover

Select an emoji or string → **Fill** → add hidden text → **Copy filled emoji**.
The explicit copy also records the added text in its local Second Brain ledger,
as requested by CJ. Clipboard success and ledger recorded/pending/failed are
shown separately; Ledger retains durable retries. **Uncover** detects pasted
frames automatically; **Reveal hidden text** shows the recovered text.
Experimental tags may be stripped; they are not private or encrypted.

[API](docs/API.md), [CLI](docs/CLI.md), [feature parity](docs/FEATURE_PARITY.md),
[memory and copy outbox](docs/MEMORY.md), [portable decoder](portable/README.md).
The shipped Hello Loom fixture is 623 bytes/156 codepoints. Local round-trips are
verified; a real user paste through ChatGPT remains unverified until tested.
