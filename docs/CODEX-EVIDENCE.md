# Codex development evidence

| Phase | Codex work | Result and verification |
| --- | --- | --- |
| Requirements and design | Examined the existing discovery baseline and defined a workflow around searching, checking requirements and saving a lead. | Chat and Browse are independent entry points into a common local shortlist. |
| Implementation | Edited catalogue, tracker, backup, local server and optional reranking code. | Offline single-file demo, privacy-preserving tracker, fixture-tested server integrations. |
| Review and repair | Reproduced the earlier acceptance suite and diagnosed missing exclusions, effort and cost limits, Power BI matching and overconfident responses to confirmed-work requests. | The same 24-case simulated suite improved from 16 passes and 8 failures to 24 passes. Six focused regressions are in discovery.test.mjs. |
| Browser and release | Used shell and Git tooling along with a disposable headless Chrome profile. | 130 automated tests, a reproducible standalone build, and browser coverage for local launch, filtering, persistence, backup download and restore, invalid backup, mobile layout and blocked-network fallback. |

The development records attribute the initial implementation and acceptance review to GPT-6.2 Sol, and v1.1 review work to GPT-6.3 Astra. Exact historical reasoning effort and the model settings for this final packaging session are unknown. Codex inspected source, edited files, reproduced tests and prepared the release. For runtime model settings see [AI usage](../MODEL-USAGE.md).

## Architecture and limits

The standalone browser app runs deterministic filters and classifier-assisted ordering against local catalogue records. The shortlist and notes stay in browser storage and can be backed up as JSON. The optional loopback server adds fixture-tested contract lookup and consent-gated Groq reranking limited to eligible public candidates. [Repository instructions](../AGENTS.md)

Catalogue review dates indicate when a source was inspected. Openings, total effort, costs, eligibility and payouts can change or be unavailable. An empty response for a hard requirement means the app lacks sufficient evidence of a match. The simulated acceptance suite used synthetic inputs and is separate from the real-browser smoke test. Live Groq and live contract retrieval were not exercised during final verification.
