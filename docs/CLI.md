# CLI

Node >=22. No npm dependencies for these commands; no clipboard or owner writes.

```
node cli.mjs --help
node cli.mjs health
node cli.mjs capabilities
node cli.mjs search ':shrug-mark:'
node cli.mjs compose input.json
node cli.mjs inspect exact-utf8.txt
node cli.mjs strip exact-utf8.txt
node scripts/smoke.mjs
```

compose JSON `{carrier,content,kind}` emits inline, sidecar and byte counts.
kind defaults to note; note/pointer/json are supported. Data is inert, never
executed or fetched. inspect reports valid/none/unknown/malformed/oversize and
preserves exact text. strip refuses unknown or damaged frames. Errors are JSON
with nonzero exit code. Search includes complete reference templates/Marks but
not another app profile's personal state. Empty added text refuses.

Cloud/other-device decoding: `node portable/decoder.mjs FILE` or `--stdin`.
This needs only its adjacent envelope.mjs, not the Mac, catalog or memory DB.
