# Declared and verified surface parity

| Feature | Native Mac | Optional web UI | Read-only HTTP / CLI |
|---|---|---|---|
| Full 5,779 Unicode forms, sourced Hapa meanings/Marks | verified | verified | verified |
| Search, real variants, aliases/provenance | verified | verified | search/reference verified; no interactive details |
| Pins, recents, saved string revisions, custom terms | verified, native profile | verified, separate browser origin | unsupported personal-state access |
| Fill + explicit copy, Uncover + explicit reveal | verified locally | verified locally | codec compose/inspect/strip verified; clipboard unsupported |
| Copied added-text ledger/outbox | fixed bridge + durable outbox; fixture writes verified | local queue only, no owner bridge | unsupported; no mutation route |
| Private owner memory reads | verified actual owner | explicit unavailable state | unsupported |
| On top, compact window, quit guard | verified | not applicable | not applicable |
| Automatic HTTP first-party session | not applicable custom protocol | **gap: unimplemented** | bearer/session parity not claimed |
| ChatGPT paste preserving hidden tags | **unverified: needs human paste** | **unverified** | portable decoder/vector ready |

General Hapa protocol compliance is not claimed. Owner/Wiki/board registration
is separately coordinated by the parent audit; source manifest leaves unknown
references explicit. Source integration never implies publication or canon.

## Workflow verification

These checks describe the source edition at `2de8b582906e`. They are instructions for comparing results. Runtime availability and user acceptance require separate evidence.


| Capability | UI | API | CLI | Data source | Authorization | Verification | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Inspect supported lookup | Emoji search | Application service | `node cli.mjs capabilities` | Emoji and meaning definitions | Local reader | Compare a synthetic query with the actions advertised by the CLI | Clipboard changes separate |
