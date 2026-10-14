# Hapa Emoji Keyboard · Mac desktop prototype

The Electron shell packages the same complete Unicode catalog, meaning records,
search and envelope codec. Default window: 400×560; minimum: 360×440; resizable.
Always-on-top starts enabled and can be toggled in the header. Size, position,
always-on-top, pins and recents persist locally. The selection/copy bar remains
visible while browsing. Details, filters, sources and envelopes use compact dialogs.

## Launch and quit

Open `~/Applications/Hapa Emoji Keyboard.app` (installed local copy), or
`release/v0.3.3/Hapa Emoji Keyboard-darwin-arm64/Hapa Emoji Keyboard.app`.
The app bundles Electron and its data; it needs no Node install, terminal, server,
browser extension or network connection. Closing its window or ⌘Q quits fully.
Reopening the app restores its local preferences. A second launch focuses the
existing instance. ⌘K focuses search while the app is active; it is not a global
keyboard shortcut. Copy is explicit; switch to your destination and paste with ⌘V.
The app remains above ordinary windows when On top is enabled. macOS full-screen
Spaces can have different stacking rules. There is no automatic login launch.

## Build

Official npm packages are pinned in package-lock.json. On an arm64 Mac:

```
npm ci
npm run desktop:package
```

Output is versioned and existing releases are not overwritten. Increment version
for a new build. `npm run desktop` launches the development source with Electron.
The .app has a local ad-hoc signature needed by Apple Silicon, **no Developer ID
signature and no notarization**. No identity or account was used. It is a local
prototype, not a signed public distribution.

## Security and ownership

Bundled pages use `hapa-emoji://app/`; the native app opens no listening port.
The original Node API/CLI remain optional integrations. Browser-origin pins do
not automatically migrate into the desktop profile. The app owns only
`~/Library/Application Support/Hapa Emoji Keyboard/` preferences and Chromium
profile/cache. Envelope drafts are memory-only. No clipboard reads are exposed.

Renderer: sandboxed, contextIsolation=true, nodeIntegration=false, webSecurity=true,
no webviews, popups, downloads, remote requests or arbitrary file access. Resource
paths are an exact allowlist. Navigation is limited to bundled application pages.
Permissions are denied. A fixed preload API exposes state, one boolean setting,
bounded copy, dirty-state notification, approved reference links, and a fixed
emoji-memory operation bridge. Every IPC checks sender and main
frame; copying also requires a focused window. The renderer cannot spawn shells
or read files. External reference URLs require both an exact allowlist and an
explicit native Open browser action; payload pointers never become links.

Fuses disable RunAsNode, NODE_OPTIONS, CLI inspect flags and file privileges;
only the integrity-checked app.asar is loaded. These measures follow the official
[Electron security guidance](https://www.electronjs.org/docs/latest/tutorial/security).

## Process boundary review · 2026-10-04

Reviewed Hapa protocol/process standards before implementation. Same initialized
repository; other owners remain untouched. Install is explicit official-registry
dependency retrieval, one npm process with lifecycle scripts disabled, followed
by the reviewed Electron download/extract script. arm64 avoids its Rosetta probe.
No retry loop. Download checks official package checksums. Extraction uses the
upstream library, no user-controlled shell command.

Packaging: file-based `scripts/package-desktop.mjs` stages only allowlisted source
folders. One arm64 target, no custom packager hooks, no universal-build recursion,
no notarization/upload. Packager may run one system codesign child when sealing
ASAR; our final ad-hoc signing/verification runs /usr/bin/codesign sequentially
with literal argument arrays, PATH=/usr/bin:/bin, shell=false and 60s/30s limits.
Staging is removed in finally. Output is versioned and preserved as deliverable.
Run packaging with NODE_OPTIONS/ELECTRON_RUN_AS_NODE unset. No Node fork path.

Runtime: macOS LaunchServices → one Electron main → Chromium-owned renderer/GPU/
utility helpers (one app window; no webviews, workers or child_process API exposed to the renderer). Chromium owns helper count/threads; this is an upstream runtime exception
to an exact static process count. No app-defined recursive spawn, automatic retries or background jobs. The
v0.3 explicit memory CLI child is bounded separately below. Main-process single-instance lock bounds duplicate app instances.
Close/quit terminates the app and helpers; preference flush has a 1s bound. Native
external-link action delegates an exact approved URL to LaunchServices/browser,
which is user-owned and intentionally persists. No OS hook or launch daemon.
Test runner uses two finite file workers; each has cleanup for temporary servers.
Actual helper cleanup and package temp baseline are recorded in verification.

Upstream: Electron / @electron/packager / @electron/fuses, upstream licenses
retained in npm dependencies/runtime bundle. Owned: shell, compact UI and icon.
Adapted: Hapa design tokens/components. Integrated: existing shared catalog/codec.

### v0.3 fixed memory CLI boundary (static reviewed before execution)

On an explicit Load/Append/Register action only: Electron main → one
`/usr/bin/python3 -E -s -B <fixed owner>/emoji_memory.py <allowlisted action>
--db <fixed owner>/hapa_second_brain.db --request - [--apply]` child.
The owner is `/Users/calderwong/Documents/Codex/2026-05-25/can-you-grab-my-1-amazon/hapa_second_brain`.
It spawns no children. No shell, inherited execution arguments, NODE_OPTIONS,
Python environment hooks, network service, token or persistent security grant.
Environment allowlist: PATH=/usr/bin:/bin, LANG=en_US.UTF-8,
HAPA_EMOJI_MEMORY_ROLE=fixed-cli-worker. `-E -s -B` disables environment Python
hooks, user site packages and bytecode writes. Depth one, concurrency one,
zero automatic retries; busy calls fail. stdin JSON <=4 MiB, stdout <=16 MiB,
stderr drained <=64 KiB without logging. Deadline 15s → SIGTERM → SIGKILL after
500ms. Close/quit waits for the child close event. Transport failures retain the
exact local pending operation for explicit idempotent retry. Renderer paths,
executables and DBs are never accepted. This is a same-user logical route,
not an OS sandbox or database-wide authorization boundary.

File harness `scripts/verify-memory-bridge.mjs` initializes one temporary fixture
DB with a 5s literal Python invocation, then exercises the bridge sequentially
against the staged owner script. It has max one child, depth one, no retries,
finally closes bridge/removes its unique temporary directory. No live owner DB
is used by the harness. Compare matching children and temp prefix before/after.

## Final v0.3.3 workflow

Fill and Uncover are direct toolbar actions. The compact Fill page exposes plain
hidden text, namespace destination and Copy filled emoji without scrolling at
400×560. That explicit action schedules the user-authorized copied-text ledger
append after clipboard success; it does not monitor other clipboard activity.
The durable outbox and fixed CLI lifecycle are detailed in MEMORY.md. Blank text
refuses. The native app can remain useful while a failed/offline append remains
pending with its immutable retry request. Viewing or uncovering never logs it.
