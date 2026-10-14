# Filled emoji compatibility kit

Owned Hapa codec, MIT license. No third-party code/data dependencies. Node 22+
provides TextEncoder/TextDecoder, btoa/atob and Web Crypto; no npm install needed.
`envelope.mjs` is byte-identical to the app's full codec `src/envelope.mjs`.

Decode a file containing the exact received message text (no added newline):

```
node decoder.mjs hello-loom.inline.txt
node decoder.mjs --stdin < hello-loom.inline.txt
```

The output must say `state: valid`, carrier `🧵`, payload kind `note`, content
`Hello Loom`. This fixture is 623 UTF-8 bytes and 156 codepoints. The sidecar and
vector record make damage detectable. Preserve exact Unicode text; never assume
a visible thread glyph still contains metadata. Valid digest verifies integrity,
not sender identity, privacy or authority. Decoded content is inert data.

User test: in Hapa Emoji Keyboard select 🧵 → Fill → type Hello Loom →
Copy filled emoji → paste only the filled emoji into the intended chat. The
parent/Loom can save the exact received text to a UTF-8 file and use this decoder.
Compare received counts and payload to `hello-loom.vector.json`. If tags were
stripped the text may be only four bytes / one codepoint; report no supported
frame, never infer recovery from this known sample. Sidecar is the durable fallback.
The actual ChatGPT input→message→model boundary has NOT been verified by this kit.
Local UI, clipboard and decoder checks do not establish that transport's support.

Format: visible exact carrier + U+2063 + ASCII framed as U+E0000+ASCII + U+E007F.
ASCII frame: `hapa1.<base64url UTF8 payload JSON>.<lowercase SHA256 of base64url>`.
JSON key order from composer: `v,carrier,kind,content`. v=1; kinds note/pointer/json.
JSON kind is validated but never executed. Sidecar contains format
`hapa.emoji.envelope/v1`, payload and sha256. Copied strings/marks use the same
whole-carrier frame. Empty content, nested frames, tampered/truncated/trailing
input, unsupported versions and over-budget data fail closed. Budgets: content
2048 bytes, carrier1024, input65536, ASCII frame8192. The codec never fetches,
executes, modifies clipboard, registers memory or normalizes the copied text.
Without a Unicode catalog the optional unknown-invisibles warning can include
legitimate carrier selectors; it does not prevent verification of a valid frame.
