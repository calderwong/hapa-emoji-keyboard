Current v0.3 results: see [v0.3 verification](V03_VERIFICATION.md).
The record below documents the earlier prototype at its stated version.

# Desktop verification · 2026-10-04

Environment: CJ’s Mac Studio, arm64, macOS 26.2. Electron 44.5.1;
@electron/packager 20.3.0; @electron/fuses 2.1.3. Exact npm lockfile retained.
Source: this standalone repository. No owner repository, registry or grant changed.

## Verified

- 17/17 Node tests: complete official catalog and sequence sets, Hapa assertions,
  metadata codec, malformed/unknown/oversize behavior, read-only HTTP boundaries,
  desktop URL/path/navigation allowlists, exact clipboard bytes and bounded prefs.
- Syntax checks pass for web, desktop main/preload and codec modules.
- Packaged arm64 app launches through macOS UI with no server/terminal dependency.
  Custom protocol displays the complete local reference catalog.
- Actual native 400×560 window: fixed selection/Copy bar; 5 Hapa symbols; compact
  filters, details, provenance and envelope dialogs fit. Native resize to 480×640
  and back works. Follow-up CSS keeps the two-symbol Cairn carrier on one line.
- All forms UI reports 5,780 results: 5,779 Unicode encodings + one Hapa composite.
- `:blue:` selects exact 🤷🏻‍♂️; Enter/Copy writes only on UI action.
- A real copied inline envelope survived native Cmd+V into the inspector:
  784 UTF-8 bytes, 197 codepoints, content `roundtrip — local only.`, exact
  🤷🏻‍♂️ carrier; integrity matched and sender-unverified status visible.
- Strip recognized envelope copied the exact carrier. Ordinary paste into a new
  TextEdit scratch document yielded 🤷🏻‍♂️. Only that scratch document was
  discarded. Existing user documents were not edited or saved.
- On-top toggled off, saved false and restored false after quit/reopen. Re-enabled
  for delivery. API-backed toggle reflects BrowserWindow.isAlwaysOnTop().
- Pinned Blue survived native quit/reopen. Test pin was then removed. Copy recents
  remain real test actions; metadata drafts did not persist across quit.
- Native reference-link prompt shows the exact allowlisted URL; Cancel opens
  no browser. Unit tests reject foreign URLs, credentials, path escape, arbitrary
  file access, unsupported navigation and over-limit clipboard writes.
- Cmd+Q and closing the window both terminate main and helper processes. Process
  listing after each quit contained zero matching app descendants. Saved bounds
  return to 400×560. Packaging staging cleaned; package temp directory empty.
- Ad-hoc signature and ASAR integrity verified with codesign. No Developer ID
  certificate, notarization, publication, login item, OS input hook or daemon.

## Evidence and limits

Ignored evidence directory contains `desktop-unit-tests.tap`, `desktop-build.json`,
`desktop-envelope-roundtrip.png`, `desktop-cross-app-paste.png`, and final native
screenshots. Prototype runtime artifacts and dependency caches are excluded from Git.
In-app-browser clipboard is isolated from the OS clipboard; its old clipboard value
was not treated as cross-app proof. TextEdit provided the native cross-app check.

Initial v0.2.0 startup waited at module top level for Electron readiness and stalled.
v0.2.1 moved setup into the readiness callback; the stalled owned process was stopped
before retry. Later launches and quits succeeded. CUA launch of TextEdit also stalled
while that app restored prior windows; no file chooser test was attempted.

Not verified: VoiceOver, other macOS versions/architectures, all full-screen Space
stacking cases, or inline transport through every third-party app. Unicode glyph
support depends on the receiving font. Experimental inline metadata is not a
portable or private channel; explicit sidecars remain the durable fallback.
