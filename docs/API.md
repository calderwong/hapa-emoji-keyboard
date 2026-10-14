# HTTP reference API

Manual optional Node service: `node server.mjs`, literal `127.0.0.1:8796` only.
GET/HEAD only. Exact Host required; Origin, if present, must match that loopback
origin. Cross-site fetch metadata refuses. No CORS, DB/clipboard access or writes.

- `/health`: Unicode version and 5,779 official forms.
- `/capabilities`: reference API, CLI and native desktop surface declarations.
- `/api/catalog`: complete vendored reference with source hashes/license/version.
- `/api/meanings`, `/api/marks`: attributed append-only Hapa reference snapshots.
- `/api/search?q=:loom:&form=all`: all matches, total/returned/truncated:false.
  Optional scope: all/hapa/strings; form/status, tone and group filters.
- `/?q=:loom:&form=all`: local companion deep link; no clipboard mutation.

This read-only API exposes shipped public/reference data only. `/capabilities`
is intentionally public under the source-documented exception allowed in the
full Wiki Operations/Hapa Protocol Standards. This does not establish general
bearer/session compliance: the optional HTTP first-party UI has no bounded
HttpOnly browser session and that parity requirement remains a known gap. The
native app uses a private custom scheme, opens no HTTP listener, and its fixed
main-process memory bridge is not reachable through this API. No new credentials
or persistent grants were created. `GET /capabilities` explicitly states gaps.
