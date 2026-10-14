Current v0.3 results: see [v0.3 verification](V03_VERIFICATION.md).
The record below documents the earlier prototype at its stated version.

# Verification · 2026-10-04

Outcome: runnable local prototype at http://127.0.0.1:8796/. No deployment or
owner-data mutation. Repository initialized before implementation in
`/Users/calderwong/Documents/Codex/2026-10-04/task-5/hapa-emoji-keyboard`.

## Automated checks

`npm run check` passed. `node --test tests/*.test.mjs` passed **13 / 13** tests
on the local Node runtime. Evidence: `evidence/unit-tests.tap` (local, ignored).

- Every 5,244 emoji-test row represented once, exact codepoints/status.
- Every 742 standardized presentation row accessible; union has 5,779 entries.
- All 3,972 fully-qualified/component entries independently equal the expanded
  official emoji-sequences/emoji-zwj-sequences files, including ranges.
- Every source byte count and SHA-256 matches the vendored file.
- Hapa aliases, exact Blue, event supersession, scoped fire collision, no caps.
- Every 5,779 canonical form has no false envelope detection.
- Exact inline/sidecar roundtrip for families, tones, keycaps, flags, subdivision
  tags, supplementary characters, combining marks, inert markup and bidi data.
- Reject truncated frames, changed carriers/digests, multiple frames, trailing
  text, unknown versions, malformed UTF-8/JSON/base64/schema, oversized and nested
  envelopes. Attacker-recomputed digests explicitly do not establish identity.
- Preserve unknown invisible data and legitimate carriers when stripping.
- Normalization vs sanitization loss; total removal cannot be detected.
- Complete API results, bad Host/Origin and POST rejection, no source Git exposure.
  HTTP test server always closed in finally and verified no longer listening.

The first network test was sandbox-blocked; it was rerun with approved loopback
access. A later Host test failed because Node fetch did not send the overridden
Host. Independent curl verified rejection; the regression now uses raw node:http
for that adversarial header and passes. These were resolved test-environment
issues, not hidden skips.

## Live browser checks

Codex in-app Chromium browser, native Mac emoji font, ordinary DOM controls.
No chooser, uploads, custom Playwright launch or persistent grants.

- 5,780 rendered All-form result tiles = 5,779 Unicode entries + one labeled Hapa
  composite. No hidden result limit. Full results and totals remain reachable.
- :blue: ranks exact 🤷🏻‍♂️ first; Arrow Down / Enter copied that exact string.
- Selection alone kept the clipboard unchanged.
- Pin survived reload, pin-only view returned that item, test pin removed.
- Empty search state, dark-tone filter (👋🏿), Reset, and :loom: deep link worked.
- End reached the final recommended result (Wales); its detail heading remained
  visible at viewport y=279 while the results were scrolled deep.
- Compose output was collapsed and inline copy disabled until checkbox opt-in.
- Explicit inline Copy → actual keyboard Paste → Inspect preserved **all 727
  bytes / 182 codepoints** of the test envelope and recovered its exact note.
- Strip copied exactly 🧵. Unknown zero-width-space and truncated frame states
  displayed correctly; stripping disabled. Sidecar recovery matched.
- Search paste detected an envelope and showed the inspection signal.
- The integration scratchpad received 🧵 by an actual clipboard paste.
- At 390×844: no horizontal overflow; group selection worked; Help remained
  reachable; selecting Loom brought its heading into view at y≈160.
- Recovered HTML remained text (zero img elements); bidi controls escaped in the
  audit. Oversize UTF-8 compose refused without presenting a partial output.
- Viewport override reset after testing. No browser console warnings or errors.

Screenshots (ignored local evidence): keyboard-desktop.jpg,
envelope-roundtrip.jpg, deep-scroll-inspector.jpg, integration.jpg,
mobile-library.jpg, mobile-selection.jpg.

## Design pass

Hapa Neoblade source tokens/cards/transitions imported locally. Dense master/detail
layout, semantic cyan actions, text alongside state colors, source/namespace
inspector, 180ms transitions, reduced-motion override, keyboard focus and narrow
selection reveal. Local assessment A=2, B=1, C=2, D=1, E=2 (**8/10, B**): compact
emoji tiles are purpose-specific rather than full card anatomy; some compact filter/alias controls are below
the standard 38px target. Board registration is coordinated by the parent;
no claim of a Design Guild review or acceptance.

## Remaining limits

- This is a local browser companion, not a native OS keyboard or global hotkey.
- Some Emoji 18 glyphs are boxes in this Mac font. Their Unicode data is present.
- Only the tested in-app browser roundtrip is verified for inline metadata.
  Writer's Room/other app sanitizers, cross-app editing, fallback clipboard denial,
  and screen-reader behavior have not been independently verified.
- No central namespace allocator, background syncing, deployed agent transport,
  private owner access, external publication or persistent grants.
- Local Git has no configured author identity; sources are retained uncommitted.
  No user identity was invented or global Git settings changed.
- The intentional preview server remains running. It owns no child processes;
  the temporary HTTP test server was closed. Stop the preview with Ctrl-C in its
  owning terminal/session. No autostart installed.
